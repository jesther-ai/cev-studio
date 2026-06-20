/**
 * Realtime channel + event names, shared by the server (which broadcasts) and
 * the admin browser (which listens). Keeping them in one isomorphic module
 * guarantees both sides agree on the topic string.
 *
 * This is a public broadcast channel that carries NO submission data — only a
 * content-free "something changed" ping. The admin UI reacts by refetching
 * through the cookie-gated /admin endpoint, so no PII ever crosses the wire on
 * a channel anyone could subscribe to.
 */
export const SUBMISSIONS_CHANNEL = "submissions";
export const NEW_SUBMISSION_EVENT = "new";
