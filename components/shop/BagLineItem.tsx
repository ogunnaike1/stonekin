"use client";

import { Pic } from "@/components/ui/Pic";
import { Quantity } from "@/components/ui/Quantity";
import { Price } from "@/components/ui/ToSupply";
import { productById } from "@/lib/content";
import { useBag, type BagLine } from "@/lib/stores/bag";

/** One product in the bag: in the drawer, and larger on the bag page. */
export function BagLineItem({
  line: { variantId, qty },
  as: Heading = "h3",
}: {
  line: BagLine;
  as?: "h2" | "h3";
}) {
  const { setQty, remove } = useBag();
  const p = productById(variantId);
  if (!p) return null;
  return (
    <li className="line-item">
      <Pic name={p.img} alt="" />
      <div>
        <Heading className="d-s">{p.name}</Heading>
        <p className="small muted">{p.type}</p>
      </div>
      <Price kobo={p.priceKobo === null ? null : p.priceKobo * qty} />
      <div>
        <Quantity value={qty} onChange={(n) => setQty(variantId, n)} name={p.name} />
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
}
