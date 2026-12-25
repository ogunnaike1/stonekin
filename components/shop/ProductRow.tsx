import Link from "next/link";
import { Pic } from "@/components/ui/Pic";
import { Price } from "@/components/ui/ToSupply";
import { productHref, type Product } from "@/lib/content";

/** A product in one line, with the stone it is named for. */
export const ProductRow = ({ product: p }: { product: Product }) => (
  <Link href={productHref(p)} className="hit">
    <Pic name={p.layer ? `cap${p.layer}_chip` : "product_core"} alt="" loading="lazy" />
    <span>
      <span className="d-s">{p.name}</span>
      <br />
      <span className="small muted">{p.type}</span>
    </span>
    <Price kobo={p.priceKobo} />
  </Link>
);
