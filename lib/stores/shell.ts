import { create } from "zustand";

export type OverlayName = "bag" | "search" | "menu";

type Shell = {
  /** The picture under the header is dark, so the header turns light. */
  dark: boolean;
  setDark: (dark: boolean) => void;
  /** One overlay at a time. */
  open: OverlayName | null;
  /** It is on its way out. */
  leaving: boolean;
  /** What had the focus before, and gets it back. */
  from: HTMLElement | null;
  show: (name: OverlayName, from?: HTMLElement | null) => void;
  shut: () => void;
  gone: () => void;
};

export const useShell = create<Shell>()((set) => ({
  dark: false,
  setDark: (dark) => set({ dark }),
  open: null,
  leaving: false,
  from: null,
  show: (open, from) =>
    set((s) => ({
      open,
      leaving: false,
      from: from ?? (s.open ? s.from : (document.activeElement as HTMLElement | null)),
    })),
  shut: () => set((s) => (s.open ? { leaving: true } : s)),
  gone: () => set({ open: null, leaving: false }),
}));
