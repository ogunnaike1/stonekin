"use client";

import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { productById } from "@/lib/content";
import { useSaved } from "@/lib/stores/saved";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductCard } from "./ProductCard";

export function Wishlist() {
  const ready = useHydrated(useSaved);
  const wishes = useSaved((s) => s.wishes).flatMap((id) => productById(id) ?? []);
  if (!ready)
    return (
      <div className="skel" role="status" aria-label="Loading your wishlist">
        <i />
        <i />
        <i />
      </div>
    );
  if (!wishes.length)
    return (
      <div className="mnone stack">
        <p className="d-m">Nothing saved yet</p>
        <p className="measure-s">Tap the heart on any product and it lands here.</p>
        <div className="row">
          <ButtonLink href="/shop" size="s">
            See the shop
          </ButtonLink>
          <BrokenLink href="/treatments">See treatments</BrokenLink>
        </div>
      </div>
    );
  return (
    <div className="p4" style={{ marginTop: 8 }}>
      {wishes.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
      <div className="slot" style={{ aspectRatio: "4/5" }}>
        <p className="cap">
          <b>Room for more.</b> Tap the heart on any product and it lands here.
        </p>
      </div>
    </div>
  );
}
