export type Connection = { saveData?: boolean; effectiveType?: string };

const HERE = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Why this connection should not carry the camera's pictures, or nothing if it can.
 * "3g" does not count: Chrome guesses it from the delay, so good lines far from the server are called 3g too.
 */
export function tooThin(net: Connection | undefined, hostname: string): string | undefined {
  if (!net || HERE.has(hostname)) return undefined;
  if (net.saveData) return "the browser's data saver is on";
  if (/2g/.test(net.effectiveType ?? "")) return `the connection is ${net.effectiveType}`;
  return undefined;
}

/** In development the console says exactly why the camera is not running. Visitors never see it. */
export function tell(reason: string, error?: unknown) {
  if (process.env.NODE_ENV === "production") return;
  console.warn(`[journey] ${reason}`, ...(error === undefined ? [] : [error]));
}
