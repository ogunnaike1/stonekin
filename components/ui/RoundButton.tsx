import type { ComponentProps } from "react";
import { cx } from "@/lib/css";
import { Icon, type IconName } from "./Icon";

type Props = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  icon: IconName;
  label: string;
  variant?: "line" | "fill" | "bare";
};

export function RoundButton({ icon, label, variant = "line", className, ...rest }: Props) {
  return (
    <button
      type="button"
      className={cx("hole", variant !== "line" && `hole--${variant}`, className)}
      aria-label={label}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
