"use client";

import { buttonClass } from "@/components/ui/Button";
import type { Product } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";

/** One in the bag, or a message when it is back. */
export function BuyButton({ product: p }: { product: Pick<Product, "id" | "soldOut"> }) {
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  return (
    <button
      className={buttonClass({ size: "s" })}
      type="button"
      onClick={(e) => {
        if (p.soldOut) return show("notify", e.currentTarget, { product: p.id });
        add(p.id);
        show("bag", e.currentTarget);
      }}
    >
      {p.soldOut ? "Tell me when" : "Add to bag"}
    </button>
  );
}
