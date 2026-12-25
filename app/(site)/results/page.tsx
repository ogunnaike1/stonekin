import type { Metadata } from "next";
import { Fault } from "@/components/brand/Fault";
import { Closing } from "@/components/clinic/Closing";
import { ResultsWall } from "@/components/clinic/ResultsWall";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { bookingHref, resultRules, SKIN_CHECK } from "@/lib/content";

export const metadata: Metadata = {
  title: "Results, STONELABSKIN",
  description: "We show what happened, or we show nothing. How we photograph results.",
};

export default function Results() {
  return (
    <main id="main">
      <div className="wrap">
        <div className="shop__top">
          <h1 className="d-xl">Results</h1>
          <p className="e-l">We show what happened, or we show nothing.</p>
        </div>
        <BeforeAfter start={42} wide />
        <p className="small muted" style={{ marginTop: 14 }}>
          A slab of stone, so you can try the handle. The first client photographs take its place.
        </p>
      </div>
      <section className="section">
        <div className="wrap">
          <Fault
            name="By treatment"
            right="Opens when there are photographs with written consent"
            at="30%"
          />
          <ResultsWall />
        </div>
      </section>
      <section className="section g-mist" id="rules">
        <div className="wrap">
          <Fault name="How we photograph" right="What you see is what happened" at="48%" />
          <div className="grid" style={{ marginTop: 16 }}>
            <h2 className="d-l" style={{ gridColumn: "1/7" }}>
              Shown
              <br />
              properly
            </h2>
            <ol className="use" style={{ gridColumn: "7/13" }}>
              {resultRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <Closing
        img="hero_lamp"
        alt="The lamp from below, as you see it lying down"
        title="Start with yours"
        line="A skin check tells you what is possible before you pay for anything else."
        button="Book a skin check"
        href={bookingHref([SKIN_CHECK.slug])}
      />
    </main>
  );
}
