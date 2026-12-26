
// api.js: talking to Open Library.
import { searchUrl, readResults } from './books.js';

// An answer that came back with an error status.
export class HttpError extends Error {
  constructor(status) {
    super(`Open Library answered with error ${status}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

// TODO 5: Fetch books from Open Library.
export async function fetchBooks(query, { fetcher = fetch, signal } = {}) {
  const response = await fetcher(searchUrl(query), { signal });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  return readResults(await response.json());
}

// TODO 6: Describe errors in simple words.
export function describeError(err) {
  if (err.name === 'AbortError') {
    return null;
  }

  if (err instanceof HttpError) {
    if (err.status === 429) {
      return 'Open Library has had a lot of searches from here. Wait a minute, then try again.';
    }

    if (err.status >= 500) {
      return `Open Library is having trouble right now (error ${err.status}). Try again in a minute.`;
    }

    return `The search did not work (error ${err.status}). Try other words.`;
  }

  if (err instanceof TypeError) {
    return 'Could not reach Open Library. Check your internet connection, then try again.';
  }

  return `Something went wrong: ${err.message}`;
}
