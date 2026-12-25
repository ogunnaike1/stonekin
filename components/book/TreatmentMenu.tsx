"use client";

import Link from "next/link";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { Minutes, Price } from "@/components/ui/ToSupply";
import {
  depthName,
  depths,
  SKIN_CHECK,
  treatmentHref,
  treatments,
  wordsOf,
  type MenuItem,
  type Treatment,
} from "@/lib/content";
import { cx } from "@/lib/css";
import { finds } from "@/lib/find";
import { AddTreatment } from "./AddTreatment";

const FILTERS = {
  find: parseAsString.withDefault(""),
  depth: parseAsInteger.withDefault(0),
  kind: parseAsString.withDefault(""),
};

const Row = ({ item, checkFirst }: { item: MenuItem; checkFirst?: boolean }) => (
  <li className="mrow">
    <div>
      <h3 className="d-s">{item.name}</h3>
      <p className="small muted">{item.line}</p>
    </div>
    <span>
      <Minutes value={item.minutes} />
    </span>
    <Price kobo={item.priceKobo} />
    {!checkFirst && <AddTreatment slug={item.slug} name={item.name} />}
  </li>
);

function Kind({ kind: t, first }: { kind: Treatment; first: boolean }) {
  return (
    <section className="mcat" id={t.slug} data-d={t.depth}>
      <Link href={treatmentHref(t)} className="mcat__pic" tabIndex={-1} aria-hidden="true">
        <Pic name={t.img} alt="" loading={first ? undefined : "lazy"} />
      </Link>
      <div>
        <h2 className="d-l">{t.name}</h2>
        <p className="mcat__d small">
          <Mark at={t.depth} reads="depth" />
          <span>Works at: {depthName(t.depth).toLowerCase()}</span>
        </p>
        <p className="e-m measure-s" style={{ margin: "12px 0 26px" }}>
          {t.line}
        </p>
        {t.checkFirst && (
          <div className="mcat__first">
            <p>
              <strong>We look first.</strong> These start with a skin check and a patch test. If
              they suit you, we book the treatment itself with you there.
            </p>
            <AddTreatment slug={SKIN_CHECK.slug} name={`Skin check for ${t.name.toLowerCase()}`} />
          </div>
        )}
        <ul>
          {t.items.map((item) => (
            <Row key={item.slug} item={item} checkFirst={t.checkFirst} />
          ))}
        </ul>
        <p className="mcat__more">
          <BrokenLink href={treatmentHref(t)}>What to expect</BrokenLink>
        </p>
      </div>
    </section>
  );
}

/** The whole menu: find by word, by kind or by depth. What is shown lives in the address. */
export function TreatmentMenu() {
  const [{ find, depth, kind }, setFilters] = useQueryStates(FILTERS);
  const [here, setHere] = useState(treatments[0]!.slug);
  const list = useRef<HTMLElement>(null);
  const sections = useRef<HTMLDivElement>(null);

  const shown = treatments.filter(
    (t) =>
      (!kind || t.slug === kind) &&
      (!depth || t.depth === depth || t.depth === 0) &&
      (!find.trim() || finds(find, wordsOf(t))),
  );
  const key = shown.map((t) => t.slug).join();
  const current = shown.some((t) => t.slug === here) ? here : shown[0]?.slug;

  // the sticky list shows where you are
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setHere(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.current?.querySelectorAll(".mcat").forEach((s) => watch.observe(s));
    return () => watch.disconnect();
  }, [key]);

  // on phones the list is a row of its own: the current name stays in sight
  useEffect(() => {
    const nav = list.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && link && nav.scrollWidth > nav.clientWidth)
      nav.scrollTo({ left: link.offsetLeft - (nav.firstElementChild as HTMLElement).offsetLeft });
  }, [current]);

  const clear = () => void setFilters({ find: null, depth: null, kind: null });
  return (
    <>
      <div className="wrap">
        <div className="tfind" role="search">
          <div className="find-in">
            <label className="sr" htmlFor="tf">
              Find a treatment
            </label>
            <Icon name="search" />
            <input
              id="tf"
              type="search"
              placeholder="Find a treatment"
              autoComplete="off"
              value={find}
              onChange={(e) => void setFilters({ find: e.target.value || null })}
            />
          </div>
          <div>
            <label className="sr" htmlFor="tk">
              Show one kind
            </label>
            <select
              id="tk"
              className="sel"
              value={kind}
              onChange={(e) => void setFilters({ kind: e.target.value || null })}
            >
              <option value="">All nine kinds</option>
              {treatments.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="levs" role="group" aria-label="Show by depth">
            {[{ d: 0, name: "All" } as const, ...depths].map(({ d, name }) => (
              <button
                key={d}
                type="button"
                className={cx("chip", depth === d && "on")}
                aria-pressed={depth === d}
                onClick={() => void setFilters({ depth: d || null })}
              >
                {d > 0 && <Mark at={d} reads="depth" />}
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap mpage">
        <nav className="mnav" aria-label="Kinds of treatment" ref={list}>
          {shown.map((t) => (
            <a
              key={t.slug}
              href={`#${t.slug}`}
              aria-current={t.slug === current ? "true" : undefined}
            >
              {t.name}
            </a>
          ))}
          <div style={{ marginTop: 28 }}>
            <ButtonLink href={`/book?t=${SKIN_CHECK.slug}`}>Book a skin check</ButtonLink>
          </div>
        </nav>
        <div ref={sections}>
          {shown.map((t, i) => (
            <Kind key={t.slug} kind={t} first={i === 0} />
          ))}
          <div role="status">
            {shown.length === 0 && (
              <div className="mnone stack">
                <p className="d-m">
                  {find.trim() ? `No match for “${find.trim()}”` : "Nothing at that depth"}
                </p>
                <p>Try a shorter word, or ask us on WhatsApp.</p>
                <div className="row">
                  <button type="button" className="chip" onClick={clear}>
                    Show all nine
                  </button>
                  <BrokenLink href="/contact">Ask us</BrokenLink>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
