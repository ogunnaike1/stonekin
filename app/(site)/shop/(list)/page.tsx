import type { Metadata } from "next";
import { Fault } from "@/components/brand/Fault";
import { SetBuilder } from "@/components/shop/SetBuilder";
import { Shelf } from "@/components/shop/Shelf";
import { BrokenLink } from "@/components/ui/Button";
import { layers } from "@/lib/content";
import { css } from "@/lib/css";

export const metadata: Metadata = {
  title: "Shop, STONELABSKIN",
  description: "A short shelf for the days between visits: five products, in the order they go on.",
};

export default async function Shop({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams; // the filters are in the address, so the page is drawn for each one
  return (
    <main id="main" className="shop">
      <div className="wrap">
        <div className="shop__top">
          <h1 className="d-xl">Take it home</h1>
          <p className="e-l">
            A short shelf for the days between visits. Collect at your appointment, or we send it.
          </p>
        </div>
        <Shelf />
      </div>
      <section className="section g-mist order" id="order">
        <div className="wrap">
          <Fault
            name="The full set"
            right={
              <>
                <span>Morning, five steps</span>
                <BrokenLink href="#layering">How to layer</BrokenLink>
              </>
            }
          />
          <SetBuilder />
        </div>
      </section>
      <section className="section" id="layering">
        <div className="wrap">
          <Fault
            name="How to layer"
            right={<BrokenLink href="/contact">Ask us</BrokenLink>}
            at="34%"
          />
          <div className="howto">
            <h2 className="d-l">
              Five layers,
              <br />
              skin up
            </h2>
            <ol>
              {layers.toReversed().map((l) => (
                <li key={l.n} style={css({ "--c": `var(--color-l${l.n})` })}>
                  <i style={{ backgroundImage: `url(/img/cap${l.n}_band.webp)` }} />
                  <span className="num">{l.n}</span>
                  <div>
                    <h3 className="d-m">{l.verb}</h3>
                    <p>{l.what}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </main>
  );
}
