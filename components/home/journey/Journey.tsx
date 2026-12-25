"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { tell } from "./why";

/** Wraps every section up to Visit. Owns the canvas, the pictures and the camera; knows nothing about what the sections say. */
export function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let left = false;
    let stop = () => {};
    // fetched after the page works, so the still page never waits for it
    import("./start")
      .then(({ startJourney }) => {
        if (!left && root.current) stop = startJourney(root.current);
      })
      .catch((error: unknown) => tell("The 3D camera did not start: its code failed.", error));
    return () => {
      left = true;
      stop();
    };
  }, []);
  return (
    <div className="jour" ref={root}>
      <div className="jour__stage" aria-hidden="true" />
      {children}
    </div>
  );
}
