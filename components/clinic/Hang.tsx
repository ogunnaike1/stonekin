"use client";

import { useState } from "react";
import { BrokenLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { galleryKinds, pictures, type GalleryKind } from "@/lib/content";
import { cx } from "@/lib/css";
import { useShell } from "@/lib/stores/shell";

/** The pictures as they hang, or one kind of them. A tap opens the viewer with the pictures on show. */
export function Hang() {
  const [kind, setKind] = useState<GalleryKind>();
  const show = useShell((s) => s.show);
  const shown = pictures.filter((p) => !kind || p.kind === kind);
  return (
    <>
      <div className="row" role="group" aria-label="Show" style={{ marginBottom: 28 }}>
        {[undefined, ...galleryKinds].map((k) => (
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
        {kind && shown.length > 0 && `${kind}: ${shown.length} of ${pictures.length} pictures`}
      </p>
      {shown.length ? (
        <div className={cx("masonry", kind && "is-few")}>
          {shown.map((p, i) => (
            <figure className={`m${pictures.indexOf(p) + 1}`} key={p.img}>
              <button
                type="button"
                onClick={(e) => show("look", e.currentTarget, { pictures: shown, at: i })}
              >
                <Pic name={p.img} alt={p.alt} loading={i < 3 ? undefined : "lazy"} />
              </button>
            </figure>
          ))}
        </div>
      ) : (
        <div className="mnone stack" role="status">
          <h2 className="d-m">No results to show yet</h2>
          <p className="measure-s">
            They open when there are photographs with written consent, both dates and the number of
            sessions.
          </p>
          <BrokenLink href="/results">See how we will show them</BrokenLink>
        </div>
      )}
    </>
  );
}
