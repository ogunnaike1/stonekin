import { cx } from "@/lib/css";
import { naira } from "@/lib/money";

/** Something only the clinic can tell us. Shown as a gap with a dashed line, never filled in by guess. */
export function ToSupply({ what = "₦00,000" }: { what?: string }) {
  return (
    <span className="tbd" title="Placeholder: the brand supplies this">
      {what}
    </span>
  );
}

export function PriceToSupply() {
  return (
    <span className="price">
      <ToSupply />
    </span>
  );
}

/** The same gap on the inner pages, in a quiet voice: "Price to confirm". */
export function ToConfirm({ what }: { what: string }) {
  return <span className="tc">{what} to confirm</span>;
}

type PriceProps = { kobo: number | null; large?: boolean };
export const Price = ({ kobo, large }: PriceProps) => (
  <span className={cx("price", large && "price--l")}>
    {kobo === null ? <ToConfirm what="Price" /> : naira(kobo)}
  </span>
);

export const Minutes = ({ value }: { value: number | null }) =>
  value === null ? <ToConfirm what="Time" /> : <>{value} min</>;
