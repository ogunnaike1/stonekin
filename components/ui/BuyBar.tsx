"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Phones: once the main button has gone up past the top, this bar slides in and the dock steps aside.
 * The page marks its main button with data-mainbuy.
 */
export function BuyBar({ children }: { children: ReactNode }) {
  useEffect(() => {
    const main = document.querySelector("[data-mainbuy]");
    if (!main) return;
    // the huge bottom margin counts everything below as visible, so a jump past the button is noticed too
    const watch = new IntersectionObserver(
      ([e]) => document.body.classList.toggle("buy-on", !e?.isIntersecting),
      { rootMargin: "0px 0px 1000000px 0px" },
    );
    watch.observe(main);
    return () => {
      watch.disconnect();
      document.body.classList.remove("buy-on");
    };
  }, []);
  return <div className="buybar plate">{children}</div>;
}
