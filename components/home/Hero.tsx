import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { RoundButton } from "@/components/ui/RoundButton";
import { cx } from "@/lib/css";
import { BookingStrip } from "./BookingStrip";
import { HeroCarousel } from "./HeroCarousel";

type SlideProps = {
  id: string;
  alt: string;
  src: string;
  /** The upright picture, and when to take it. */
  tall: string;
  when: string;
  dark?: boolean;
  first?: boolean;
  children: ReactNode;
};

/* Slides 1 and 3 are pictures from the road, by day and after dark: between them nothing moves but the light. */
const ON_THE_ROAD = "(max-aspect-ratio:1/1)";
const ELSEWHERE = "(orientation:portrait),(max-width:760px)";

function Slide({ id, alt, src, tall, when, dark, first, children }: SlideProps) {
  const tone = dark ? "on-dark" : "on-light";
  return (
    <article
      className={cx("slide", `slide--${id}`, first && "is-on", tone)}
      data-tone={tone}
      aria-roledescription="slide"
    >
      <picture>
        <source media={when} srcSet={tall} />
        <img
          className="slide__img"
          src={src}
          alt={alt}
          fetchPriority={first ? "high" : undefined}
          loading={first ? undefined : "lazy"}
        />
      </picture>
      <div className="slide__copy">{children}</div>
    </article>
  );
}

const PICTURES = ["The room", "The lamp", "The spa", "The shelf"];

export function Hero() {
  return (
    <>
      <HeroCarousel>
        <div className="hero__stage">
          <Slide
            id="room"
            first
            src="/journey/still/hero.webp"
            tall="/journey/still/hero_m.webp"
            when={ON_THE_ROAD}
            alt="A treatment room: a fluted couch with white linen and an emerald throw, in front of an arch of matched green stone lit from behind"
          >
            <h1 className="d-xl">
              Give your skin
              <br />
              an hour
            </h1>
            <p className="e-l">
              Facials, skin treatments, massage and laser, in one clinic and spa.
            </p>
            <div className="row">
              <ButtonLink href="/book">Book appointment</ButtonLink>
              <ButtonLink href="#treatments" variant="line">
                See treatments
              </ButtonLink>
            </div>
          </Slide>
          <Slide
            id="lamp"
            src="/img/hero_lamp.webp"
            tall="/img/hero_lamp_m.webp"
            when={ELSEWHERE}
            alt="Looking up at a round magnifying lamp from the pillow"
          >
            <h2 className="d-xl">
              First,
              <br />
              we look
            </h2>
            <p className="e-l">
              Every visit starts under the lamp. We see what your skin is doing before we suggest
              anything.
            </p>
            <div className="row">
              <ButtonLink href="/book?t=skin-check">Book a skin check</ButtonLink>
              <ButtonLink href="#hour" variant="line">
                How a visit goes
              </ButtonLink>
            </div>
          </Slide>
          <Slide
            id="spa"
            dark
            src="/journey/still/room-night.webp"
            tall="/img/hero_night_m.webp"
            when={ON_THE_ROAD}
            alt="The room after dark: the green stone arch glowing, candles on the floor"
          >
            <h2 className="d-xl">
              Or do nothing
              <br />
              at all
            </h2>
            <p className="e-l">Massage, warm stones and quiet, for the days you need to stop.</p>
            <div className="row">
              <ButtonLink href="/book?t=spa-therapy" variant="light">
                Book the spa
              </ButtonLink>
              <ButtonLink href="/spa" variant="line">
                See the spa
              </ButtonLink>
            </div>
          </Slide>
          <Slide
            id="home"
            src="/img/hero_home.webp"
            tall="/img/hero_home_m.webp"
            when={ELSEWHERE}
            alt="Five skincare bottles with stone caps, stepping down on stone plinths"
          >
            <h2 className="d-xl">
              Then
              <br />
              take it
              <br />
              home
            </h2>
            <p className="e-l">Five products, for the days between visits.</p>
            <div className="row">
              <ButtonLink href="/shop">See the shop</ButtonLink>
            </div>
          </Slide>
        </div>
        <div className="hero__foot">
          <div className="wrap">
            <div className="foot1 plate">
              <BookingStrip id="s" />
              <div className="railbox">
                <ol className="rail" role="tablist" aria-label="Choose a picture">
                  {PICTURES.map((name, i) => (
                    <li role="presentation" key={name}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={i === 0}
                        aria-label={`Picture ${i + 1} of 4: ${name}`}
                      >
                        <i>
                          <b />
                        </i>
                        {name}
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="row rail__ctl">
                  <RoundButton icon="pause" label="Pause pictures" data-pause />
                  <RoundButton icon="prev" label="Previous picture" data-prev />
                  <RoundButton icon="next" label="Next picture" data-next />
                </div>
              </div>
            </div>
          </div>
        </div>
      </HeroCarousel>
      <section className="strip-m" aria-label="Check free times">
        <div className="jtile">
          <BookingStrip id="sm" flat />
        </div>
      </section>
    </>
  );
}
