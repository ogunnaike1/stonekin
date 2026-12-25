import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/css";

type Look = { variant?: "primary" | "light" | "line"; size?: "m" | "s"; wide?: boolean };

export const buttonClass = ({ variant = "primary", size = "m", wide }: Look = {}) =>
  cx(
    "btn",
    variant === "light" && "btn--light",
    variant === "line" && "btn--line",
    size === "s" && "btn--s",
    wide && "btn--wide",
  );

/** A round link that looks pressable. For a button that acts, use `buttonClass()` on a button. */
export function ButtonLink({
  href,
  children,
  ...look
}: Look & { href: string; children: ReactNode }) {
  return (
    <Link className={buttonClass(look)} href={href}>
      {children}
    </Link>
  );
}

/** The underline breaks, and the break moves on hover. */
export function BrokenLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="lnk" href={href}>
      {children}
    </Link>
  );
}
