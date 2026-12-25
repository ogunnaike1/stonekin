"use client";

import Link from "next/link";
import { useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { buttonClass } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { PriceToSupply } from "@/components/ui/ToSupply";
import { products } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";

export function BagDrawer() {
  const { lines, add, setQty, remove } = useBag();
  const [codeTried, setCodeTried] = useState(false);
  const has = (id: string) => lines.some((l) => l.variantId === id);
  return (
    <div
      className="drawer"
      data-from="translateX(100%)"
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
    >
      <div
        className="between row"
        style={{ padding: "22px 28px", borderBottom: "1px solid var(--color-rule)" }}
      >
        <h2 className="d-m">Your bag</h2>
        <RoundButton icon="x" label="Close bag" variant="bare" data-close data-first />
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "4px 28px" }}>
        {lines.length === 0 && (
          <p className="e-m" style={{ paddingBlock: 24 }}>
            Nothing in here yet.
          </p>
        )}
        <ul>
          {lines.map(({ variantId, qty }) => {
            const p = products.find((x) => x.id === variantId);
            if (!p) return null;
            return (
              <li className="line-item" key={variantId}>
                <Pic name={p.img} alt="" />
                <div>
                  <h3 className="d-s">{p.name}</h3>
                  <p className="small muted">{p.type}</p>
                </div>
                <PriceToSupply />
                <div>
                  <div className="qty">
                    <button
                      type="button"
                      aria-label={`One less, ${p.name}`}
                      onClick={() => setQty(variantId, qty - 1)}
                    >
                      −
                    </button>
                    <output>{qty}</output>
                    <button
                      type="button"
                      aria-label={`One more, ${p.name}`}
                      onClick={() => setQty(variantId, qty + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="small under"
                  aria-label={`Remove ${p.name}`}
                  style={{ justifySelf: "end", alignSelf: "center" }}
                  onClick={() => remove(variantId)}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
        {has("cream") && !has("daycream") && (
          <div className="missing">
            <Mark at={5} reads="layer" large />
            <div>
              <p>
                <strong>Day cream goes on last</strong>
              </p>
              <p className="small muted">It sits over the cream you already have here.</p>
            </div>
            <RoundButton
              icon="plus"
              label="Add Day cream"
              variant="fill"
              onClick={() => add("daycream")}
            />
          </div>
        )}
      </div>
      <div
        style={{
          padding: "20px 28px 28px",
          borderTop: "1px solid var(--color-rule-2)",
          display: "grid",
          gap: 18,
        }}
      >
        <details className="code">
          <summary className="small">
            <span className="under">Add a discount code</span>
          </summary>
          <form
            className="news news--line"
            onSubmit={(e) => {
              e.preventDefault();
              setCodeTried(true);
            }}
          >
            <label className="sr" htmlFor="dc">
              Discount code
            </label>
            <input id="dc" type="text" />
            <button className={buttonClass({ size: "s" })} type="submit">
              Apply
            </button>
          </form>
          <p className="small muted" role="status">
            {codeTried && "Discount codes are not switched on yet."}
          </p>
        </details>
        <div className="sum">
          <div>
            <span>Subtotal</span>
            <PriceToSupply />
          </div>
          <div className="small muted">
            <span>Delivery</span>
            <span>By courier, or collect at your appointment</span>
          </div>
        </div>
        <Link className={buttonClass({ wide: true })} href="/checkout">
          Go to checkout
        </Link>
        <Link className="small under" href="/bag" style={{ justifySelf: "center" }}>
          Open the full bag
        </Link>
      </div>
    </div>
  );
}
