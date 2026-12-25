import "server-only";
import { z } from "zod";

/**
 * Every environment variable the site knows, and what stops working without it.
 *
 * Missing: the site starts, and the server log names the key and what it holds back.
 * Filled in wrongly: every page answers with an error until it is corrected, and the server
 * log names the key.
 * No message ever shows a value.
 */
const text = z.string().min(1);

const KEYS = {
  NEXT_PUBLIC_SITE_URL: {
    check: z.url(),
    rule: "a full address, such as http://localhost:3000",
    without: "links in emails, share pictures and the sitemap have no address to point to",
  },
  NEXT_PUBLIC_SUPABASE_URL: {
    check: z.url(),
    rule: "the project address from Supabase, starting with https://",
    without: "treatments, booking, the shop and staff sign-in have no database",
  },
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
    check: text,
    rule: "the publishable key from Supabase (older projects call it anon)",
    without: "treatments, booking, the shop and staff sign-in cannot read the database",
  },
  SUPABASE_SECRET_KEY: {
    check: text,
    rule: "the secret key from Supabase (older projects call it service_role)",
    without: "bookings and orders cannot be saved, and payments cannot be settled",
  },
  NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: {
    check: z.string().regex(/^pk_(test|live)_/),
    rule: "a Paystack public key, starting with pk_test_ or pk_live_",
    without: "deposits and orders cannot be paid; the pay button says payments are not switched on",
  },
  PAYSTACK_SECRET_KEY: {
    check: z.string().regex(/^sk_(test|live)_/),
    rule: "a Paystack secret key, starting with sk_test_ or sk_live_",
    without: "payments cannot be started or checked with Paystack",
  },
  PAYSTACK_WEBHOOK_SECRET: {
    check: z.string().startsWith("whsec_"),
    rule: "the Paystack webhook secret, starting with whsec_",
    without: "messages from Paystack in the new signature format cannot be trusted",
  },
  RESEND_API_KEY: {
    check: z.string().startsWith("re_"),
    rule: "a Resend key, starting with re_",
    without: "no receipts, booking letters or newsletter are sent",
  },
  MAIL_FROM: {
    check: text,
    rule: "the sender of our emails, on a domain verified in Resend",
    without: "emails have no sender, so none are sent",
  },
  WHATSAPP_TOKEN: {
    check: text,
    rule: "the access token from Meta Business",
    without: "no booking or order messages go out on WhatsApp",
  },
  WHATSAPP_PHONE_ID: {
    check: text,
    rule: "the phone number ID from Meta Business",
    without: "no booking or order messages go out on WhatsApp",
  },
  CRON_SECRET: {
    check: z.string().min(16),
    rule: "a random text of 16 characters or more",
    without: "reminders, clearing old holds and deleting old health notes do not run",
  },
  // Flutterwave comes later, and only if the brand wants it (document G, section 5).
  NEXT_PUBLIC_FLW_PUBLIC_KEY: {
    check: text,
    rule: "a Flutterwave public key",
    without: "Flutterwave stays off",
    later: true,
  },
  FLW_SECRET_KEY: {
    check: text,
    rule: "a Flutterwave secret key",
    without: "Flutterwave stays off",
    later: true,
  },
  FLW_SECRET_HASH: {
    check: text,
    rule: "the Flutterwave webhook hash",
    without: "Flutterwave stays off",
    later: true,
  },
} satisfies Record<
  string,
  { check: z.ZodType<string>; rule: string; without: string; later?: boolean }
>;

export type EnvKey = keyof typeof KEYS;
export const envKeys = Object.keys(KEYS) as EnvKey[];

type Source = Record<string, string | undefined>;

// `KEY=` with nothing after it, as in .env.example, counts as missing.
const read = (key: EnvKey, source: Source) => source[key]?.trim() || undefined;

/** Looks at every key: which are missing, which are filled in wrongly. */
export function checkEnv(source: Source = process.env) {
  const missing: string[] = [];
  const wrong: string[] = [];
  for (const key of envKeys) {
    const { check, rule, without } = KEYS[key];
    const value = read(key, source);
    if (value === undefined) {
      if (!("later" in KEYS[key])) missing.push(`${key} is missing: ${without}.`);
    } else if (!check.safeParse(value).success) {
      wrong.push(`${key} is filled in wrongly. It should be ${rule}.`);
    }
  }
  return { missing, wrong };
}

/** Runs once when the server starts (instrumentation.ts). */
export function reportEnv(source: Source = process.env) {
  const { missing, wrong } = checkEnv(source);
  if (missing.length > 0) {
    console.warn(["Environment, not switched on yet:", ...missing].join("\n  "));
  }
  if (wrong.length > 0) {
    throw new Error(["Environment, please correct:", ...wrong].join("\n  "));
  }
}

/** For code that cannot work without a key: the value, or an error that names the key. */
export function requireEnv(key: EnvKey, source: Source = process.env): string {
  const { check, rule, without } = KEYS[key];
  const value = read(key, source);
  if (value === undefined) throw new Error(`${key} is missing: ${without}.`);
  if (!check.safeParse(value).success) {
    throw new Error(`${key} is filled in wrongly. It should be ${rule}.`);
  }
  return value;
}
