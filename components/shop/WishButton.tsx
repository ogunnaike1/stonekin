"use client";

import { RoundButton } from "@/components/ui/RoundButton";
import type { Product } from "@/lib/content";
import { cx } from "@/lib/css";
import { isCalm } from "@/lib/motion";
import { useSaved } from "@/lib/stores/saved";

/** The heart. What it saves is on the wishlist page. */
export function WishButton({
  product: p,
  className,
}: {
  product: Pick<Product, "id" | "name">;
  className?: string;
}) {
  const saved = useSaved((s) => s.wishes.includes(p.id));
  const toggle = useSaved((s) => s.toggleWish);
  return (
    <RoundButton
      icon="heart"
      variant="bare"
      className={cx(className)}
      label={`${p.name}, on your wishlist`}
      aria-pressed={saved}
      onClick={(e) => {
        toggle(p.id);
        if (!isCalm()) e.currentTarget.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], 320);
      }}
    />
  );
}
