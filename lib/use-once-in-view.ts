"use client";

import { useEffect, type RefObject } from "react";
import { isCalm } from "./motion";

/**
 * Adds `pre` to an element that is still below the window, and takes it away once,
 * when the element comes into view. The styles do the moving.
 */
export function useOnceInView(ref: RefObject<HTMLElement | null>, rootMargin: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el || isCalm() || el.getBoundingClientRect().top <= innerHeight) return;
    el.classList.add("pre");
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.classList.remove("pre");
        watch.disconnect();
      },
      { rootMargin },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      el.classList.remove("pre");
    };
  }, [ref, rootMargin]);
}
