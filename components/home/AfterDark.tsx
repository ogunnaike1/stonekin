import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { AddToBag } from "@/components/shop/AddToBag";
import { BrokenLink, buttonClass, ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Pic } from "@/components/ui/Pic";
import { RoundButton } from "@/components/ui/RoundButton";
import { PriceToSupply, ToSupply } from "@/components/ui/ToSupply";
import { productHref, products, treatmentHref, treatments } from "@/lib/content";
import { css } from "@/lib/css";
import { BeforeAfter } from "./BeforeAfter";
import { TimeAndPrice, TreatmentOptions } from "./BookingStrip";
import { place } from "./places";
import { Framed, Stop } from "./Stop";

const SPA = ["spa", "massage", "pedicure"];

export function SpaTeaser() {
  return (
    <Stop
      name="spa"
      dark
      road="bowl 0,bowl 1"
      hold={80}
      still="bowl"
      alt="After dark: a candle and a brass bowl of water on green stone"
    >
      <div className="say">
        <h2 className="d-l">Stay a while</h2>
        <p className="e-l">
          Some days you do not want advice. You want warm stones, a dark room and an hour with your
          phone off.
        </p>
        <ul className="say__l">
          {treatments
            .filter((t) => SPA.includes(t.id))
            .map((t) => (
              <li key={t.slug}>
                <Link href={treatmentHref(t)}>
                  <span className="d-s">{t.name}</span>
                  <span className="small">
                    <TimeAndPrice />
                  </span>
                </Link>
              </li>
            ))}
        </ul>
        <div className="row">
          <ButtonLink href="/book?t=spa-therapy" variant="light">
            Book the spa
          </ButtonLink>
          <BrokenLink href="/spa">See the spa</BrokenLink>
        </div>
      </div>
    </Stop>
  );
}

export function Results() {
  return (
    <Stop
      name="results"
      dark
      road="room-night 0,room-night 1"
      hold={70}
      still="room-night"
      alt="The whole room after dark, the stone arch glowing and candles on the floor"
    >
      <div className="res">
        <BeforeAfter />
        <div className="res__t">
          <h2 className="d-m">Same stone, finished</h2>
          <p>
            Shown on stone until there are real results to share. Client photographs will appear
            here with written consent, the treatment named and both dates shown.
          </p>
          <BrokenLink href="/results">All results</BrokenLink>
        </div>
      </div>
    </Stop>
  );
}

/** The room it stands in is the same as above, so the still page shows it from the door instead. */
export function Reviews() {
  return (
    <Stop
      name="reviews"
      dark
      road="room-night 0,room-night 1"
      hold={40}
      still="door"
      alt="The room after dark, seen from the door"
    >
      <div className="say">
        <div className="row between">
          <h2 className="d-l">In their words</h2>
          <div className="row">
            {/* There is nothing to turn to until there are reviews. */}
            <RoundButton icon="prev" label="Previous review" disabled />
            <RoundButton icon="next" label="Next review" disabled />
          </div>
        </div>
        <figure className="rev is-on">
          <div className="lines" role="img" aria-label="Review text to supply">
            <i />
            <i style={{ width: "96%" }} />
            <i style={{ width: "88%" }} />
            <i style={{ width: "52%" }} />
          </div>
          <figcaption>
            <strong>
              <ToSupply what="First name, area" />
            </strong>
            <span className="small muted">
              <ToSupply what="Treatment, month and year" />
            </span>
          </figcaption>
        </figure>
        <p className="small muted">
          This stays hidden until there are at least three verified reviews. No sample quotes, no
          star rating without a count.
        </p>
      </div>
    </Stop>
  );
}

const RULES = [
  ["We look first", "Every visit starts under the lamp. We ask, look, and write it down."],
  [
    "A patch test when it matters",
    "For peels, tints and laser. You wait the full time before we go ahead.",
  ],
  ["Clean every time", "Fresh linen, fresh tools, and you can ask to see how they are kept."],
  ["A name you can check", "You know who is treating you, and what they trained in."],
] as const;

const Fact = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <div>
    <dt>{name}</dt>
    <dd>{children}</dd>
  </div>
);

export function Founder() {
  return (
    <Stop
      name="founder"
      dark
      road="frame 0,frame 1"
      hold={80}
      still="frame"
      alt="A brass frame on a deep green wall"
    >
      <div className="fit">
        <Framed name="frame" stop="frame" w={480} h={600}>
          <div className="slot">
            <p className="cap">
              <b>Portrait of the lead practitioner.</b> 4:5, window light from the left, plain wall,
              no retouching of skin.
            </p>
          </div>
        </Framed>
      </div>
      <div className="say say--right">
        <h2 className="d-l">
          <ToSupply what="Practitioner’s name" />
        </h2>
        <p className="e-m">
          <ToSupply what="A letter in their own words, 60 to 90 words." />
        </p>
        <dl className="cred">
          <Fact name="Training">
            <ToSupply what="Certificate, school, year" />
          </Fact>
          <Fact name="Registration">
            <ToSupply what="Body and number" />
          </Fact>
          <Fact name="Practising since">
            <ToSupply what="Year" />
          </Fact>
        </dl>
        <h3 className="d-s">Before anything touches your skin</h3>
        <ol className="rules">
          {RULES.map(([name, line]) => (
            <li key={name}>
              <h3 className="d-s">{name}</h3>
              <p>{line}</p>
            </li>
          ))}
        </ol>
        <div className="row">
          <BrokenLink href="/about">Meet the team</BrokenLink>
          <span className="small muted">
            <ToSupply what="House rules are a proposal" />
          </span>
        </div>
      </div>
    </Stop>
  );
}

