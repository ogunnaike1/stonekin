"use client";

import { useRef } from "react";
import type { Step } from "@/lib/content";
import { css } from "@/lib/css";
import { useOnceInView } from "@/lib/use-once-in-view";

/** The session standing up, to scale: every bed is as tall as its minutes. It is laid down once, bed by bed. */
export function Session({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useOnceInView(ref, "0px 0px -25% 0px");
  return (
    <div className="sess">
      <h2 className="d-l">
        What happens,
        <br />
        minute by minute
      </h2>
      <ol className="sess__core" ref={ref}>
        {steps.map(({ name, minutes, line }, i) => (
          <li key={name} style={css({ "--m": minutes, "--c": `var(--color-l${5 - i})` })}>
            <i style={{ backgroundImage: `url(/img/cap${5 - i}_band.webp)` }} />
            <span className="sess__m">{minutes} min</span>
            <div>
              <h3 className="d-s">{name}</h3>
              <p className="muted">{line}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
