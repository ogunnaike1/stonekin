import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fault } from "@/components/brand/Fault";
import { Mark } from "@/components/brand/Mark";
import { BuyButton } from "@/components/shop/BuyButton";
import { BuyRow } from "@/components/shop/BuyRow";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductPictures } from "@/components/shop/ProductPictures";
import { ProductRow } from "@/components/shop/ProductRow";
import { SeenRecently } from "@/components/shop/SeenRecently";
import { WishButton } from "@/components/shop/WishButton";
import { WriteReview } from "@/components/shop/WriteReview";
import { Accordion } from "@/components/ui/Accordion";
import { BrokenLink } from "@/components/ui/Button";
import { BuyBar } from "@/components/ui/BuyBar";
import { Icon } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { Price, ToConfirm } from "@/components/ui/ToSupply";
import { Unanswered } from "@/components/ui/Unanswered";
import { layers, productById, productHref, products, shelf, type Product } from "@/lib/content";
import { cx } from "@/lib/css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => shelf.map(({ id }) => ({ slug: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = productById((await params).slug);
  return p ? { title: `${p.name}, STONELABSKIN`, description: `${p.type}. ${p.what}` } : {};
}

const where = (before?: Product, after?: Product) =>
  before && after
    ? `After ${before.name.toLowerCase()}, before ${after.name.toLowerCase()}`
    : after
      ? `First of all, before ${after.name.toLowerCase()}`
      : before
        ? `After ${before.name.toLowerCase()}, last of all`
        : "Cleanse, prepare, treat, seal, protect";

export default async function OneProduct({ params }: Props) {
  const p = productById((await params).slug);
  if (!p) notFound();
  const before = products.find((x) => x.layer === p.layer - 1);
  const after = p.layer ? products.find((x) => x.layer === p.layer + 1) : undefined;
  const verb = p.layer ? layers[p.layer - 1]!.verb : "Sets";
  return (
    <>
      <main id="main" className="pdp">
        <div className="wrap">
          <nav className="crumbs small" aria-label="Breadcrumb">
            <Link href="/shop">Shop</Link>
            <span>/</span>
            <Link href={p.layer ? `/shop?layer=${p.layer}` : "/shop?kind=set"}>{verb}</Link>
            <span>/</span>
            <span aria-current="page">{p.name}</span>
          </nav>
          <div className="pdp__in">
            <ProductPictures product={p} />
            <div className="pdp__t">
              <div className="row between">
                <div className="row" style={{ gap: 16 }}>
                  <Mark at={p.layer} reads="layer" large />
                  <p className="small">
                    {p.layer ? `Layer ${p.layer} of 5` : "All five layers"}
                    <br />
                    <span className="muted">{where(before, after)}</span>
                  </p>
                </div>
                <WishButton product={p} />
              </div>
              <h1 className="d-l">{p.name}</h1>
              <p className="e-m">
                {p.type}. {p.what}
              </p>
              <p>
                <Price kobo={p.priceKobo} large />
              </p>
              <dl className="mini">
                <div>
                  <dt>Size</dt>
                  <dd>{p.size ?? <ToConfirm what="Size" />}</dd>
                </div>
              </dl>
              <BuyRow product={p} main />
              <ul className="assure small">
                <li>
                  <Icon name="pin" />
                  Collect at your next appointment, or at the desk.
                </li>
                <li>
                  <Icon name="truck" />
                  Delivery across Nigeria. Your state sets the price and the days.
                </li>
                <li>
                  <Icon name="card" />
                  Card, bank transfer or USSD through Paystack.
                </li>
                <li>
                  <Icon name="check" />
                  {p.nafdac ? (
                    <>NAFDAC number {p.nafdac}</>
                  ) : (
                    <ToConfirm what={p.kind === "set" ? "NAFDAC numbers" : "NAFDAC number"} />
                  )}
                </li>
              </ul>
              <Accordion
                open={2}
                items={[
                  {
                    q: "Benefits",
                    a: (
                      <p className="tc">Listed once the brand has sent each one with its source.</p>
                    ),
                  },
                  {
                    q: "Ingredients",
                    a: <p className="tc">The full list, in the order on the pack, is to come.</p>,
                  },
                  {
                    q: "How to use it",
                    a: (
                      <ol className="use">
                        {p.use.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    ),
                  },
                  {
                    q: "Skin types",
                    a: (
                      <p className="tc">
                        Listed only when the brand has tested and confirmed them.
                      </p>
                    ),
                  },
                  {
                    q: "Questions",
                    a: (
                      <>
                        <p>
                          <strong>Can I use it with a treatment?</strong>
                        </p>
                        <Unanswered />
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>

        <section className="section g-mist nbr">
          <div className="wrap">
            <Fault
              name={p.layer ? "Where it sits" : "In the box"}
              right={<BrokenLink href="/shop#order">Build the set</BrokenLink>}
              at="30%"
            />
            {p.layer ? (
              <div className={cx("nbr__in", !before && "nbr__in--first")}>
                <h2 className="d-l">
                  Under it,
                  <br />
                  over it
                </h2>
                {before && <Neighbour product={before} says="Goes on before" />}
                <Neighbour product={p} says="You are here" here />
                {after && <Neighbour product={after} says="Goes on after" />}
              </div>
            ) : (
              <>
                <h2 className="d-l" style={{ margin: "20px 0 32px" }}>
                  One of each
                </h2>
                <div className="recent">
                  {products.map((x) => (
                    <ProductRow key={x.id} product={x} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <Fault name="Reviews" right="From verified orders" at="58%" rise />
            <div className="grid" style={{ marginTop: 16 }}>
              <div style={{ gridColumn: "1/6" }}>
                <h2 className="d-l">No reviews yet</h2>
              </div>
              <div style={{ gridColumn: "7/12" }} className="stack">
                <p className="e-m">
                  Be the first to write one. We ask fourteen days after delivery, so you have had
                  time to use it.
                </p>
                <WriteReview />
              </div>
            </div>
          </div>
        </section>

        <section className="section g-pearl" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Fault
              name="You may also need"
              right={<BrokenLink href="/shop">All products</BrokenLink>}
              at="44%"
            />
            <div className="p4">
              {products
                .filter((x) => x.id !== p.id)
                .slice(0, 4)
                .map((x) => (
                  <ProductCard key={x.id} product={x} as="h2" />
                ))}
            </div>
            <SeenRecently id={p.id} />
          </div>
        </section>
      </main>
      <BuyBar>
        <Pic name={p.img} alt="" />
        <div>
          <strong>{p.name}</strong>
          <br />
          <Price kobo={p.priceKobo} />
        </div>
        <BuyButton product={p} />
      </BuyBar>
    </>
  );
}

function Neighbour({ product: p, says, here }: { product: Product; says: string; here?: boolean }) {
  const inside = (
    <>
      <span className="small">{says}</span>
      <Pic name={here ? `cap${p.layer}_band` : p.img} alt={here ? "" : p.alt} loading="lazy" />
      <span className="row" style={{ gap: 12, marginTop: 14 }}>
        <Mark at={p.layer} reads="layer" />
        <span className="d-s">{p.name}</span>
      </span>
    </>
  );
  return here ? <div className="mid">{inside}</div> : <Link href={productHref(p)}>{inside}</Link>;
}
