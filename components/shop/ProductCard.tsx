"use client";

import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { Price } from "@/components/ui/ToSupply";
import { productHref, type Product } from "@/lib/content";
import { cx } from "@/lib/css";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";
import { WishButton } from "./WishButton";

const flagOf = (p: Product) =>
  p.soldOut ? "Sold out" : p.kind === "set" ? "Set of five" : p.isNew ? "New" : undefined;

export function ProductCard({
  product: p,
  as: Heading = "h3",
}: {
  product: Product;
  as?: "h2" | "h3";
}) {
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  const flag = flagOf(p);
  return (
    <article className={cx("pc", p.soldOut && "sold")}>
      <div className="pc__img">
        <Link href={productHref(p)} tabIndex={-1} aria-hidden="true">
          <Pic name={p.img} alt="" loading="lazy" />
        </Link>
        {flag && <span className="pc__flag">{flag}</span>}
        <WishButton product={p} className="pc__wish" />
        <div className="pc__act">
          <button
            type="button"
            aria-label={`Quick view, ${p.name}`}
            onClick={(e) => show("quick", e.currentTarget, { product: p.id })}
          >
            Quick view
          </button>
          {p.soldOut ? (
            <button
              type="button"
              aria-label={`Tell me when it’s back, ${p.name}`}
              onClick={(e) => show("notify", e.currentTarget, { product: p.id })}
            >
              <span>Tell me when it’s back</span>
              <Icon name="mail" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Add to bag, ${p.name}`}
              onClick={(e) => {
                add(p.id);
                show("bag", e.currentTarget);
              }}
            >
              <span>Add to bag</span>
              <Icon name="plus" />
            </button>
          )}
        </div>
      </div>
      <div className="pc__body">
        <Mark at={p.layer} reads="layer" />
        <Heading className="d-s">
          <Link href={productHref(p)}>{p.name}</Link>
        </Heading>
        <Price kobo={p.priceKobo} />
        <p className="pc__type">{p.type}</p>
      </div>
    </article>
  );
}
