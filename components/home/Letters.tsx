"use client";

import { useState } from "react";
import { Fault } from "@/components/brand/Fault";
import { buttonClass } from "@/components/ui/Button";

/** The five lines again; the thick one is the field. Letters are sent from phase 5 on, so the button says so until then. */
export function Letters() {
  const [tried, setTried] = useState(false);
  return (
    <section className="section g-eucalyptus letters" id="letters">
      <div className="wrap">
        <Fault name="Newsletter" right="Sent when there is something worth saying" at="30%" rise />
        <h2 className="d-l">
          Letters
          <br />
          about skin
        </h2>
        <form
          className="letters__f"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
          }}
        >
          <i />
          <i />
          <div className="letters__bar">
            <label className="sr" htmlFor="lt">
              Email address
            </label>
            <input
              id="lt"
              type="email"
              placeholder="Your email address"
              autoComplete="email"
              required
            />
            <button className={buttonClass({ variant: "light" })} type="submit">
              {tried ? "Not switched on yet" : "Subscribe"}
            </button>
          </div>
          <i />
          <i />
        </form>
        <p className="small">
          One unsubscribe link in every letter. We never pass your address on.
        </p>
      </div>
    </section>
  );
}
