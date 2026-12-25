"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import { useChosen } from "@/lib/chosen";
import { bookable, bookingHref } from "@/lib/content";
import { isCalm, SETTLE } from "@/lib/motion";

/** How many treatments are in the booking, and the way on. On phones it takes the dock's place. */
export function Tray() {
  const { chosen } = useChosen();
  const ref = useRef<HTMLDivElement>(null);
  const some = chosen.length > 0;
  useLayoutEffect(() => {
    document.body.classList.toggle("tray-on", some);
    if (some && !isCalm())
      ref.current?.animate([{ transform: "translateY(140%)" }, { transform: "none" }], {
        duration: 420,
        easing: SETTLE,
      });
  }, [some]);
  useEffect(() => () => document.body.classList.remove("tray-on"), []);

  const names = chosen.map((slug) => bookable.get(slug)!);
  return (
    <div role="status">
      <div className="tray plate" ref={ref} hidden={!some}>
        <p>
          <strong>
            {names.length} {names.length === 1 ? "treatment" : "treatments"}
          </strong>
          <br />
          <span className="small" data-traylist>
            {names.slice(-2).join(" and ")}
            {names.length > 2 && `, and ${names.length - 2} more`}
          </span>
        </p>
        <Link className={buttonClass()} href={bookingHref(chosen)}>
          See free times
        </Link>
      </div>
    </div>
  );
}
