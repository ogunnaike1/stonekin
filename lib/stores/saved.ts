import { create } from "zustand";
import { persist } from "zustand/middleware";

type Saved = {
  /** Product ids behind the heart. */
  wishes: string[];
  /** The last products looked at, newest first. */
  seen: string[];
  toggleWish: (id: string) => void;
  see: (id: string) => void;
};

/** Kept on this device only. After sign-in it can move to the account. */
export const useSaved = create<Saved>()(
  persist(
    (set) => ({
      wishes: [],
      seen: [],
      toggleWish: (id) =>
        set(({ wishes }) => ({
          wishes: wishes.includes(id) ? wishes.filter((w) => w !== id) : [...wishes, id],
        })),
      see: (id) => set(({ seen }) => ({ seen: [id, ...seen.filter((s) => s !== id)].slice(0, 6) })),
    }),
    {
      name: "stonelabskin-saved",
      skipHydration: true,
      partialize: ({ wishes, seen }) => ({ wishes, seen }),
    },
  ),
);
