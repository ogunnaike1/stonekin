"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Quantity } from "@/components/ui/Quantity";
import type { Product } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";

/** How many, and into the bag. What is sold out offers a message instead. */
export function BuyRow({ product: p, main }: { product: Product; main?: boolean }) {
  const [qty, setQty] = useState(1);
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  return (
    <div className="row pdp__buy" data-mainbuy={main || undefined}>
      {p.soldOut ? (
        <button
          className={buttonClass()}
          type="button"
          style={{ flex: 1 }}
          onClick={(e) => show("notify", e.currentTarget, { product: p.id })}
        >
          Tell me when it’s back
        </button>
      ) : (
        <>
          <Quantity value={qty} onChange={setQty} name={p.name} />
          <button
            className={buttonClass()}
            type="button"
            style={{ flex: 1 }}
            onClick={(e) => {
              add(p.id, qty);
              show("bag", e.currentTarget);
            }}
          >
            Add to bag
          </button>
        </>
      )}
    </div>
  );
}
