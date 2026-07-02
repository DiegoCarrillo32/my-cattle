// Browser Supabase client. Always uses the anon key + the signed-in user's JWT
// so RLS enforces tenant isolation (§2.2). Never the service_role_key.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && anonKey ? createClient(url, anonKey) : null;
  return client;
}

// Demo mode: the app runs against the in-memory sample dataset when Supabase
// env vars are absent, so the product can be exercised before provisioning.
export function isDemoMode(): boolean {
  return getSupabase() === null;
}
