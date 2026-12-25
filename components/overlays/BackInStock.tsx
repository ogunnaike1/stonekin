"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { productById } from "@/lib/content";
import { nigerianPhone, PHONE_HELP } from "@/lib/phone";
import { useShell } from "@/lib/stores/shell";
import { DrawerHead } from "./DrawerHead";

/** One number, one message. Numbers are kept from phase 8 on; until then the drawer says that nothing was saved. */
export function BackInStock() {
  const p = productById(useShell((s) => s.about.product) ?? "");
  const [error, setError] = useState<string>();
  const [tried, setTried] = useState(false);
  return (
    <div
      className="drawer drawer--s"
      data-from="translateX(100%)"
      role="dialog"
      aria-modal="true"
      aria-label="Tell me when it is back"
    >
      <DrawerHead title="Tell me when it’s back" close="Close" />
      <form
        className="stack"
        noValidate
        style={{ padding: 28, gap: 22 }}
        onSubmit={(e) => {
          e.preventDefault();
          const ok = nigerianPhone(String(new FormData(e.currentTarget).get("phone")));
          setError(ok ? undefined : PHONE_HELP);
          setTried(!!ok);
          if (!ok) e.currentTarget.querySelector("input")?.focus();
        }}
      >
        <p>{p?.name ?? "This"} is sold out. Leave a number and we will message you once.</p>
        <Field
          id="nt"
          name="phone"
          label="Phone, WhatsApp if you have it"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={error}
        />
        <button className={buttonClass({ wide: true })} type="submit">
          Tell me once
        </button>
        <p className="small" role="status">
          {tried && "These messages are not switched on yet. Your number was not saved."}
        </p>
        <p className="small muted">We delete the number after we have messaged you.</p>
      </form>
    </div>
  );
}
