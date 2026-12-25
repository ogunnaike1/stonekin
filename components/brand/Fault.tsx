"use client";

import { useRef } from "react";
import { css, cx } from "@/lib/css";
import { useOnceInView } from "@/lib/use-once-in-view";

type Props = { name: string; right: string; at: string; rise?: boolean };

/** The rule breaks, drops a step and carries on. It slips once, as it comes into view. */
export function Fault({ name, right, at, rise }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useOnceInView(ref, "0px 0px -18% 0px");
  return (
    <div ref={ref} className={cx("fault", rise && "fault--rise")} style={css({ "--at": at })}>
      <div className="fault__name">{name}</div>
      <div>
        <span>{right}</span>
      </div>
    </div>
  );
}
