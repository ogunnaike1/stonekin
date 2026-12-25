"use client";

import { Icon } from "@/components/ui/Icon";
import { useChosen } from "@/lib/chosen";
import { cx } from "@/lib/css";

/** A round button that puts one treatment into the booking, or takes it out again. */
export function AddTreatment({ slug, name }: { slug: string; name: string }) {
  const { chosen, toggle } = useChosen();
  const on = chosen.includes(slug);
  return (
    <button
      type="button"
      className={cx("hole addt", on && "hole--fill")}
      aria-pressed={on}
      aria-label={`${name}, in your booking`}
      onClick={() => toggle(slug)}
    >
      <Icon name={on ? "check" : "plus"} />
    </button>
  );
}
