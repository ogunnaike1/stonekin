"use client";

import { useRef } from "react";
import { hour } from "@/lib/content";
import { css } from "@/lib/css";
import { useOnceInView } from "@/lib/use-once-in-view";

/** One hour, to scale: every bed is as long as its minutes. It is laid down once, bed by bed. */
export function HourBar() {
  const ref = useRef<HTMLOListElement>(null);
  useOnceInView(ref, "0px 0px -22% 0px");
  return (
    <ol className="hourbar" aria-label="One hour, to scale" ref={ref}>
      {hour.map(({ minutes, name, line }, i) => (
        <li key={name} style={css({ "--m": minutes, "--i": i })}>
          <i style={{ backgroundImage: `url(/img/cap${5 - i}_band.webp)` }} />
          <span className="hourbar__m">{minutes} min</span>
          <h3 className="d-s">{name}</h3>
          <p className="small">{line}</p>
        </li>
      ))}
    </ol>
  );
}
