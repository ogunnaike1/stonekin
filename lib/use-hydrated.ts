"use client";

import { useSyncExternalStore } from "react";

type Persisted = {
  persist: { hasHydrated: () => boolean; onFinishHydration: (tell: () => void) => () => void };
};

/** False until what this device kept has been read, so a page never says "empty" too early. */
export const useHydrated = ({ persist }: Persisted) =>
  useSyncExternalStore(
    (tell) => persist.onFinishHydration(tell),
    () => persist.hasHydrated(),
    () => false,
  );
