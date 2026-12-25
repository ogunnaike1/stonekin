"use client";

import { MOST } from "@/lib/stores/bag";

type Props = { value: number; onChange: (value: number) => void; name: string };

export function Quantity({ value, onChange, name }: Props) {
  return (
    <div className="qty" role="group" aria-label={`Quantity, ${name}`}>
      <button
        type="button"
        aria-label={`One less, ${name}`}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        −
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`One more, ${name}`}
        onClick={() => onChange(Math.min(MOST, value + 1))}
      >
        +
      </button>
    </div>
  );
}
