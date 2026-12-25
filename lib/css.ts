import type { CSSProperties } from "react";

/** Styles that carry custom properties, which React's own type does not know. */
export const css = (style: CSSProperties & Record<`--${string}`, string | number>) =>
  style as CSSProperties;

export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ");
