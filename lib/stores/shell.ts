import { create } from "zustand";
import type { Picture } from "@/lib/content/gallery";

export type OverlayName =
  "bag" | "search" | "menu" | "look" | "quick" | "notify" | "filter" | "change";

/** What the overlay is about: the pictures on show, a product, or a step of the routine. */
export type About = { pictures?: Picture[]; at?: number; product?: string; layer?: number };

type Shell = {
  /** The picture under the header is dark, so the header turns light. */
  dark: boolean;
  setDark: (dark: boolean) => void;
  /** One overlay at a time. */
  open: OverlayName | null;
  about: About;
  /** It is on its way out. */
  leaving: boolean;
  /** What had the focus before, and gets it back. */
  from: HTMLElement | null;
  show: (name: OverlayName, from?: HTMLElement | null, about?: About) => void;
  shut: () => void;
  gone: () => void;
};

export const useShell = create<Shell>()((set) => ({
  dark: false,
  setDark: (dark) => set({ dark }),
  open: null,
  about: {},
  leaving: false,
  from: null,
  show: (open, from, about = {}) =>
    set((s) => ({
      open,
      about,
      leaving: false,
      from: from ?? (s.open ? s.from : (document.activeElement as HTMLElement | null)),
    })),
  shut: () => set((s) => (s.open ? { leaving: true } : s)),
  gone: () => set({ open: null, leaving: false }),
}));
