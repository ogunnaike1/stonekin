import type { Metadata } from "next";
import { Tray } from "@/components/book/Tray";
import { TreatmentMenu } from "@/components/book/TreatmentMenu";
import { Fault } from "@/components/brand/Fault";
import { Accordion } from "@/components/ui/Accordion";
import { goodToKnow } from "@/lib/content";

export const metadata: Metadata = {
  title: "Treatments, STONELABSKIN",
  description:
    "Nine kinds of treatment: facials, skin treatments, spa, massage, laser, lashes, brows, pedicure and full skincare.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Treatments({ searchParams }: Props) {
  await searchParams; // what is shown and chosen lives in the address, so the page is drawn for each address
  return (
    <>
      <main id="main">
        <div className="wrap">
          <div className="shop__top">
            <h1 className="d-xl">Treatments</h1>
            <p className="e-l">
              Nine kinds. Not sure which? Book a skin check, and we decide together.
            </p>
          </div>
        </div>
        <TreatmentMenu />
        <section className="section g-mist" id="know">
          <div className="wrap">
            <Fault name="Before you book" right="The same for every treatment" at="36%" />
            <div className="grid" style={{ marginTop: 16 }}>
              <h2 className="d-l" style={{ gridColumn: "1/6" }}>
                Good to know
              </h2>
              <div style={{ gridColumn: "6/13" }}>
                <Accordion items={goodToKnow.map(({ q, a }) => ({ q, a: <p>{a}</p> }))} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Tray />
    </>
  );
}
