import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/css";
import { Icon } from "./Icon";

type Shared = { id: string; label: string; hint?: ReactNode; error?: string; full?: boolean };
type Props = Shared &
  (
    | ({ as?: "input" } & ComponentProps<"input">)
    | ({ as: "select" } & ComponentProps<"select">)
    | ({ as: "textarea" } & ComponentProps<"textarea">)
  );

/** Label above, hint below, and an error that says how to put it right. */
export function Field({ id, label, hint, error, full, as, ...rest }: Props) {
  const described = cx(error && `${id}-e`, !!hint && `${id}-h`) || undefined;
  const props = { id, "aria-invalid": error ? true : undefined, "aria-describedby": described };
  return (
    <div className={cx("field", full && "full", error && "bad")}>
      <label htmlFor={id}>{label}</label>
      {as === "select" ? (
        <select {...props} {...(rest as ComponentProps<"select">)} />
      ) : as === "textarea" ? (
        <textarea {...props} {...(rest as ComponentProps<"textarea">)} />
      ) : (
        <input {...props} {...(rest as ComponentProps<"input">)} />
      )}
      {error && (
        <p className="err" id={`${id}-e`} role="alert">
          <Icon name="x" />
          {error}
        </p>
      )}
      {hint && (
        <p className="hint" id={`${id}-h`}>
          {hint}
        </p>
      )}
    </div>
  );
}
