/** Whole kobo in, "₦18,500" out. Kobo are shown only when there are some. */
export function naira(kobo: number): string {
  if (!Number.isSafeInteger(kobo)) throw new RangeError(`Not a whole number of kobo: ${kobo}`);
  const rest = Math.abs(kobo) % 100;
  const whole = Math.trunc(Math.abs(kobo) / 100).toLocaleString("en-NG");
  return `${kobo < 0 ? "−" : ""}₦${whole}${rest ? `.${String(rest).padStart(2, "0")}` : ""}`;
}
