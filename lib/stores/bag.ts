import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BagLine = { variantId: string; qty: number };

type Bag = {
  lines: BagLine[];
  add: (variantId: string) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
};

/** The two products the design shows in the bag. Phase 8 connects the shop and starts empty. */
const SAMPLE: BagLine[] = [
  { variantId: "serum", qty: 1 },
  { variantId: "cream", qty: 1 },
];
const MOST = 9;

/** The one bag. Ids and quantities only: names, prices and stock are read elsewhere. */
export const useBag = create<Bag>()(
  persist(
    (set) => ({
      lines: SAMPLE,
      add: (variantId) =>
        set(({ lines }) => ({
          lines: lines.some((l) => l.variantId === variantId)
            ? lines.map((l) =>
                l.variantId === variantId ? { ...l, qty: Math.min(l.qty + 1, MOST) } : l,
              )
            : [...lines, { variantId, qty: 1 }],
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
    { name: "stonelabskin-bag", skipHydration: true, partialize: ({ lines }) => ({ lines }) },
  ),
);

export const bagCount = ({ lines }: Bag) => lines.reduce((n, l) => n + l.qty, 0);
