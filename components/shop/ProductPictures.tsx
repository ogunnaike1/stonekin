"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import type { Product } from "@/lib/content";
import { cx } from "@/lib/css";
import { isCalm, SETTLE } from "@/lib/motion";

type View = { lift: (up: boolean) => void; close: () => void };
type Turn = { open: (host: HTMLElement, options: object) => Promise<View> };

const label = { off: "Turn it around", loading: "Loading 3D", failed: "3D will not load here" };

/** The pictures of a product. One of them can be turned round: the 3D code is fetched on the first press only. */
export function ProductPictures({ product: p }: { product: Product }) {
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<"off" | "loading" | "on" | "failed">("off");
  const [lifted, setLifted] = useState(false);
  const box = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const view = useRef<View>(undefined);
  const gone = useRef(false);
  const picture = p.pictures[at]!;

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      view.current?.close();
      view.current = undefined;
    };
  }, []);

  const pick = (i: number) => {
    if (i === at) return;
    setAt(i);
    if (isCalm()) return;
    requestAnimationFrame(() =>
      box.current
        ?.querySelector(":scope > img")
        ?.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], {
          duration: 520,
          easing: SETTLE,
        }),
    );
  };

  const start = async () => {
    if (turn === "loading" || turn === "on") return;
    setTurn("loading");
    try {
      const url = "/turn/turn.js";
      const { open } = (await import(/* turbopackIgnore: true */ url)) as Turn;
      const opened = await open(host.current!, {
        calm: isCalm(),
        model: `/models/${p.id}.glb`,
        plate: `/img/plate_${p.id}.webp`,
      });
      if (gone.current) return opened.close();
      view.current = opened;
      setTurn("on");
      host.current!.querySelector("canvas")?.focus({ preventScroll: true });
      if (!isCalm()) host.current!.animate([{ opacity: 0 }, { opacity: 1 }], 320);
    } catch (why) {
      if (gone.current) return;
      host.current!.replaceChildren();
      setTurn("failed");
      console.warn("[3D view] It did not start:", why);
    }
  };
  const back = () => {
    view.current?.close();
    view.current = undefined;
    setLifted(false);
    setTurn("off");
    requestAnimationFrame(() => opener.current?.focus());
  };

  return (
    <div className="gal">
      <ul className="gal__th">
        {p.pictures.map(({ img, alt }, i) => (
          <li key={img}>
            <button
              type="button"
              className={cx(i === at && "on")}
              aria-current={i === at}
              aria-label={`Picture ${i + 1}: ${alt}`}
              onClick={() => {
                if (turn === "on") back();
                pick(i);
              }}
            >
              <Pic name={img} alt="" />
            </button>
          </li>
        ))}
      </ul>
      <figure className={cx("gal__main", turn === "on" && "is-3d")} ref={box}>
        <Pic name={picture.img} alt={picture.alt} fetchPriority="high" />
        {p.model && (
          <button
            ref={opener}
            className={cx(buttonClass({ size: "s" }), "gal__turn")}
            type="button"
            aria-busy={turn === "loading"}
            onClick={() => void start()}
          >
            <Icon name="turn" />
            {label[turn === "on" ? "off" : turn]}
          </button>
        )}
        <span className="sr" role="status">
          {(turn === "loading" || turn === "failed") && label[turn]}
        </span>
        <span className="gal__n small">
          {at + 1} of {p.pictures.length}
        </span>
        <div className="turn" ref={host} hidden={turn === "off" || turn === "failed"} />
        {turn === "on" && (
          <div className="turn__ui">
            <button
              className={buttonClass({ size: "s" })}
              type="button"
              aria-pressed={lifted}
              onClick={() => {
                view.current?.lift(!lifted);
                setLifted(!lifted);
              }}
            >
              Lift the cap
            </button>
            <button
              className={buttonClass({ size: "s", variant: "line" })}
              type="button"
              onClick={back}
            >
              Back to pictures
            </button>
          </div>
        )}
      </figure>
    </div>
  );
}
