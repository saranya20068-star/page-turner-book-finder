
// main.js: the Page Turner application.
import { sortBooks, filterByYear, countText, coverUrl } from './books.js';
import { fetchBooks, describeError } from './api.js';

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);

let found = { total: 0, books: [] };
let lastQuery = '';
let controller = null;

// Demo mode
const DEMO = params.get('demo');

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('The search was cancelled', 'AbortError'));
    });
  });
}

async function demoFetch(url, { signal } = {}) {
  if (DEMO === 'slow') await wait(2000, signal);
  if (DEMO === 'fail') return new Response('Busy', { status: 503 });

  const words = new URL(url).searchParams.get('q').toLowerCase().split(/\s+/);
  const sample = await (await fetch('sample-search.json', { signal })).json();

  const docs = sample.docs.filter((doc) => {
    const text = [
      doc.title,
      ...(doc.author_name || []),
      ...(doc.subject || [])
    ].join(' ').toLowerCase();

    return words.every((word) => text.includes(word));
  });

  return Response.json({ numFound: docs.length, docs });
}

const fetcher = DEMO === null ? fetch : demoFetch;

function coverSrc(book) {
  if (book.coverId === null) return 'images/no-cover.svg';
  return DEMO === null
    ? coverUrl(book.coverId, 'M')
    : `images/demo/${book.coverId}.svg`;
}

function bookHref(book) {
  return DEMO === null ? `https://openlibrary.org${book.key}` : null;
}

function yearIn(selector) {
  const value = $(selector).value.trim();
  return value === '' ? null : Number(value);
}

function say(message, kind = 'info') {
  $('#status').textContent = message;
  $('#status').dataset.kind = kind;
}

// TODO 7: Build each book card.
function bookCard(book) {
  const li = document.createElement('li');
  li.className = 'book';

  const img = document.createElement('img');
  img.src = coverSrc(book);
  img.alt = '';
  img.width = 180;
  img.height = 270;
  img.loading = 'lazy';

  const heading = document.createElement('h3');
  heading.textContent = book.title;

  const author = document.createElement('p');
  author.className = 'by';
  author.textContent = book.authors;

  const year = document.createElement('p');
  year.className = 'year';
  year.textContent = book.year === null
    ? 'Year not known'
    : `First published ${book.year}`;

  li.append(img, heading, author, year);

  const href = bookHref(book);

  if (href !== null) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = 'See it on Open Library';
    li.append(link);
  }

  return li;
}

// TODO 7: Filter, sort and display books.
function showBooks() {
  const books = sortBooks(
    filterByYear(found.books, yearIn('#from'), yearIn('#to')),
    $('#sort').value
  );

  $('#results').replaceChildren(...books.map(bookCard));

  say(countText(found.total, books.length, lastQuery));
}

// TODO 8: Search for books.
async function search(query) {
  controller?.abort();

  const currentController = new AbortController();
  controller = currentController;

  $('#results').setAttribute('aria-busy', 'true');
  $('#retry').hidden = true;

  say(`Searching for "${query.trim()}"...`);

  try {
    found = await fetchBooks(query, {
      fetcher,
      signal: currentController.signal
    });

    lastQuery = query;
    showBooks();

  } catch (err) {
    const message = describeError(err);

    if (message === null) {
      return;
    }

    $('#results').replaceChildren();
    say(message, 'error');
    $('#retry').hidden = false;

  } finally {
    if (controller === currentController) {
      $('#results').setAttribute('aria-busy', 'false');
    }
  }
}

// Show errors and unfinished TODOs.
let shownTodo = Infinity;

function showProblem(err) {
  const box = $('#todo-note');
  const todo = /^TODO (\d+)/.exec(err.message);

  if (todo && Number(todo[1]) > shownTodo) return;
  if (todo) shownTodo = Number(todo[1]);

  box.textContent = todo
    ? `${err.message}. Write it, save, and reload the page. node check.mjs shows what it must do.`
    : `Something went wrong: ${err.message}. Press F12 and open the Console to see where.`;

  box.hidden = false;
}

// Keep the search in the address bar.
function searchFromForm(query) {
  const address = new URL(location.href);
  address.searchParams.set('q', query.trim());
  history.replaceState(null, '', address);

  search(query).catch(showProblem);
}

function start() {
  if (!$('#search') || !$('#query') || !$('#sort') || !$('#from') || !$('#to')) {
    throw new Error('TODO 1: the search form and the controls are not in index.html yet');
  }

  $('#search').addEventListener('submit', (event) => {
    event.preventDefault();

    if ($('#query').value.trim() === '') {
      say('Type a title, an author or a subject first.', 'error');
      return;
    }

    searchFromForm($('#query').value);
  });

  for (const selector of ['#sort', '#from', '#to']) {
    $(selector).addEventListener('input', () => {
      if (lastQuery) {
        try {
          showBooks();
        } catch (err) {
          showProblem(err);
        }
      }
    });
  }

  $('#retry').addEventListener('click', () => {
    searchFromForm($('#query').value);
  });

  if (params.get('q')) {
    $('#query').value = params.get('q');
    search(params.get('q')).catch(showProblem);
  }
}

try {
  start();
} catch (err) {
  showProblem(err);
}

window.pageTurner = {
  get found() {
    return found;
  }
};
