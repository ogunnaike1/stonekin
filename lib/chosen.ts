"use client";

import { parseAsNativeArrayOf, parseAsString, useQueryState } from "nuqs";
import { bookable } from "@/lib/content/treatments";

/** The treatments chosen for one booking, kept in the address as ?t=, once for each. */
export function useChosen() {
  const [raw, set] = useQueryState("t", parseAsNativeArrayOf(parseAsString));
  // a slug that does not exist, or that needs a skin check first, is not taken from an address either
  const chosen = [...new Set(raw)].filter((slug) => bookable.has(slug));
  const toggle = (slug: string) => {
    const next = chosen.includes(slug) ? chosen.filter((c) => c !== slug) : [...chosen, slug];
    void set(next.length ? next : null);
  };
  return { chosen, toggle };
}
