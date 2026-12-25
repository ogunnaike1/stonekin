import type { ReactNode } from "react";
import { Icon } from "./Icon";

/** Questions and their answers. Plain details, so it works before any script does. */
export function Accordion({
  items,
  open = 0,
}: {
  items: { q: string; a: ReactNode }[];
  open?: number;
}) {
  return (
    <div className="acc">
      {items.map(({ q, a }, i) => (
        <details key={q} open={i === open}>
          <summary>
            {q}
            <Icon name="plus" />
          </summary>
          <div className="in">{a}</div>
        </details>
      ))}
    </div>
  );
}
