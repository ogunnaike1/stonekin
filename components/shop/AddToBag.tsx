"use client";

import { RoundButton } from "@/components/ui/RoundButton";
import { useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";

export function AddToBag({ id, name }: { id: string; name: string }) {
  const add = useBag((s) => s.add);
  const show = useShell((s) => s.show);
  return (
    <RoundButton
      icon="plus"
      variant="fill"
      label={`Add to bag, ${name}`}
      data-add={id}
      onClick={(e) => {
        add(id);
        show("bag", e.currentTarget);
      }}
    />
  );
}
