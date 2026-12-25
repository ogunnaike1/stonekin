import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BagLine = { variantId: string; qty: number };

type Bag = {
  lines: BagLine[];
  add: (variantId: string, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
};

export const MOST = 9;

/** The one bag. Ids and quantities only: names, prices and stock are read elsewhere. */
export const useBag = create<Bag>()(
  persist(
    (set) => ({
      lines: [],
      add: (variantId, qty = 1) =>
        set(({ lines }) => ({
          lines: lines.some((l) => l.variantId === variantId)
            ? lines.map((l) =>
                l.variantId === variantId ? { ...l, qty: Math.min(l.qty + qty, MOST) } : l,
              )
            : [...lines, { variantId, qty: Math.min(qty, MOST) }],
        })),
      setQty: (variantId, qty) =>
        set(({ lines }) => ({
          lines: lines.map((l) =>
            l.variantId === variantId ? { ...l, qty: Math.max(1, Math.min(MOST, qty)) } : l,
          ),
        })),
      remove: (variantId) =>
        set(({ lines }) => ({ lines: lines.filter((l) => l.variantId !== variantId) })),
    }),
    // read after hydration, so the server and the browser first draw the same count
    // version 1: the shop is real, so the design's two sample products are gone
    {
      name: "stonelabskin-bag",
      version: 1,
      migrate: () => ({ lines: [] }),
      skipHydration: true,
      partialize: ({ lines }) => ({ lines }),
    },
  ),
);

export const bagCount = ({ lines }: Bag) => lines.reduce((n, l) => n + l.qty, 0);
