import "server-only";

import { env } from "@/lib/env";
import { NEW_SUBMISSION_EVENT, SUBMISSIONS_CHANNEL } from "@/lib/realtime";

/**
 * Fire a content-free ping on the public `submissions` broadcast channel so any
 * open admin tab knows to refetch. Sent over Realtime's REST endpoint — a single
 * fire-and-forget POST, no websocket to open and tear down per request.
 *
 * Never throws: a failed ping must not fail the visitor's submission (the row is
 * already saved; the worst case is the admin sees it on next manual refresh).
 */
export async function broadcastNewSubmission(): Promise<void> {
  try {
    const key = env.supabaseAnonKey();
    const res = await fetch(`${env.supabaseUrl()}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        messages: [{ topic: SUBMISSIONS_CHANNEL, event: NEW_SUBMISSION_EVENT, payload: {} }],
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("[broadcastNewSubmission] failed:", res.status, await res.text());
    }
  } catch (err) {
    console.error("[broadcastNewSubmission] error:", err);
  }
}
