"use client";

import { useEffect, useRef } from "react";

export type Bed = { id: string; name: string; colour: string; size: number };

/** Page progress: one bed per section, each as tall as its section really is, and a marker for where you are. */
export function CoreIndex({ beds }: { beds: Bed[] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const core = ref.current;
    const mark = core?.querySelector("i");
    if (!core || !mark) return;
    const ending = new AbortController();
    const { signal } = ending;
    const links = [...core.querySelectorAll("a")];
    const size = () =>
      links.forEach((link) => {
        const section = document.querySelector<HTMLElement>(link.hash);
        if (section) link.style.flexGrow = String(section.offsetHeight);
      });
    const move = () => {
      const most = document.documentElement.scrollHeight - innerHeight;
      mark.style.top = `calc(${(most ? scrollY / most : 0) * 100}% - 1.5px)`;
    };
    size();
    move();
    addEventListener("resize", size, { signal });
    addEventListener("load", size, { signal });
    addEventListener("scroll", move, { passive: true, signal });
    return () => ending.abort();
  }, []);
  return (
    <nav className="coreix" aria-label="Page sections" ref={ref}>
      {beds.map(({ id, name, colour, size }) => (
        <a key={id} href={`#${id}`} style={{ background: `var(${colour})`, flexGrow: size }}>
          <span>{name}</span>
        </a>
      ))}
      <i />
    </nav>
  );
}
