"use client";

import { buttonClass } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { Price } from "@/components/ui/ToSupply";
import { layers, products } from "@/lib/content";
import { cx, css } from "@/lib/css";
import { useBag } from "@/lib/stores/bag";
import { useRoutine } from "@/lib/stores/routine";
import { useShell } from "@/lib/stores/shell";

/** Keep a step or leave it out: each one you keep adds its stone to the stack. */
export function SetBuilder() {
  const { steps, setStep } = useRoutine();
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  const kept = products.filter((p) => steps.includes(p.layer));
  const out = products.filter((p) => !steps.includes(p.layer));
  const total = kept.every((p) => p.priceKobo !== null)
    ? kept.reduce((sum, p) => sum + p.priceKobo!, 0)
    : null;
  return (
    <div className="grid order__in">
      <div className="order__left">
        <h2 className="d-l">
          Build your
          <br />
          own five
        </h2>
        <p className="e-m measure-s" style={{ marginTop: 20 }}>
          Keep a step, swap it or leave it out. The stones stack as you go.
        </p>
        <div className="core" aria-hidden="true">
          {layers.map(({ n }) => (
            <Pic
              key={n}
              name={`cap_${n}`}
              alt=""
              className={cx(!steps.includes(n) && "off")}
              style={css({ "--n": n })}
            />
          ))}
        </div>
      </div>
      <ol className="order__rows">
        {layers.toReversed().map((l) => {
          const p = products.find((x) => x.layer === l.n)!;
          const on = steps.includes(l.n);
          return (
            <li className={cx("lay", !on && "is-off")} key={l.n}>
              <span className="num">{l.n}</span>
              <div className="lay__t">
                <h3 className="d-m">{l.verb}</h3>
                <p className="small">{l.what}</p>
              </div>
              <div className="lay__p">
                <Pic name={`cap${l.n}_chip`} alt="" loading="lazy" />
                <div>
                  <strong>{p.name}</strong>
                  <button
                    type="button"
                    className="small under"
                    aria-label={`Change ${p.name}`}
                    onClick={(e) => show("change", e.currentTarget, { layer: l.n })}
                  >
                    Change
                  </button>
                </div>
              </div>
              <Price kobo={p.priceKobo} />
              {p.soldOut ? (
                <RoundButton
                  icon="mail"
                  label={`${p.name} is sold out. Tell me when it is back`}
                  onClick={(e) => show("notify", e.currentTarget, { product: p.id })}
                />
              ) : (
                <RoundButton
                  icon={on ? "check" : "plus"}
                  variant={on ? "fill" : "line"}
                  aria-pressed={on}
                  label={`${p.name}, in your set`}
                  onClick={() => setStep(l.n, !on)}
                />
              )}
            </li>
          );
        })}
      </ol>
      <div className="order__sum">
        <p role="status">
          <strong>{kept.length} of 5 layers</strong>
          <br />
          <span className="small muted">
            {out.length === 0
              ? "That is a full core"
              : out.length === 1
                ? `${out[0]!.name} is still missing`
                : `${out.length} layers left out`}
          </span>
        </p>
        <p>
          <Price kobo={total} large />
        </p>
        <button
          className={buttonClass()}
          type="button"
          disabled={!kept.length}
          onClick={(e) => {
            kept.forEach((p) => add(p.id));
            show("bag", e.currentTarget);
          }}
        >
          {kept.length ? `Add ${kept.length} to bag` : "Choose a layer"}
        </button>
      </div>
    </div>
  );
}
