import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/db.types";

/** For client components. Sees only what a visitor may see. */
export function createClient() {
  // Next.js puts these two into the browser's code only when they are written out in full.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing: there is no database to read.");
  if (!key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing: the database cannot be read.",
    );
  }
  return createBrowserClient<Database>(url, key);
}
