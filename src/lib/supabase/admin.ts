import "server-only";

import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";

/**
 * Service-role Supabase client — bypasses Row Level Security.
 *
 * SERVER ONLY. The `server-only` import above makes the build fail if this
 * module is ever pulled into a client bundle. It is used exclusively by the
 * password-gated /admin route to read submissions the anon key cannot see.
 */
export function createAdminClient() {
  return createClient(env.supabaseUrl(), env.supabaseServiceRoleKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
