"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink, buttonClass } from "@/components/ui/Button";

/** The first column of the footer: letters on every page, but not on the first page, which has a section for them. */
export function FooterLead() {
  const path = usePathname();
  const [said, setSaid] = useState("");
  if (path === "/")
    return (
      <div className="stack">
        <p className="e-l measure-s">A skincare clinic and spa. We look first, then we choose.</p>
        <div className="row">
          <ButtonLink href="/book" variant="light">
            Book appointment
          </ButtonLink>
        </div>
      </div>
    );
  return (
    <div className="stack">
      <p className="e-l measure-s">
        Letters about skin, sent when there is something worth saying.
      </p>
      <form
        className="news"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.querySelector("input")!;
          const ok = input.value.trim() !== "" && input.validity.valid;
          setSaid(
            ok
              ? "Letters are not switched on yet. Your address was not saved."
              : "Type your whole email address, such as ada@example.com.",
          );
          if (!ok) input.focus();
        }}
      >
        <label className="sr" htmlFor="news">
          Email address
        </label>
        <input
          id="news"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          aria-describedby="news-said"
        />
        <button className={buttonClass({ variant: "light" })} type="submit">
          Subscribe
        </button>
      </form>
      <p className="small muted" id="news-said" role="status">
        {said || "One unsubscribe link in every letter. We never pass your address on."}
      </p>
    </div>
  );
}
