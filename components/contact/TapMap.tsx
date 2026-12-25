"use client";

import { useEffect, useState, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cx } from "@/lib/css";

/** Nigeria from edge to edge. The clinic's own street and a pin take its place once there is an address. */
const MAP = "https://www.openstreetmap.org/export/embed.html?bbox=2.5,4,14.8,14&layer=mapnik";
const LONGEST = 15_000;

const says = {
  resting: "The map loads on tap, from OpenStreetMap.",
  loading: "Loading the map",
  shown: "The pin comes with the clinic’s address.",
  failed: "The map did not load. Check your connection and try again.",
};

/** Nothing is asked from OpenStreetMap before somebody taps: a map costs data, and tells its maker you were here. */
export function TapMap({ children }: { children: ReactNode }) {
  const [state, setState] = useState<keyof typeof says>("resting");
  useEffect(() => {
    if (state !== "loading") return;
    const late = setTimeout(() => setState("failed"), LONGEST);
    return () => clearTimeout(late);
  }, [state]);
  const wanted = state === "loading" || state === "shown";
  return (
    <div className={cx("visit__map tapmap", state === "shown" && "is-shown")}>
      {state !== "shown" && children}
      {wanted && (
        <iframe
          title="Map of Nigeria, from OpenStreetMap"
          src={MAP}
          onLoad={() => setState("shown")}
          style={{ opacity: state === "shown" ? 1 : 0 }}
        />
      )}
      <div className="cap">
        <p role="status">{says[state]}</p>
        {!wanted && (
          <button
            className={buttonClass({ size: "s" })}
            type="button"
            onClick={() => setState("loading")}
          >
            {state === "failed" ? "Try again" : "Show the map"}
          </button>
        )}
      </div>
    </div>
  );
}
