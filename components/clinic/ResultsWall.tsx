"use client";

import { useState } from "react";
import { resultFrames, resultKinds } from "@/lib/content";
import { cx } from "@/lib/css";

/** Six frames, each kept for one kind of treatment. They stay empty until there is a pair with written consent. */
export function ResultsWall() {
  const [kind, setKind] = useState<(typeof resultKinds)[number]>();
  const shown = resultFrames.filter((f) => !kind || f.kind === kind);
  return (
    <>
      <div
        className="row"
        role="group"
        aria-label="Show results for"
        style={{ margin: "8px 0 28px" }}
      >
        {[undefined, ...resultKinds].map((k) => (
          <button
            key={k ?? "all"}
            type="button"
            className={cx("chip", k === kind && "on")}
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
          >
            {k ?? "Everything"}
          </button>
        ))}
      </div>
      <p className="sr" role="status">
        {kind &&
          `${kind}: ${shown.length === 1 ? "one frame" : `${shown.length} frames`}, still empty`}
      </p>
      <div className="resg">
        {shown.map((f) => (
          <figure key={resultFrames.indexOf(f)}>
            <div className="slot">
              <p className="cap">
                <b>Pair {resultFrames.indexOf(f) + 1}.</b> Before and after, same lamp, same
                distance.
              </p>
            </div>
            <figcaption>
              <strong>{f.kind}</strong>
              <span className="tc">Sessions and dates to confirm</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
