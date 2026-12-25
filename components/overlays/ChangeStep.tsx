"use client";

import { Mark } from "@/components/brand/Mark";
import { buttonClass } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { Price } from "@/components/ui/ToSupply";
import { layers, products } from "@/lib/content";
import { useRoutine } from "@/lib/stores/routine";
import { useShell } from "@/lib/stores/shell";
import { DrawerHead } from "./DrawerHead";

/** One step of the routine: use this product, or leave the step out. */
export function ChangeStep() {
  const n = useShell((s) => s.about.layer) ?? 1;
  const show = useShell((s) => s.show);
  const setStep = useRoutine((s) => s.setStep);
  const layer = layers[n - 1]!;
  const p = products.find((x) => x.layer === n)!;
  return (
    <div
      className="drawer"
      data-from="translateX(100%)"
      role="dialog"
      aria-modal="true"
      aria-label={`Choose for layer ${n}, ${layer.verb.toLowerCase()}`}
    >
      <DrawerHead
        title={`Layer ${n}, ${layer.verb}`}
        close="Close"
        before={<Mark at={layer.n} reads="layer" large />}
      />
      <div style={{ flex: 1, overflow: "auto", padding: "22px 28px" }}>
        <p className="muted" style={{ marginBottom: 18 }}>
          The rest of your routine stays as it is.
        </p>
        <label className="choice choice--pic on">
          <input type="radio" name="chg" defaultChecked />
          <Pic name={p.img} alt="" />
          <strong className="d-s">{p.name}</strong>
          <Price kobo={p.priceKobo} />
          <span className="d">{p.type}</span>
        </label>
        <p className="small muted" style={{ marginTop: 18 }}>
          The shelf holds one product for this step. When there are more, you choose between them
          here.
        </p>
      </div>
      <div
        style={{
          padding: "20px 28px 28px",
          borderTop: "1px solid var(--color-rule-2)",
          display: "grid",
          gap: 16,
        }}
      >
        {p.soldOut ? (
          <button
            className={buttonClass({ wide: true })}
            type="button"
            onClick={(e) => show("notify", e.currentTarget, { product: p.id })}
          >
            Tell me when it’s back
          </button>
        ) : (
          <button
            className={buttonClass({ wide: true })}
            type="button"
            data-close
            onClick={() => setStep(n, true)}
          >
            Use this one
          </button>
        )}
        <button
          type="button"
          className="small under"
          data-close
          style={{ justifySelf: "center" }}
          onClick={() => setStep(n, false)}
        >
          Leave this layer out
        </button>
      </div>
    </div>
  );
}
