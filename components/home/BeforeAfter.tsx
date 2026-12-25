"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { css, cx } from "@/lib/css";

/** Drag, tap or arrow keys. The edge follows the finger exactly. Stone, until there are real results to share. */
export function BeforeAfter({ start = 46, wide }: { start?: number; wide?: boolean }) {
  const [x, setX] = useState(start);
  const loading = wide ? undefined : "lazy";
  const dragging = useRef(false);
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setX(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  const end = () => (dragging.current = false);
  return (
    <div
      className={cx("slab", wide && "slab--wide")}
      data-ba
      style={css({ "--x": `${x}%` })}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        follow(e);
      }}
      onPointerMove={(e) => dragging.current && follow(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="slab__a">
        <Pic name="slab_polished" alt="The same stone after polishing" loading={loading} />
      </div>
      <div className="slab__b">
        <Pic name="slab_rough" alt="A slab of green stone, sawn and rough" loading={loading} />
      </div>
      <input
        className="sr"
        type="range"
        min="0"
        max="100"
        value={Math.round(x)}
        onChange={(e) => setX(+e.target.value)}
        aria-label="Show more of before or after"
      />
      <span className="slab__h" aria-hidden="true">
        <span className="hole hole--fill">
          <Icon name="prev" />
          <Icon name="next" />
        </span>
      </span>
      <span className="tag slab__l">Before</span>
      <span className="tag slab__r">After</span>
    </div>
  );
}
