"use client";

import { useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { ButtonLink } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Pic } from "@/components/ui/Pic";
import { Price, ToConfirm } from "@/components/ui/ToSupply";
import { productById, products, states } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";
import { useHydrated } from "@/lib/use-hydrated";
import { AddToBag } from "./AddToBag";
import { BagLineItem } from "./BagLineItem";
import { DiscountCode } from "./DiscountCode";
import { EmptyBag } from "./EmptyBag";

const COLLECT = "Collect at the clinic";
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six"];

export function BagPage() {
  const ready = useHydrated(useBag);
  const bag = useBag((s) => s.lines);
  const [to, setTo] = useState(COLLECT);
  const lines = bag.filter((l) => productById(l.variantId));
  const n = lines.length;
  const known = lines.every((l) => productById(l.variantId)!.priceKobo !== null);
  const subtotal = known
    ? lines.reduce((sum, l) => sum + productById(l.variantId)!.priceKobo! * l.qty, 0)
    : null;
  // the full set holds one of each, so nothing goes with it
  const more = lines.some((l) => l.variantId === "full-set")
    ? []
    : products.filter((p) => !p.soldOut && !lines.some((l) => l.variantId === p.id)).slice(0, 3);
  return (
    <>
      <div className="shop__top">
        <h1 className="d-xl">Your bag</h1>
        <p className="e-l" role="status">
          {ready &&
            (n
              ? `${words[n]} ${n === 1 ? "product" : "products"}. Collect at your visit, or have it sent.`
              : "It keeps what you choose, on this device.")}
        </p>
      </div>
      {!ready ? (
        <div className="skel" role="status" aria-label="Loading your bag">
          <i />
          <i />
          <i />
        </div>
      ) : !n ? (
        <EmptyBag as="h2" />
      ) : (
        <div className="bagp">
          <div>
            <ul style={{ borderTop: "1px solid var(--color-rule-2)" }}>
              {lines.map((line) => (
                <BagLineItem key={line.variantId} line={line} as="h2" />
              ))}
            </ul>
            {more.length > 0 && (
              <div className="gap3">
                <h2 className="d-m">Goes with these</h2>
                <ul className="g3">
                  {more.map((p) => (
                    <li key={p.id}>
                      <Pic name={p.img} alt="" loading="lazy" />
                      <div className="row between">
                        <span className="row" style={{ gap: 10 }}>
                          <Mark at={p.layer} reads="layer" />
                          <strong>{p.name}</strong>
                        </span>
                        <AddToBag product={p} quiet />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <aside className="bagp__sum" aria-labelledby="sum">
            <h2 className="d-m" id="sum">
              Summary
            </h2>
            <Field
              as="select"
              id="st"
              label="Where is it going?"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            >
              {[COLLECT, ...states].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Field>
            <DiscountCode id="dc2" label />
            <div className="sum">
              <div>
                <span>Subtotal</span>
                <Price kobo={subtotal} />
              </div>
              <div>
                <span>{to === COLLECT ? "Collection" : "Delivery"}</span>
                {to === COLLECT ? (
                  <span className="muted">At your visit, or at the desk</span>
                ) : (
                  <span>
                    {to}, <ToConfirm what="price and days" />
                  </span>
                )}
              </div>
              <div>
                <span>Discount</span>
                <span className="muted">None added</span>
              </div>
              <div className="total">
                <strong>Total</strong>
                <Price kobo={null} large />
              </div>
              <ButtonLink href="/checkout" wide>
                Go to checkout
              </ButtonLink>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
