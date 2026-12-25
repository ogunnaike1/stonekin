import type { ReactNode } from "react";
import { css, cx } from "@/lib/css";
import { frame } from "./places";

type StopProps = {
  /** The class of the section, `stop--name`. */
  name: string;
  /** The id in the address, when it is not the name. */
  id?: string;
  dark?: boolean;
  /** Where the camera is: stops by name, and how far through the section each one comes. */
  road: string;
  /** The same on the upright road, where the phone has more stops. */
  roadUpright?: string;
  /** How long the section stays pinned, in svh. */
  hold?: number;
  /** The still picture behind it, from public/journey/still. */
  still: string;
  stillUpright?: string;
  alt: string;
  children: ReactNode;
};

/** One place where the camera waits. Carries its still picture, for everybody who does not get the camera. */
export function Stop(p: StopProps) {
  return (
    <section
      className={cx("stop", `stop--${p.name}`, p.dark ? "on-dark" : "on-light")}
      id={p.id ?? p.name}
      data-road={p.road}
      data-road-m={p.roadUpright}
      style={p.hold ? css({ "--hold": `${p.hold}svh` }) : undefined}
    >
      <picture className="stop__pic">
        <source
          media="(max-aspect-ratio:1/1)"
          srcSet={`/journey/still/${p.stillUpright ?? p.still}_m.webp`}
        />
        <img src={`/journey/still/${p.still}.webp`} alt={p.alt} loading="lazy" />
      </picture>
      <div className="stop__in">{p.children}</div>
    </section>
  );
}

type FramedProps = { name: string; stop: string; w: number; h: number; children: ReactNode };

/** A web picture that hangs in a frame of the room, with the light that falls on that frame laid over it. */
export function Framed({ name, stop, w, h, children }: FramedProps) {
  return (
    <div
      className="quad"
      data-quad={name}
      data-on={stop}
      style={css({ ...frame(name, stop), "--w": w, "--h": h })}
    >
      {children}
      <i className="quad__light" style={{ backgroundImage: `url(/journey/light/${name}.webp)` }} />
    </div>
  );
}
