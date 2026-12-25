"use client";

import { RoundButton } from "@/components/ui/RoundButton";
import type { Product } from "@/lib/content";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";

/** Adds one and opens the bag. A sold out product asks for a number instead. */
export function AddToBag({
  product: p,
  quiet,
}: {
  product: Pick<Product, "id" | "name" | "soldOut">;
  /** On the bag page the line itself appears, so the drawer stays shut. */
  quiet?: boolean;
}) {
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  return p.soldOut ? (
    <RoundButton
      icon="mail"
      variant="fill"
      label={`${p.name} is sold out. Tell me when it is back`}
      onClick={(e) => show("notify", e.currentTarget, { product: p.id })}
    />
  ) : (
    <RoundButton
      icon="plus"
      variant="fill"
      label={`Add to bag, ${p.name}`}
      data-add={p.id}
      onClick={(e) => {
        add(p.id);
        if (!quiet) show("bag", e.currentTarget);
      }}
    />
  );
}
