import type { Metadata } from "next";
import { Fault } from "@/components/brand/Fault";
import { Closing } from "@/components/clinic/Closing";
import { HouseRules } from "@/components/clinic/HouseRules";
import { BrokenLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { ToConfirm } from "@/components/ui/ToSupply";
import { practitioner as lead, teamPlaces } from "@/lib/content";

export const metadata: Metadata = {
  title: "About, STONELABSKIN",
  description:
    "A quiet room, a good lamp, a trained pair of eyes, and no rush to sell you something.",
};

export default function About() {
  return (
    <main id="main">
      <section className="ab__hero">
        <Pic
          name="onyx_wall"
          alt="Two matched slabs of green stone"
          className="ab__bg"
          fetchPriority="high"
        />
        <div className="wrap">
          <h1 className="d-xl">
            We look <br />
            before we touch
          </h1>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid">
          <p className="d-m" style={{ gridColumn: "1/8" }}>
            Most skin does not need more. It needs somebody to look at it properly, and then do one
            thing well.
          </p>
          <div style={{ gridColumn: "9/13" }} className="stack">
            <p>
              That is the whole idea of the clinic: a quiet room, a good lamp, a trained pair of
              eyes, and no rush to sell you something.
            </p>
            <div className="tbd-note">
              <p className="tc">
                When and where the clinic began, and what it does that others do not: the clinic
                tells that part itself, soon.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="g-emerald on-dark founder">
        <div className="grid">
          <div className="slot founder__pic">
            <p className="cap">
              <b>Portrait of the lead practitioner.</b> 4:5, window light from the left, plain wall.
            </p>
          </div>
          <div className="founder__t">
            <h2 className="d-l">
              The lead
              <br />
              practitioner
            </h2>
            <p className="e-l">
              {lead.name ?? "Name to confirm."}{" "}
              {lead.letter ?? "Their letter stands here, in their own words."}
            </p>
            <dl className="cred">
              <div>
                <dt>Training</dt>
                <dd>{lead.training ?? <ToConfirm what="Certificate, school and year" />}</dd>
              </div>
              <div>
                <dt>Registration</dt>
                <dd>{lead.registration ?? <ToConfirm what="Body and number" />}</dd>
              </div>
              <div>
                <dt>Practising since</dt>
                <dd>{lead.practisingSince ?? <ToConfirm what="Year" />}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Fault
            name="The people"
            right={<BrokenLink href="/contact?about=work">Work with us</BrokenLink>}
            at="62%"
            rise
          />
          <h2 className="d-l" style={{ marginTop: 8 }}>
            Who you’ll meet
          </h2>
          <div className="p4" style={{ marginTop: 40 }}>
            {Array.from({ length: teamPlaces }, (_, i) => (
              <div key={i}>
                <div className="slot" style={{ aspectRatio: "4/5" }}>
                  <p className="cap">
                    <b>Team portrait {i + 1}.</b> Same wall and light as the lead.
                  </p>
                </div>
                <p style={{ marginTop: 16 }}>
                  <ToConfirm what="Name" />
                </p>
                <p>
                  <ToConfirm what="Role and training" />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section g-eucalyptus">
        <div className="wrap">
          <Fault
            name="House rules"
            right="Proposed. The clinic confirms each one before launch."
            at="40%"
          />
          <div className="grid" style={{ marginTop: 12 }}>
            <h2 className="d-l" style={{ gridColumn: "1/6" }}>
              Before anything
              <br />
              touches your skin
            </h2>
            <div className="rules--ink" style={{ gridColumn: "7/13" }}>
              <HouseRules />
            </div>
          </div>
        </div>
      </section>

      <Closing
        img="hero_room"
        alt="The treatment room in daylight"
        title="Come and see it"
        line="Book a skin check, or just ask to look around."
        button="Book appointment"
        href="/book"
        style={{ minHeight: "70vh" }}
      />
    </main>
  );
}
