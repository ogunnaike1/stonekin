import type { Metadata } from "next";
import { DarkHeader } from "@/components/layout/DarkHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";

export const metadata: Metadata = { title: "Not found, STONELABSKIN" };

export default function NotFound() {
  return (
    <main id="main">
      <DarkHeader />
      <section className="spah on-dark">
        <picture>
          <source media="(orientation:portrait),(max-width:760px)" srcSet="/img/hero_spa_m.webp" />
          <Pic name="hero_spa" alt="" className="spah__img" />
        </picture>
        <div className="wrap">
          <h1 className="d-xl">
            Nobody is in <br />
            this room
          </h1>
          <p className="e-l">The page has moved, or was never here.</p>
          <div className="row">
            <ButtonLink href="/" variant="light">
              Back to the front door
            </ButtonLink>
            <ButtonLink href="/treatments" variant="line">
              See treatments
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
