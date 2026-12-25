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
