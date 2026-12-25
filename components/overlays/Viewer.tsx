"use client";

import { useEffect, useRef, useState } from "react";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { useShell } from "@/lib/stores/shell";

/** One picture, full screen. Round buttons, arrow keys or a swipe go to the next one. */
export function Viewer() {
  const { pictures = [], at: first = 0 } = useShell((s) => s.about);
  const [at, setAt] = useState(first);
  const [failed, setFailed] = useState<string>();
  const start = useRef<{ x: number; y: number }>(undefined);
  const count = pictures.length;
  const go = (by: number) => setAt((i) => (i + by + count) % count);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setAt((i) => (i + 1) % count);
      if (e.key === "ArrowLeft") setAt((i) => (i - 1 + count) % count);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [count]);

  const picture = pictures[at];
  if (!picture) return null;
  return (
    <div
      className="look"
      data-from="translateY(3%)"
      role="dialog"
      aria-modal="true"
      aria-label="Picture viewer"
      style={{ touchAction: "pan-y pinch-zoom" }}
      onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        if (!start.current) return;
        const x = e.clientX - start.current.x;
        const y = e.clientY - start.current.y;
        start.current = undefined;
        if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) go(x < 0 ? 1 : -1);
      }}
      onPointerCancel={() => (start.current = undefined)}
    >
      {failed === picture.img ? (
        <p className="d-m on-dark" style={{ placeSelf: "center" }}>
          This picture did not load
        </p>
      ) : (
        <Pic
          name={picture.img}
          alt={picture.alt}
          draggable={false}
          onError={() => setFailed(picture.img)}
        />
      )}
      <div className="look__cap on-dark">
        <span role="status">
          {picture.alt}, {at + 1} of {count}
        </span>
        <span className="row" style={{ gap: 8 }}>
          {count > 1 && (
            <>
              <RoundButton icon="prev" label="Previous picture" onClick={() => go(-1)} />
              <RoundButton icon="next" label="Next picture" onClick={() => go(1)} />
            </>
          )}
          <RoundButton icon="x" label="Close" className="hole--light" data-close data-first />
        </span>
      </div>
    </div>
  );
}
