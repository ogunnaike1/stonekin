"use client";

import type { ReactNode } from "react";
import { KINDS, pricesKnown, useShop } from "./use-shop";

const Tick = ({
  on,
  onChange,
  children,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
}) => (
  <label className="tick">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    <span>{children}</span>
  </label>
);

/** The same fields beside the grid and in the sheet on phones. */
export function FilterFields() {
  const { state, set } = useShop();
  return (
    <>
      {!pricesKnown && (
        <fieldset>
          <legend>Price</legend>
          <p className="small muted">Opens when the brand has confirmed its prices.</p>
        </fieldset>
      )}
      <fieldset>
        <legend>Kind</legend>
        {KINDS.map(([id, name]) => (
          <Tick
            key={id}
            on={state.kind.includes(id)}
            onChange={(on) => {
              const kind = on ? [...state.kind, id] : state.kind.filter((k) => k !== id);
              void set({ kind: kind.length ? kind : null });
            }}
          >
            {name}
          </Tick>
        ))}
      </fieldset>
      <fieldset>
        <legend>Skin type</legend>
        <p className="small muted">Shown once the brand confirms which products suit which skin.</p>
      </fieldset>
      <fieldset>
        <legend>Availability</legend>
        <Tick on={state.stock} onChange={(on) => void set({ stock: on || null })}>
          In stock now
        </Tick>
        <Tick on={state.offer} onChange={(on) => void set({ offer: on || null })}>
          On offer
        </Tick>
      </fieldset>
    </>
  );
}
