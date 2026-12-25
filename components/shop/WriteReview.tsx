"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";

/** Only somebody who bought it can write one. There are no orders yet, and the button says so. */
export function WriteReview() {
  const [said, setSaid] = useState(false);
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div>
        <button
          className={buttonClass({ variant: "line" })}
          type="button"
          onClick={() => setSaid(true)}
        >
          Write a review
        </button>
      </div>
      <p className="small muted" role="status">
        {said &&
          "Reviews open with the first orders. The link comes with your order, so every review is from somebody who bought it."}
      </p>
    </div>
  );
}
