/** Every word typed has to be somewhere in the text. An empty search finds nothing. */
export function finds(query: string, ...where: (string | undefined)[]) {
  const text = where.join(" ").toLowerCase();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((w) => text.includes(w));
}
