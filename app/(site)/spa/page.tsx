import type { Metadata } from "next";
import Link from "next/link";
import { Afternoon } from "@/components/book/Afternoon";
import { Fault } from "@/components/brand/Fault";
import { Accordion } from "@/components/ui/Accordion";
import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { Minutes, Price } from "@/components/ui/ToSupply";
import { unanswered } from "@/components/ui/Unanswered";
import { bookHref, kindBySlug, spaParts, spaQuestions, treatmentHref } from "@/lib/content";

export const metadata: Metadata = {
  title: "The spa, STONELABSKIN",
  description: "Spa therapy, body massage and pedicure, one after another in the same quiet room.",
};

export default async function Spa({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams; // the afternoon is drawn from the address
  return (
    <main id="main">
      <section className="spah on-dark">
        <picture>
          <source media="(orientation:portrait),(max-width:760px)" srcSet="/img/hero_spa_m.webp" />
          <Pic
            name="hero_spa"
            alt="The room after dark: the green stone arch glowing, candles on the floor"
            className="spah__img"
            fetchPriority="high"
          />
        </picture>
        <div className="wrap">
          <h1 className="d-xl">
            Nobody <br />
            needs you <br />
            for an hour
          </h1>
          <p className="e-l">Phones off at the door. We bring the water.</p>
          <div className="row">
            <ButtonLink href={bookHref(kindBySlug("spa-therapy")!)} variant="light">
              Book the spa
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section g-white">
        <div className="wrap">
          <Fault name="In the spa" right="Three ways to slow down" at="42%" />
          <div className="spar">
            {spaParts.map(({ slug, line }) => {
              const t = kindBySlug(slug)!;
              return (
                <article className="spar__i" key={slug}>
                  <Link href={treatmentHref(t)} tabIndex={-1} aria-hidden="true">
                    <Pic name={t.img} alt="" loading="lazy" />
                  </Link>
                  <div>
                    <h2 className="d-l">{t.name}</h2>
                    <p className="e-l">{line}</p>
                    <p className="small row" style={{ gap: 16 }}>
                      <Minutes value={t.minutes} />
                      <Price kobo={t.priceKobo} />
                    </p>
                    <div className="row">
                      <Link
                        className="btn btn--s"
                        href={bookHref(t)}
                        aria-label={`Book ${t.name.toLowerCase()}`}
                      >
                        Book
                      </Link>
                      <BrokenLink href={treatmentHref(t)}>What happens</BrokenLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section g-emerald on-dark" id="afternoon">
        <div className="wrap">
          <Fault
            name="Put an afternoon together"
            right="Sample times until the clinic supplies its own"
            at="34%"
          />
          <div className="aft">
            <div>
              <h2 className="d-l">
                Make it
                <br />
                an afternoon
              </h2>
              <p className="e-m measure-s">
                Pick two or three. They run one after another, in the same room.
              </p>
            </div>
            <Afternoon />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid">
          <h2 className="d-l" style={{ gridColumn: "1/6" }}>
            When you come
          </h2>
          <div style={{ gridColumn: "6/13" }}>
            <Accordion items={unanswered(spaQuestions)} />
          </div>
        </div>
      </section>
    </main>
  );
}
