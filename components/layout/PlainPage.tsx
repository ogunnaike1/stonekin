import type { ReactNode } from "react";
import { BrokenLink, ButtonLink } from "@/components/ui/Button";

/** The plain page behind a link whose own page does not exist yet. */
export function PlainPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="main" className="wrap section">
      <div className="stack" style={{ alignItems: "flex-start" }}>
        <h1 className="d-l">{title}</h1>
        <div className="e-m measure">{children}</div>
        <div className="row">
          <ButtonLink href="/">Back to the first page</ButtonLink>
          <BrokenLink href="/#treatments">See treatments</BrokenLink>
        </div>
      </div>
    </main>
  );
}
