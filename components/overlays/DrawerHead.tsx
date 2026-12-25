import type { ReactNode } from "react";
import { RoundButton } from "@/components/ui/RoundButton";

export const DrawerHead = ({
  title,
  close,
  before,
}: {
  title: string;
  close: string;
  before?: ReactNode;
}) => (
  <div
    className="between row"
    style={{ padding: "22px 28px", borderBottom: "1px solid var(--color-rule)" }}
  >
    <div className="row" style={{ gap: 16 }}>
      {before}
      <h2 className="d-m">{title}</h2>
    </div>
    <RoundButton icon="x" label={close} variant="bare" data-close data-first />
  </div>
);
