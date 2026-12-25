"use client";

import {
  parseAsBoolean,
  parseAsInteger,
  parseAsNativeArrayOf,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { shelf, type Product } from "@/lib/content";
import { finds } from "@/lib/find";

export const KINDS = [
  ["single", "Single products"],
  ["set", "Sets"],
  ["body", "Body"],
  ["tools", "Tools"],
] as const;
const kinds = KINDS.map(([id]) => id);

/** Every product has a price: only then can they be sorted or filtered by it. */
export const pricesKnown = shelf.every((p) => p.priceKobo !== null);

export const SORTS = [
  ["layer", "Layer order"],
  ["new", "Newest"],
  ...(pricesKnown
    ? ([
        ["low", "Price, low to high"],
        ["high", "Price, high to low"],
      ] as const)
    : []),
  ["name", "Name, A to Z"],
] as const;

const STATE = {
  layer: parseAsInteger.withDefault(0),
  kind: parseAsNativeArrayOf(parseAsStringLiteral(kinds)),
  stock: parseAsBoolean.withDefault(false),
  offer: parseAsBoolean.withDefault(false),
  find: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(["layer", "new", "low", "high", "name"]).withDefault("layer"),
};

const ORDER: Record<string, (a: Product, b: Product) => number> = {
  layer: () => 0,
  new: (a, b) => Number(!!b.isNew) - Number(!!a.isNew),
  low: (a, b) => (a.priceKobo ?? 0) - (b.priceKobo ?? 0),
  high: (a, b) => (b.priceKobo ?? 0) - (a.priceKobo ?? 0),
  name: (a, b) => a.name.localeCompare(b.name),
};

/** What the shop shows. All of it lives in the address: /shop?layer=3&kind=set&sort=new. */
export function useShop() {
  const [state, set] = useQueryStates(STATE);
  const { layer, kind, stock, offer, find, sort } = state;
  const shown = shelf
    .filter(
      (p) =>
        (!layer || p.layer === layer) &&
        (!kind.length || kind.includes(p.kind)) &&
        (!stock || !p.soldOut) &&
        !offer && // nothing is on offer until the clinic says so
        (!find.trim() || finds(find, p.name, p.type, p.what, p.find)),
    )
    .toSorted(ORDER[sort]);
  const ticked = kind.length + Number(stock) + Number(offer);
  const clear = () =>
    void set({ layer: null, kind: null, stock: null, offer: null, find: null, sort: null });
  return { state, set, shown, ticked, clear, filtered: !!(ticked || layer || find.trim()) };
}
