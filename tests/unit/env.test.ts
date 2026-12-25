import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkEnv, envKeys, reportEnv, requireEnv } from "@/lib/env";

afterEach(() => vi.restoreAllMocks());

const good = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "key",
  SUPABASE_SECRET_KEY: "key",
  RESEND_API_KEY: "re_x",
  MAIL_FROM: "Clinic <hello@example.com>",
  WHATSAPP_TOKEN: "token",
  WHATSAPP_PHONE_ID: "1",
  CRON_SECRET: "0123456789abcdef",
};

describe("environment check", () => {
  it("starts without payment keys, names them and says what will not work", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => reportEnv(good)).not.toThrow();
    const said = String(warn.mock.calls[0]?.[0]);
    expect(said).toContain("PAYSTACK_SECRET_KEY is missing: payments cannot be started");
    expect(said).toContain("NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY is missing");
    expect(said).not.toContain("SUPABASE");
    expect(said).not.toContain("FLW");
  });

  it("starts with nothing set at all", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => reportEnv({})).not.toThrow();
  });

  it("treats an empty line as missing", () => {
    const { missing, wrong } = checkEnv({ ...good, SUPABASE_SECRET_KEY: " " });
    expect(missing.join()).toContain("SUPABASE_SECRET_KEY is missing");
    expect(wrong).toEqual([]);
  });

  it("does not start with a wrong key, and never shows its value", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const start = () => reportEnv({ ...good, PAYSTACK_SECRET_KEY: "pk_test_mixed_up" });
    expect(start).toThrow("PAYSTACK_SECRET_KEY is filled in wrongly");
    expect(start).not.toThrow("mixed_up");
  });

  it("gives a needed key, or an error that names it", () => {
    expect(requireEnv("SUPABASE_SECRET_KEY", good)).toBe("key");
    expect(() => requireEnv("PAYSTACK_SECRET_KEY", good)).toThrow("PAYSTACK_SECRET_KEY is missing");
  });

  it("knows the same keys as .env.example", () => {
    const file = readFileSync(join(import.meta.dirname, "../../.env.example"), "utf8");
    const listed = [...file.matchAll(/^([A-Z_]+)=/gm)].map((match) => match[1]);
    expect(listed.sort()).toEqual([...envKeys].sort());
  });
});
