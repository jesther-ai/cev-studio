"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ChevronDown, Inbox, Loader2, Reply, Trash2, X } from "lucide-react";

import { ReplyDialog } from "@/app/admin/reply-dialog";
import { SUBMISSIONS_PAGE_SIZE } from "@/lib/pagination";
import { NEW_SUBMISSION_EVENT, SUBMISSIONS_CHANNEL } from "@/lib/realtime";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { Submission } from "@/lib/types";
import { cn } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

type Props = {
  /** Server-rendered first page of submissions, newest first. */
  initial: Submission[];
  /** Exact total number of submissions, so the feed knows whether more exist. */
  total: number;
};

/**
 * Live submissions list. Renders the server-fetched rows immediately, then opens
 * a Realtime websocket and refetches whenever the server pings the public
 * `submissions` channel — so a new message appears without a manual refresh.
 *
 * The ping carries no data; the actual rows come from the cookie-gated
 * /admin/api/submissions endpoint (service-role read), keeping PII off the
 * public channel.
 */
export function SubmissionsFeed({ initial, total: initialTotal }: Props) {
  const [submissions, setSubmissions] = useState<Submission[]>(initial);
  const [total, setTotal] = useState(initialTotal);
  const [live, setLive] = useState(false);
  // The submission whose reply dialog is open, or null when nothing is open.
  const [replyTo, setReplyTo] = useState<Submission | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [deleteError, setDeleteError] = useState<{ id: string; message: string } | null>(null);
  // Ids that arrived since first paint — kept highlighted for the session so the
  // admin can see at a glance what's new.
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  // "Load more" state. reachedEnd flips once the server hands back a short page.
  const [reachedEnd, setReachedEnd] = useState(initial.length >= initialTotal);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  // Per-id entrance delay (ms) for the just-appended batch, so they stagger in.
  const [enterDelays, setEnterDelays] = useState<Map<string, number>>(new Map());
  // Snapshot of known ids, kept in a ref so refetch can diff without re-running
  // the subscription effect.
  const knownIds = useRef<Set<string>>(new Set(initial.map((s) => s.id)));
  const removalTimers = useRef<Map<string, number>>(new Map());
  const enterTimer = useRef<number | null>(null);
  const closeReply = useCallback(() => setReplyTo(null), []);

  useEffect(() => {
    const supabase = getBrowserClient();
    const timers = removalTimers.current;

    async function refresh() {
      // Only the newest page — new arrivals land at the top. We merge rather
      // than replace so any older pages already pulled via "Load more" stay put.
      const res = await fetch(`/admin/api/submissions?limit=${SUBMISSIONS_PAGE_SIZE}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const { submissions: rows, count } = (await res.json()) as {
        submissions: Submission[];
        count?: number;
      };
      if (typeof count === "number") setTotal(count);

      const added = rows.filter((row) => !knownIds.current.has(row.id));
      if (added.length === 0) return;
      added.forEach((row) => knownIds.current.add(row.id));
      setFreshIds((prev) => new Set([...prev, ...added.map((row) => row.id)]));
      setSubmissions((current) => [...added, ...current]);
    }

    const channel = supabase
      .channel(SUBMISSIONS_CHANNEL)
      .on("broadcast", { event: NEW_SUBMISSION_EVENT }, () => {
        void refresh();
      })
      .subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      void supabase.removeChannel(channel);
      for (const timer of timers.values()) window.clearTimeout(timer);
      timers.clear();
    };
  }, []);

  async function deleteSubmission(id: string) {
    setDeleteError(null);
    setDeletingIds((current) => new Set(current).add(id));

    try {
      const response = await fetch(`/admin/api/submissions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok || response.redirected) {
        throw new Error(payload?.error ?? "The submission could not be deleted.");
      }

      setRemovingIds((current) => new Set(current).add(id));
      const removeDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
      const timer = window.setTimeout(() => {
        setSubmissions((current) => current.filter((submission) => submission.id !== id));
        setTotal((current) => Math.max(0, current - 1));
        setFreshIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
        setDeletingIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
        setRemovingIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
        setConfirmDeleteId((current) => (current === id ? null : current));
        knownIds.current.delete(id);
        removalTimers.current.delete(id);
      }, removeDelay);
      removalTimers.current.set(id, timer);
    } catch (error) {
      setDeletingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      setDeleteError({
        id,
        message: error instanceof Error ? error.message : "The submission could not be deleted.",
      });
    }
  }

  async function loadMore() {
    if (loadingMore) return;
    const oldest = submissions[submissions.length - 1];
    if (!oldest) return;

    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const res = await fetch(
        `/admin/api/submissions?before=${encodeURIComponent(oldest.created_at)}&limit=${SUBMISSIONS_PAGE_SIZE}`,
        { cache: "no-store" },
      );
      if (!res.ok || res.redirected) {
        throw new Error("Couldn't load more messages.");
      }
      const { submissions: rows } = (await res.json()) as { submissions: Submission[] };

      // A short page means we've hit the bottom of the table.
      if (rows.length < SUBMISSIONS_PAGE_SIZE) setReachedEnd(true);

      const existing = new Set(submissions.map((submission) => submission.id));
      const fresh = rows.filter((row) => !existing.has(row.id));
      if (fresh.length === 0) return;

      fresh.forEach((row) => knownIds.current.add(row.id));

      // Stagger the entrance: each newly revealed card starts a beat after the
      // one above it.
      const delays = new Map<string, number>();
      fresh.forEach((row, index) => delays.set(row.id, index * 45));
      setEnterDelays(delays);
      setSubmissions((current) => [...current, ...fresh]);

      if (enterTimer.current) window.clearTimeout(enterTimer.current);
      enterTimer.current = window.setTimeout(
        () => setEnterDelays(new Map()),
        fresh.length * 45 + 600,
      );
    } catch (error) {
      setLoadMoreError(
        error instanceof Error ? error.message : "Couldn't load more messages.",
      );
    } finally {
      setLoadingMore(false);
    }
  }

  // Clear the stagger timer on unmount.
  useEffect(() => () => void (enterTimer.current && window.clearTimeout(enterTimer.current)), []);

  const remaining = Math.max(0, total - submissions.length);

  return (
    <>
      <div className="mt-8 flex items-center gap-3">
        <span className="border-border text-muted shrink-0 rounded-full border px-3 py-1 text-sm">
          {total} {total === 1 ? "message" : "messages"}
        </span>
        <span
          className="text-muted inline-flex items-center gap-1.5 text-xs"
          title={live ? "Listening for new submissions" : "Connecting…"}
        >
          <span
            className={cn(
              "size-2 rounded-full transition-colors",
              live ? "bg-lime animate-pulse" : "bg-muted/40",
            )}
            aria-hidden="true"
          />
          {live ? "Live" : "Connecting…"}
        </span>
      </div>

      {submissions.length === 0 ? (
        <div className="text-muted mt-16 flex flex-col items-center gap-3 text-center">
          <Inbox className="text-olive size-8" aria-hidden="true" />
          <p>No submissions yet.</p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col">
          {submissions.map((submission) => {
            const confirming = confirmDeleteId === submission.id;
            const deleting = deletingIds.has(submission.id);
            const removing = removingIds.has(submission.id);
            const error = deleteError?.id === submission.id ? deleteError.message : null;

            return (
              <li
                key={submission.id}
                aria-busy={deleting || undefined}
                className={cn(
                  "mb-4 grid grid-rows-[1fr] transition-[grid-template-rows,opacity,transform,margin] duration-500 ease-in-out last:mb-0",
                  removing &&
                    "pointer-events-none mb-0 -translate-x-4 scale-[0.98] grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <article
                    style={
                      enterDelays.has(submission.id)
                        ? { animationDelay: `${enterDelays.get(submission.id)}ms` }
                        : undefined
                    }
                    className={cn(
                      "border-border bg-surface/50 rounded-2xl border p-5 transition-[border-color,background-color,opacity] duration-300",
                      freshIds.has(submission.id) && "animate-submission-in bg-lime/5",
                      enterDelays.has(submission.id) && "animate-submission-more",
                      deleting && "border-red-500/20 bg-red-500/[0.03] opacity-75",
                    )}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="text-fg font-medium">{submission.name}</p>
                      <time dateTime={submission.created_at} className="text-muted text-xs">
                        {dateFormatter.format(new Date(submission.created_at))} UTC
                      </time>
                    </div>
                    <a
                      href={`mailto:${submission.email}`}
                      className="text-lime text-sm underline-offset-4 hover:underline"
                    >
                      {submission.email}
                    </a>
                    <p className="text-muted mt-3 text-sm leading-relaxed whitespace-pre-wrap">
                      {submission.message}
                    </p>

                    <div className="border-border/60 mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-3">
                      {confirming ? (
                        <>
                          <p className="delete-confirm mr-auto text-xs text-red-300">
                            Delete this message?
                          </p>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setDeleteError(null);
                            }}
                            className="border-border text-muted hover:text-fg focus-visible:outline-lime inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <X className="size-3.5" aria-hidden="true" />
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => void deleteSubmission(submission.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1 text-sm text-red-300 transition hover:border-red-400/50 hover:bg-red-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-wait disabled:opacity-70"
                          >
                            {deleting ? (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            )}
                            {deleting ? "Deleting…" : "Delete"}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => setReplyTo(submission)}
                            className="border-border text-muted hover:text-fg hover:border-olive focus-visible:outline-lime inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Reply className="size-3.5" aria-hidden="true" />
                            Reply
                          </button>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => {
                              setConfirmDeleteId(submission.id);
                              setDeleteError(null);
                            }}
                            className="border-border text-muted focus-visible:outline-lime inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition hover:border-red-400/40 hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="delete-confirm mt-3 text-right text-xs text-red-300"
                      >
                        {error}
                      </p>
                    )}
                  </article>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!reachedEnd && submissions.length > 0 && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            aria-busy={loadingMore || undefined}
            className="border-border text-muted hover:text-fg hover:border-olive focus-visible:outline-lime inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm transition disabled:cursor-wait disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {loadingMore ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4" aria-hidden="true" />
            )}
            {loadingMore
              ? "Loading…"
              : remaining > 0
                ? `Load ${Math.min(SUBMISSIONS_PAGE_SIZE, remaining)} more`
                : "Load more"}
          </button>
          {loadMoreError && (
            <p role="alert" className="text-xs text-red-300">
              {loadMoreError}{" "}
              <button
                type="button"
                onClick={() => void loadMore()}
                className="text-lime underline-offset-4 hover:underline"
              >
                Retry
              </button>
            </p>
          )}
        </div>
      )}

      {replyTo && <ReplyDialog submission={replyTo} onClose={closeReply} />}
    </>
  );
}
