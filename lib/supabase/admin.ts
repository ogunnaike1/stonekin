import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db.types";
import { requireEnv } from "@/lib/env";

/** Holds the secret key and passes every access rule. Server actions and webhooks only. */
export function createAdminClient() {
  return createClient<Database>(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  );
}
