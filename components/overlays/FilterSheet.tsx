"use client";

import { FilterFields } from "@/components/shop/FilterFields";
import { useShop } from "@/components/shop/use-shop";
import { buttonClass } from "@/components/ui/Button";
import { RoundButton } from "@/components/ui/RoundButton";

export function FilterSheet() {
  const { shown, clear } = useShop();
  const n = shown.length;
  return (
    <div
      className="sheet"
      data-from="translateY(100%)"
      role="dialog"
      aria-modal="true"
      aria-label="Filter products"
    >
      <div className="between row sheet__h">
        <h2 className="d-m">Filter</h2>
        <RoundButton icon="x" label="Close filters" variant="bare" data-close data-first />
      </div>
      <div className="sheet__b filters">
        <FilterFields />
      </div>
      <div className="sheet__f">
        <button className="lnk" type="button" onClick={clear}>
          Clear all
        </button>
        <button className={buttonClass()} type="button" data-close style={{ flex: 1 }}>
          {n ? `Show ${n} ${n === 1 ? "product" : "products"}` : "Nothing to show"}
        </button>
      </div>
    </div>
  );
}
