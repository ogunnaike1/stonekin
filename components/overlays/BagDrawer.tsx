"use client";

import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { BagLineItem } from "@/components/shop/BagLineItem";
import { DiscountCode } from "@/components/shop/DiscountCode";
import { EmptyBag } from "@/components/shop/EmptyBag";
import { buttonClass } from "@/components/ui/Button";
import { RoundButton } from "@/components/ui/RoundButton";
import { ToConfirm } from "@/components/ui/ToSupply";
import { layers, productById, products } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";
import { DrawerHead } from "./DrawerHead";

export function BagDrawer() {
  const { lines, add } = useBag();
  const show = useShell((s) => s.show);
  const has = (id: string) => lines.some((l) => l.variantId === id);
  const daycream = products[4]!;
  const known = lines.filter((l) => productById(l.variantId));
  return (
    <div
      className="drawer"
      data-from="translateX(100%)"
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
    >
      <DrawerHead title="Your bag" close="Close bag" />
      <div style={{ flex: 1, overflow: "auto", padding: "4px 28px" }}>
        {known.length === 0 && (
          <div style={{ paddingBlock: 24 }}>
            <EmptyBag />
          </div>
        )}
        <ul>
          {known.map((line) => (
            <BagLineItem key={line.variantId} line={line} />
          ))}
        </ul>
        {has("cream") && !has(daycream.id) && (
          <div className="missing">
            <Mark at={5} reads="layer" large />
            <div>
              <p>
                <strong>Day cream goes on last</strong>
              </p>
              <p className="small muted">
                {daycream.soldOut
                  ? "It is sold out. We can tell you when it is back."
                  : `It sits over the cream you already have here. ${layers[4].what}`}
              </p>
            </div>
            {daycream.soldOut ? (
              <RoundButton
                icon="mail"
                label="Tell me when it’s back, Day cream"
                variant="fill"
                onClick={(e) => show("notify", e.currentTarget, { product: daycream.id })}
              />
            ) : (
              <RoundButton
                icon="plus"
                label="Add Day cream"
                variant="fill"
                onClick={() => add(daycream.id)}
              />
            )}
          </div>
        )}
      </div>
      {known.length > 0 && (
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
            <DiscountCode id="dc" />
          </details>
          <div className="sum">
            <div>
              <span>Subtotal</span>
              <ToConfirm what="Price" />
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
      )}
    </div>
  );
}
