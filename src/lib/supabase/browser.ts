import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client, used only by the admin feed to open a Realtime
 * websocket. Authenticates with the public anon key (subject to RLS, which lets
 * it do nothing but listen on a public broadcast channel).
 *
 * Referenced as `process.env.NEXT_PUBLIC_*` directly — Next.js inlines those at
 * build time only for static member access, not the dynamic lookup in `env.ts`.
 *
 * Memoised so repeated mounts reuse one socket instead of stacking connections.
 */
let client: SupabaseClient | undefined;

export function getBrowserClient(): SupabaseClient {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return client;
}
