import type { Metadata } from "next";
import { Fault } from "@/components/brand/Fault";
import { Hang } from "@/components/clinic/Hang";
import { BrokenLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Gallery, STONELABSKIN",
  description: "The room, the spa, and what is on the tray.",
};

export default function Gallery() {
  return (
    <main id="main">
      <div className="wrap">
        <div className="shop__top">
          <h1 className="d-xl">Gallery</h1>
          <p className="e-l">The room, the spa, and what is on the tray.</p>
        </div>
        <Hang />
      </div>
      <section className="section">
        <div className="wrap">
          <Fault
            name="Photography"
            right={<BrokenLink href="/results#rules">How we photograph results</BrokenLink>}
            at="48%"
          />
          <div className="grid" style={{ marginTop: 16 }}>
            <h2 className="d-l" style={{ gridColumn: "1/7" }}>
              About these
              <br />
              pictures
            </h2>
            <p className="e-l" style={{ gridColumn: "7/13" }}>
              They were made in Blender for the design. Photographs of the real rooms, the real team
              and real treatments replace them one by one, in the same frames.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
