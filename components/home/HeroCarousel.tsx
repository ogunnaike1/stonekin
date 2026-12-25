"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useShell } from "@/lib/stores/shell";
import { startHero } from "./shear";

/** Moves the slides it is given. The slides themselves come from the server. */
export function HeroCarousel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => startHero(ref.current!, useShell.getState().setDark), []);
  return (
    <section
      ref={ref}
      className="hero"
      id="top"
      data-road="hero 0"
      aria-roledescription="carousel"
      aria-label="Highlights"
    >
      {children}
    </section>
  );
}
