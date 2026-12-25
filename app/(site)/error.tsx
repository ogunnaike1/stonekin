"use client";

import { useEffect } from "react";
import { BrokenLink, buttonClass } from "@/components/ui/Button";

export default function SomethingWrong({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main id="main" className="wrap section">
      <div className="stack" style={{ alignItems: "flex-start" }} role="alert">
        <h1 className="d-l">This page did not load</h1>
        <p className="e-m measure">
          Something went wrong on our side. Your bag and your choices are safe.
        </p>
        <div className="row">
          <button type="button" className={buttonClass()} onClick={reset}>
            Try again
          </button>
          <BrokenLink href="/">Back to the first page</BrokenLink>
        </div>
      </div>
    </main>
  );
}
