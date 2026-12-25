"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { isCalm, PRESS, SETTLE } from "@/lib/motion";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";
import { BagDrawer } from "./BagDrawer";
import { SearchPanel } from "./SearchPanel";
import { StrataMenu } from "./StrataMenu";

const PANELS = { bag: BagDrawer, search: SearchPanel, menu: StrataMenu };
const CAN_FOCUS = "a[href],button:not([disabled]),input,select,textarea,summary";

/** One overlay at a time. Focus goes in, stays in and comes back; Escape closes; the page behind stands still. */
export function OverlayHost() {
  const { open, leaving, show, shut, gone } = useShell();
  const ref = useRef<HTMLDivElement>(null);

  // the bag of the last visit, once the page is awake
  useEffect(() => void useBag.persist.rehydrate(), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input,select,textarea,[contenteditable]");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !useShell.getState().open) {
        e.preventDefault();
        show("search");
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [show]);

  useLayoutEffect(() => {
    const host = ref.current;
    if (!open || !host) return;
    const panel = host.lastElementChild as HTMLElement;
    document.documentElement.style.overflow = "hidden";
    if (!isCalm()) {
      if (panel.matches(".beds"))
        [...panel.children].forEach((bed, i) =>
          bed.animate(
            [{ transform: `translateX(${i % 2 ? 102 : -102}%)` }, { transform: "none" }],
            { duration: 520 + i * 40, delay: i * 28, easing: SETTLE, fill: "backwards" },
          ),
        );
      else if (panel.dataset.from)
        panel.animate([{ transform: panel.dataset.from }, { transform: "none" }], {
          duration: 480,
          easing: SETTLE,
        });
    }
    const first = host.querySelector<HTMLElement>("[data-first]");
    first?.focus({ preventScroll: true });
    if (first instanceof HTMLInputElement) first.select();

    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return shut();
      if (e.key !== "Tab") return;
      const all = [...host.querySelectorAll<HTMLElement>(CAN_FOCUS)].filter((x) => x.offsetParent);
      const a = all[0];
      const z = all.at(-1);
      const now = document.activeElement;
      if (e.shiftKey && (now === a || !host.contains(now))) {
        e.preventDefault();
        z?.focus();
      } else if (!e.shiftKey && (now === z || !host.contains(now))) {
        e.preventDefault();
        a?.focus();
      }
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      useShell.getState().from?.focus({ preventScroll: true });
    };
  }, [open, shut]);

  // things close faster than they open
  useEffect(() => {
    if (!leaving) return;
    const panel = ref.current?.lastElementChild as HTMLElement | null;
    if (!panel?.dataset.from || isCalm()) return gone();
    const out = panel.animate([{ transform: "none" }, { transform: panel.dataset.from }], {
      duration: 260,
      easing: PRESS,
      fill: "forwards",
    });
    out.onfinish = gone;
    return () => {
      out.onfinish = null;
      out.cancel();
    };
  }, [leaving, gone]);

  if (!open) return null;
  const Panel = PANELS[open];
  return (
    <div
      className="overlay"
      ref={ref}
      onClick={(e) => {
        const el = e.target as HTMLElement;
        if (el.closest("[data-close]") || el.matches(".veil")) shut();
        else if (el.closest("a[href]")) {
          useShell.setState({ from: null }); // off to another page: nothing to come back to
          gone();
        }
      }}
    >
      {open !== "menu" && <div className="veil" />}
      <Panel />
    </div>
  );
}
