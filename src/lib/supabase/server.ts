import "server-only";

import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";

/**
 * Anonymous, server-side Supabase client.
 *
 * Authenticates with the public "anon" key and is therefore subject to Row
 * Level Security. The only thing RLS lets this client do is INSERT into
 * `submissions`, which is exactly what the contact form needs.
 */
export function createAnonServerClient() {
  return createClient(env.supabaseUrl(), env.supabaseAnonKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
