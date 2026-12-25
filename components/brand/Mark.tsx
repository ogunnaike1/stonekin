import { depthName, type Treatment } from "@/lib/content";
import { cx } from "@/lib/css";

type Props = {
  /** Which line is thick. 0 is all of them. */
  at: Treatment["depth"];
  /** Depth counts from the top, layers from the bottom. */
  reads: "depth" | "layer";
  large?: boolean;
};

/** Five lines, one thick: how deep a treatment works, or which layer a product is. */
export function Mark({ at, reads, large }: Props) {
  const lines = reads === "depth" ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5];
  const label =
    reads === "layer"
      ? `Layer ${at} of 5`
      : at
        ? `Works at: ${depthName(at).toLowerCase()}`
        : "Works at every depth";
  return (
    <span className={cx("glyph", large && "glyph--l")} role="img" aria-label={label}>
      {lines.map((line) => (
        <i key={line} className={line === at || at === 0 ? "on" : undefined} />
      ))}
    </span>
  );
}
