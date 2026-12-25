"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";

/** The code goes to the server once checkout exists. Until then the button says so. */
export function DiscountCode({ id, label }: { id: string; label?: boolean }) {
  const [said, setSaid] = useState("");
  return (
    <div className="field">
      <label htmlFor={id} className={label ? undefined : "sr"}>
        Discount code
      </label>
      <form
        className="news news--line"
        onSubmit={(e) => {
          e.preventDefault();
          const code = new FormData(e.currentTarget).get("code");
          setSaid(code ? "Discount codes open with the checkout." : "Type your code first.");
        }}
      >
        <input id={id} name="code" type="text" autoComplete="off" />
        <button className={buttonClass({ size: "s" })} type="submit">
          Apply
        </button>
      </form>
      <p className="small muted" role="status">
        {said}
      </p>
    </div>
  );
}
