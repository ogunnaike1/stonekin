import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";

type Props = {
  img: string;
  alt: string;
  title: string;
  line: string;
  button: string;
  href: string;
  style?: CSSProperties;
};

/** The last block of a page: one picture, one pane of glass, one button. */
export const Closing = ({ img, alt, title, line, button, href, style }: Props) => (
  <section className="cta" style={style}>
    <Pic name={img} alt={alt} className="cta__img" loading="lazy" />
    <div className="wrap">
      <div className="plate quick">
        <h2 className="d-m">{title}</h2>
        <p>{line}</p>
        <ButtonLink href={href}>{button}</ButtonLink>
      </div>
    </div>
  </section>
);
