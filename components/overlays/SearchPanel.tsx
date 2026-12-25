"use client";

import Link from "next/link";
import { useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { PriceToSupply } from "@/components/ui/ToSupply";
import { productHref, products, treatmentHref, treatments } from "@/lib/content";

const TRY = [
  ["back massage", "/treatments?find=back+massage"],
  ["patch test", "/treatments?find=patch+test"],
  ["lash set", "/treatments?find=lash+set"],
  ["cream for daytime", "/shop?find=cream+for+daytime"],
] as const;

/** Every word typed has to be somewhere in the name, the line or the other words for it. */
const matches = (query: string, ...where: (string | undefined)[]) => {
  const text = where.join(" ").toLowerCase();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((w) => text.includes(w));
};

/** Treatments first, then products. Opens with an example, selected: the first letter typed replaces it. */
export function SearchPanel() {
  const [query, setQuery] = useState("facial");
  const foundT = treatments.filter((t) => matches(query, t.name, t.line, t.find));
  const foundP = products.filter((p) => matches(query, p.name, p.type, p.find));
  return (
    <div
      className="find"
      data-from="translateY(-102%)"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="wrap">
        <div className="find__bar">
          <label className="sr" htmlFor="q">
            Search treatments and products
          </label>
          <Icon name="search" />
          <input
            id="q"
            className="d-l"
            type="search"
            placeholder="Search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-first
          />
          <RoundButton icon="x" label="Close search" data-close />
        </div>
        <div className="grid find__res">
          <div style={{ gridColumn: "1/4" }}>
            <h3 className="small muted">Try</h3>
            <ul className="plainlinks">
              {TRY.map(([name, href]) => (
                <li key={name}>
                  <Link href={href}>{name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ gridColumn: "4/9" }}>
            <h3 className="small muted" role="status">
              Treatments, {foundT.length}
            </h3>
            {foundT.map((t) => (
              <Link className="hit" href={treatmentHref(t)} key={t.slug}>
                <Pic name={t.img} alt="" />
                <span>
                  <span className="d-s">{t.name}</span>
                  <br />
                  <span className="small muted">{t.line}</span>
                </span>
                <Mark at={t.depth} reads="depth" />
              </Link>
            ))}
            {foundT.length === 0 && (
              <p>
                Not sure what it is called?{" "}
                <Link className="under" href="/book?t=skin-check">
                  Book a skin check
                </Link>
              </p>
            )}
          </div>
          <div style={{ gridColumn: "9/13" }}>
            <h3 className="small muted">Products, {foundP.length}</h3>
            {foundP.map((p) => (
              <Link className="hit" href={productHref(p)} key={p.id}>
                <Pic name={p.img} alt="" />
                <span>
                  <span className="d-s">{p.name}</span>
                  <br />
                  <span className="small muted">{p.type}</span>
                </span>
                <PriceToSupply />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
