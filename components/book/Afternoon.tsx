"use client";

import { parseAsNativeArrayOf, parseAsString, useQueryState } from "nuqs";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { bookingHref, inHours, kindBySlug, spaParts, spaStart } from "@/lib/content";
import { cx } from "@/lib/css";
import { isCalm, SETTLE } from "@/lib/motion";

/**
 * Two or three spa treatments one after another. Each lays its own length into the bar.
 * The choice is in the address as ?t=, so it can be sent to a friend; "?t=" alone means nothing is chosen.
 */
export function Afternoon() {
  const [raw, set] = useQueryState("t", parseAsNativeArrayOf(parseAsString));
  const bar = useRef<HTMLDivElement>(null);
  const wanted = raw.length ? raw : spaStart;
  const parts = spaParts.filter((p) => wanted.includes(p.slug));
  const slugs = parts.map((p) => p.slug);
  const toggle = (slug: string) => {
    const next = spaParts
      .map((p) => p.slug)
      .filter((s) => (s === slug ? !slugs.includes(s) : slugs.includes(s)));
    void set(next.length ? next : [""]);
    if (isCalm()) return;
    requestAnimationFrame(() => {
      for (const piece of bar.current?.children ?? [])
        piece.animate([{ transform: "scaleX(.2)" }, { transform: "none" }], {
          duration: 520,
          easing: SETTLE,
        });
    });
  };
  return (
    <div>
      <ul className="aft__l">
        {spaParts.map(({ slug, sampleMinutes }) => {
          const on = slugs.includes(slug);
          return (
            <li key={slug}>
              <button
                type="button"
                className="aft__b"
                aria-pressed={on}
                onClick={() => toggle(slug)}
              >
                <span className="d-m">{kindBySlug(slug)!.name}</span>
                <span className="small">{sampleMinutes} min</span>
                <span className={cx("hole", on && "hole--light")}>
                  <Icon name={on ? "check" : "plus"} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="aft__bar" aria-hidden="true" ref={bar}>
        {parts.map(({ slug, sampleMinutes, band }) => (
          <i
            key={slug}
            style={{
              flex: `${sampleMinutes} 1 0`,
              backgroundImage: `url(/img/cap${band}_band.webp)`,
            }}
          />
        ))}
      </div>
      <div className="row between">
        <p className="d-m" role="status">
          {inHours(parts.reduce((sum, p) => sum + p.sampleMinutes, 0)) || "Pick something"}
        </p>
        <ButtonLink href={bookingHref(slugs)} variant="light">
          See free times
        </ButtonLink>
      </div>
    </div>
  );
}
