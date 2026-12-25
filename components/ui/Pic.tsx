import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"img">, "src" | "alt"> & { name: string; alt: string };

/**
 * A picture of the design, from public/img. A plain img on purpose: the files are already cut to size,
 * and the first ones must be the very pictures the camera starts from.
 */
export function Pic({ name, alt, ...rest }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${name}.webp`} alt={alt} {...rest} />;
}
