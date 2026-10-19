import "server-only";

import type { Database } from "@/types/supabase";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Secret-key client (`sb_secret_…`, Postgres role service_role). Bypasses RLS
 * — server-only, never import from client components. Use for auth admin
 * (invites, role changes, deletes).
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  }

  return createSupabaseClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
