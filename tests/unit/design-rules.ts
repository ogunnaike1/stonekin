/** The rules of CLAUDE.md that a machine can check: tokens only, no shadows, one radius. */
const RULES = [
  {
    name: "raw hex colour, use a token",
    // Not an address such as href="#add" or /page#add, and not a character code such as &#160;
    pattern: /(?<![\w&/.]|href=["'{`]{1,2})#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi,
  },
  { name: "shadow", pattern: /shadow-|box-?shadow/gi },
  { name: "radius other than rounded-pill", pattern: /rounded-(?!pill(?![\w-]))/g },
];

export function findViolations(source: string) {
  return source
    .split("\n")
    .flatMap((line, i) =>
      RULES.flatMap(({ name, pattern }) =>
        [...line.matchAll(pattern)].map(() => `line ${i + 1}: ${name}: ${line.trim()}`),
      ),
    );
}
