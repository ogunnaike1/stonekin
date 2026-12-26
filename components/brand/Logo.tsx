import { LOGO } from "./logo-paths";

type Props = {
  /** The short form, S and N, is for places under 28 px high. */
  form?: keyof typeof LOGO;
  /** The name in words, unless something around the logo already says it. */
  label?: string;
};

/** The name, drawn. It takes the colour of the text around it. */
export function Logo({ form = "full", label }: Props) {
  const { width, height, d } = LOGO[form];
  return (
    <svg
      className="logo"
      viewBox={`0 0 ${width} ${height}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <path fill="currentColor" d={d} />
    </svg>
  );
}
