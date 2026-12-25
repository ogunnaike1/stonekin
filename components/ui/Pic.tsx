import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"img">, "src" | "alt"> & { name: string; alt: string };

/**
 * A picture of the design, from public/img, or "still/lamp" for a stop of the camera's road. A plain img on purpose: the files are already cut to size,
 * and the first ones must be the very pictures the camera starts from.
 */
export function Pic({ name, alt, ...rest }: Props) {
  const src = name.startsWith("still/") ? `/journey/${name}.webp` : `/img/${name}.webp`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} {...rest} />;
}
