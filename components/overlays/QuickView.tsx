"use client";

import { useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { BuyRow } from "@/components/shop/BuyRow";
import { BrokenLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { Price, ToConfirm } from "@/components/ui/ToSupply";
import { layers, productById, productHref, products } from "@/lib/content";
import { useShell } from "@/lib/stores/shell";

export function QuickView() {
  const id = useShell((s) => s.about.product);
  const [p] = useState(() => productById(id ?? ""));
  if (!p) return null;
  const by = (layer: number) => products.find((x) => x.layer === layer)?.name;
  return (
    <div
      className="quickv"
      data-from="translateY(4%)"
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name}, quick view`}
    >
      <div className="quickv__img">
        <Pic name={p.img} alt={p.alt} />
      </div>
      <div className="quickv__t">
        <div className="between row">
          <span className="row" style={{ gap: 12 }}>
            <Mark at={p.layer} reads="layer" />
            <span className="small">
              {p.layer ? `Layer ${p.layer} of 5, ${layers[p.layer - 1]!.verb}` : "All five layers"}
            </span>
          </span>
          <RoundButton icon="x" label="Close" variant="bare" data-close data-first />
        </div>
        <h2 className="d-l">{p.name}</h2>
        <p>
          <Price kobo={p.priceKobo} large />
        </p>
        <p className="e-m">{p.what}</p>
        <dl className="mini">
          {p.layer > 1 && (
            <div>
              <dt>Goes on after</dt>
              <dd>{by(p.layer - 1)}</dd>
            </div>
          )}
          {p.layer > 0 && p.layer < 5 && (
            <div>
              <dt>Goes on before</dt>
              <dd>{by(p.layer + 1)}</dd>
            </div>
          )}
          <div>
            <dt>Size</dt>
            <dd>{p.size ?? <ToConfirm what="Size" />}</dd>
          </div>
        </dl>
        <BuyRow product={p} />
        <p>
          <BrokenLink href={productHref(p)}>All the details</BrokenLink>
        </p>
      </div>
    </div>
  );
}
