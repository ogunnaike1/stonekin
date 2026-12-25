/** A Nigerian mobile number, however it is typed, as +234 and ten digits. Nothing if it is not one. */
export function nigerianPhone(typed: string): string | undefined {
  const digits = typed.replace(/[\s().-]/g, "").replace(/^(\+|00)?234(?=0?\d{10}$)/, "0");
  const local = digits.replace(/^00/, "0");
  return /^0[789][01]\d{8}$/.test(local) ? `+234${local.slice(1)}` : undefined;
}

/** Says what is wrong with it, and how to put it right. */
export const PHONE_HELP = "Nigerian mobile numbers have 11 digits, such as 0803 000 0000.";
