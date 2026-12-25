"use client";

import { useEffect } from "react";
import { productById } from "@/lib/content";
import { useSaved } from "@/lib/stores/saved";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductRow } from "./ProductRow";

/** Remembers this product, and shows the ones looked at before it. Kept on this device. */
export function SeenRecently({ id }: { id: string }) {
  const ready = useHydrated(useSaved);
  const { seen, see } = useSaved();
  useEffect(() => {
    if (ready) see(id);
  }, [ready, id, see]);
  const before = seen
    .filter((s) => s !== id)
    .flatMap((s) => productById(s) ?? [])
    .slice(0, 3);
  if (!ready || !before.length) return null;
  return (
    <>
      <h2 className="d-m" style={{ margin: "72px 0 20px" }}>
        Seen recently
      </h2>
      <div className="recent">
        {before.map((p) => (
          <ProductRow key={p.id} product={p} />
        ))}
      </div>
    </>
  );
}
