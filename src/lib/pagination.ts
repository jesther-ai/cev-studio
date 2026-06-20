/**
 * Rows fetched per page in the /admin submissions feed — both the first page
 * (server-rendered) and each subsequent "Load more". Shared so the server page,
 * the API route, and the client feed agree on the window size.
 */
export const SUBMISSIONS_PAGE_SIZE = 20;
