"use client";

import { useEffect } from "react";
import { useShell } from "@/lib/stores/shell";

/** Put it on a page whose first picture is dark: the header turns light over it. */
export function DarkHeader() {
  const setDark = useShell((s) => s.setDark);
  useEffect(() => {
    setDark(true);
    return () => setDark(false);
  }, [setDark]);
  return null;
}
