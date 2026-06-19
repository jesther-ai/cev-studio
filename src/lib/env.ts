/**
 * Lazily-validated environment access.
 *
 * Each getter throws a clear error the first time a missing variable is
 * actually needed (at request time), rather than at module load — so the app
 * still builds without secrets and fails loudly only where a value is required.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. See .env.local.example.`,
    );
  }
  return value;
}

export const env = {
  supabaseUrl: () => required("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: () => required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: () => required("SUPABASE_SERVICE_ROLE_KEY"),
  adminPassword: () => required("ADMIN_PASSWORD"),
};