const SEEN = [
  ["treat_facial", "A clay mask in a white bowl"],
  ["treat_massage", "Warm stones on a green towel"],
  ["room_lamp", "The lamp over the couch"],
  ["treat_pedicure", "Eucalyptus leaves in a stone basin"],
  ["treat_brow", "Brow brushes and a spool of thread"],
  ["treat_skin", "Glass ampoules on a brass tray"],
] as const;

export function Social() {
  return (
    <Stop
      name="social"
      dark
      road="small 0,small 1"
      still="small"
      alt="Six small brass frames on a deep green wall"
    >
      <div className="fit">
        {SEEN.map(([img, alt], i) => (
          <Framed key={img} name={`small-${i + 1}`} stop="small" w={280} h={350}>
            <Link href="/instagram">
              <Pic name={img} alt={alt} loading="lazy" />
            </Link>
          </Framed>
        ))}
      </div>
      <div className="say say--right say--short">
        <h2 className="d-l">Seen this week</h2>
        <p className="e-m">The last six pictures from the clinic’s Instagram hang here.</p>
        <BrokenLink href="/instagram">Follow the clinic</BrokenLink>
      </div>
    </Stop>
  );
}

export function Shelf() {
  return (
    <Stop
      name="shelf"
      dark
      road="shelf 0,shelf 1"
      roadUpright="shelf 0,shelf .15,shelf-end .85,shelf-end 1"
      hold={70}
      still="shelf"
      alt="Five skincare products on a pale green stone shelf"
    >
      <header className="say say--top">
        <h2 className="d-l">Take it home</h2>
        <p className="e-m">
          A short shelf, for the days between visits. Collect at your appointment, or we send it.
        </p>
        <BrokenLink href="/shop">See the shop</BrokenLink>
      </header>
      <ol className="fit shelf__l">
        {products.map((p) => (
          <li
            key={p.id}
            className="bottle"
            data-pin={`product-${p.layer}`}
            data-on="shelf"
            data-on-m={p.layer > 3 ? "shelf-end" : "shelf"}
            style={css(place(`product-${p.layer}`, "shelf"))}
          >
            <article className="bottle__c">
              <h3 className="d-s">
                <Link href={productHref(p)}>{p.name}</Link>
              </h3>
              <p className="small">{p.type}</p>
              <p className="row between">
                <PriceToSupply />
                <AddToBag id={p.id} name={p.name} />
              </p>
            </article>
          </li>
        ))}
      </ol>
    </Stop>
  );
}

export function Story() {
  return (
    <Stop
      name="story"
      dark
      road="door 0,sign .34,sign 1"
      hold={90}
      still="sign"
      alt="The name STONELABSKIN in brass letters on a deep green wall at night"
    >
      <div className="say say--low">
        <h2 className="d-m">Three words, one name</h2>
        <dl className="three">
          <div>
            <dt className="d-s">Stone</dt>
            <dd>for patience. It takes its shape slowly and keeps it.</dd>
          </div>
          <div>
            <dt className="d-s">Lab</dt>
            <dd>for method. Look, write it down, change one thing at a time.</dd>
          </div>
          <div>
            <dt className="d-s">Skin</dt>
            <dd>because that is who all of it is for.</dd>
          </div>
        </dl>
        <p className="small muted">
          <ToSupply what="To supply: the clinic’s own story, 120 to 160 words" />
        </p>
        <BrokenLink href="/about">About the clinic</BrokenLink>
      </div>
    </Stop>
  );
}

export function Book() {
  return (
    <Stop
      name="book"
      dark
      road="street 0,street 1"
      hold={50}
      still="door"
      alt="The room after dark, seen from the door"
    >
      <Form className="plate quick" action="/book">
        <h2 className="d-m">Pick a day</h2>
        <div className="field">
          <label htmlFor="q-t">Treatment</label>
          <select id="q-t" name="t">
            <TreatmentOptions notSure="Not sure, book a skin check" />
          </select>
        </div>
        <div className="field">
          <label htmlFor="q-d">Day</label>
          <input id="q-d" type="text" defaultValue="Thursday 14 January" readOnly />
        </div>
        <button className={buttonClass({ wide: true })} type="submit">
          See free times
        </button>
        <p className="small">You choose the time next. Nothing is charged at this step.</p>
      </Form>
    </Stop>
  );
}

const FACTS: [IconName, string, string][] = [
  ["pin", "Address", "Street, area, city"],
  ["clock", "Hours", "Days and times"],
  ["phone", "Phone", "+234"],
  ["chat", "WhatsApp", "+234"],
  ["mail", "Email", "Address"],
];

export function Visit() {
  return (
    <Stop
      name="visit"
      dark
      road="street 0,street 1"
      hold={30}
      still="street"
      alt="The clinic from the street at night: a green wall, and the glowing stone arch seen through the open door"
    >
      <div className="say">
        <h2 className="d-l">Come in</h2>
        <dl className="facts">
          {FACTS.map(([icon, name, what]) => (
            <Fact
              key={name}
              name={
                <>
                  <Icon name={icon} />
                  {name}
                </>
              }
            >
              <ToSupply what={what} />
            </Fact>
          ))}
        </dl>
        <div className="row">
          <ButtonLink href="/contact" variant="light">
            Get directions
          </ButtonLink>
        </div>
      </div>
    </Stop>
  );
}
