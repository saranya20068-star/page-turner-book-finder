# Page Turner

A book finder that searches the free Open Library catalogue and displays book covers, titles, authors and publication years.

**Built for:** Workora Web Development Internship – Task 4

**Live website:** https://saranya20068-star.github.io/page-turner-book-finder/

## What it does

- Search books by title, author or subject using the Open Library API.
- Display book covers, titles, authors and first publication years.
- Sort results by relevance, newest, oldest or title.
- Filter books by publication year.
- Show loading, empty-result and error messages.
- Cancel an older search when a new search starts.
- Includes demo mode with 12 fictional sample books.
- Displays a fallback image when a book cover is unavailable.

## Technologies used

- HTML
- CSS
- JavaScript
- Open Library API
- Fetch API
- Async/await
- JSON

## Running locally

1. Open the project folder in the terminal.
2. Run `node serve.mjs`.
3. Open `http://localhost:8080` in your browser.
4. Add `?demo` to test using sample books without internet.

Demo modes:
- `?demo` – instant demo
- `?demo=slow` – loading demonstration
- `?demo=fail` – error demonstration

## Testing

- Ran `node check.mjs` – all 21 checks passed.
- Tested live book searches.
- Tested sorting by newest and title.
- Tested publication-year filtering.
- Tested missing cover images.
- Tested demo mode with all 12 sample books.
- Tested HTTP 503 error handling.

## What I learned

I learned how to fetch data from a public API using JavaScript and async/await. I practised working with JSON, displaying dynamic results, handling errors and filtering and sorting data. I also learned how to create a demo mode for testing an application without depending on the internet.

## Project screenshot

![Page Turner](screenshot.png)

**Data source:** [Open Library](https://openlibrary.org/)