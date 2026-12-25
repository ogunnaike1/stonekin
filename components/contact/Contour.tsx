/** Height lines, like a map before there is one. Drawn from the same sums as the design. */
const W = 900;
const H = 560;
const SEED = 3;

const line = (k: number) => {
  const r = 26 + k * 30;
  let d = "";
  for (let a = 0; a <= 72; a++) {
    const t = (a / 72) * Math.PI * 2;
    const q =
      r *
      (1 +
        0.16 * Math.sin(t * 2 + SEED) +
        0.09 * Math.sin(t * 3 + k * 0.35 + SEED) +
        0.05 * Math.sin(t * 5 - k * 0.2));
    d += `${a ? "L" : "M"}${(W * 0.56 + Math.cos(t) * q * 1.35).toFixed(1)} ${(H * 0.5 + Math.sin(t) * q).toFixed(1)}`;
  }
  return `${d}Z`;
};

export const Contour = () => (
  <svg
    className="contour"
    viewBox={`0 0 ${W} ${H}`}
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    stroke="currentColor"
    strokeWidth=".8"
    aria-hidden="true"
  >
    {Array.from({ length: 13 }, (_, k) => (
      <path key={k} d={line(k)} strokeWidth={k % 4 === 0 ? 2 : undefined} />
    ))}
  </svg>
);
