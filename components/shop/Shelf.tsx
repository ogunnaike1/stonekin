"use client";

import Link from "next/link";
import { Fragment } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { bookingHref, layers, shelf, SKIN_CHECK } from "@/lib/content";
import { cx } from "@/lib/css";
import { useShell } from "@/lib/stores/shell";
import { FilterFields } from "./FilterFields";
import { ProductCard } from "./ProductCard";
import { SORTS, useShop } from "./use-shop";

/** The shelf: by layer, by word, by filter, in the order you like. Everything chosen is in the address. */
export function Shelf() {
  const { state, set, shown, ticked, clear, filtered } = useShop();
  const show = useShell((s) => s.show);
  const n = shown.length;
  const plain = !filtered && state.sort === "layer";
  return (
    <>
      <div className="layerbar" role="group" aria-label="Shop by layer">
        <button
          type="button"
          className="layerbar__all"
          aria-pressed={!state.layer}
          onClick={() => void set({ layer: null })}
        >
          <span>All</span>
        </button>
        {layers.map((l) => {
          const on = state.layer === l.n;
          return (
            <button
              key={l.n}
              type="button"
              aria-pressed={on}
              className={cx(on && "on")}
              onClick={() => void set({ layer: on ? null : l.n })}
            >
              <i
                style={{
                  backgroundImage: `url(/img/cap${l.n}_band.webp)`,
                  backgroundColor: `var(--color-l${l.n})`,
                }}
              />
              <span>{l.verb}</span>
            </button>
          );
        })}
      </div>
      <div className="tools">
        <div className="find-in" role="search">
          <label className="sr" htmlFor="fs">
            Search the shop
          </label>
          <Icon name="search" />
          <input
            id="fs"
            type="search"
            placeholder="Search the shop"
            value={state.find}
            onChange={(e) => void set({ find: e.target.value || null })}
          />
        </div>
        <button
          className="chip only-s"
          type="button"
          onClick={(e) => show("filter", e.currentTarget)}
        >
          <Icon name="sliders" />
          Filter{ticked > 0 && `, ${ticked}`}
        </button>
        <p className="small muted tools__n" role="status">
          {n} {n === 1 ? "product" : "products"}
        </p>
        <label className="sr" htmlFor="sort">
          Sort
        </label>
        <select
          id="sort"
          className="sel"
          style={{ width: 230 }}
          value={state.sort}
          onChange={(e) => void set({ sort: e.target.value as typeof state.sort })}
        >
          {SORTS.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="shop__in">
        <aside className="filters" aria-label="Filters">
          <h2 className="sr">Filters</h2>
          <FilterFields />
        </aside>
        <div>
          <h2 className="sr">Products</h2>
          {n > 0 ? (
            <div className="pgrid">
              {shown.map((p, i) => (
                <Fragment key={p.id}>
                  {/* two notes stand between the products, as long as nothing is filtered */}
                  {plain && i === 4 && (
                    <a className="tile" href="#layering">
                      <Pic name="product_core" alt="" loading="lazy" />
                      <span className="tile__t">
                        <span className="d-m">What goes on first?</span>
                        <span className="lnk">How to layer</span>
                      </span>
                    </a>
                  )}
                  <ProductCard product={p} />
                </Fragment>
              ))}
              {plain && (
                <Link className="tile tile--wide" href={bookingHref([SKIN_CHECK.slug])}>
                  <Pic name="hero_lamp" alt="" loading="lazy" />
                  <span className="tile__t">
                    <span className="d-m">Not sure what you need?</span>
                    <span>Book a skin check. You leave with a list, not a bag.</span>
                    <span className="lnk">See free times</span>
                  </span>
                </Link>
              )}
            </div>
          ) : (
            <div className="mnone stack">
              <h3 className="d-m">
                {state.find.trim()
                  ? `No match for “${state.find.trim()}”`
                  : "Nothing like that yet"}
              </h3>
              <p className="measure-s">
                The shelf holds five products and one set. Take a filter away, or start again.
              </p>
              <button className={buttonClass({ size: "s" })} type="button" onClick={clear}>
                Show everything
              </button>
            </div>
          )}
          {n > 0 && (
            <div className="more">
              <p className="small">
                Showing {n} of {shelf.length}
              </p>
              <div className="more__bar" aria-hidden="true">
                <i style={{ width: `${(n / shelf.length) * 100}%` }} />
              </div>
              {filtered && (
                <button className={buttonClass({ variant: "line" })} type="button" onClick={clear}>
                  Show everything
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
