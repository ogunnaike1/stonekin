import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";
import { ToSupply } from "@/components/ui/ToSupply";
import { bookHref, depthName, depths, treatmentHref, treatments } from "@/lib/content";
import { css } from "@/lib/css";
import { HourBar } from "./HourBar";
import { place } from "./places";
import { Stop } from "./Stop";

/** The counter under the window: nine treatments, each on a slab the colour of the depth it works at. */
export function TreatmentCounter() {
  return (
    <Stop
      name="walk"
      id="treatments"
      road="trays-1 0,trays-1 .10,trays-2 .40,trays-2 .53,trays-3 .86,trays-3 1"
      roadUpright={treatments.map((_, i) => `tray-${i + 1} ${(i / 8).toFixed(3)}`).join(",")}
      hold={250}
      still="trays-1"
      stillUpright="tray-1"
      alt="A long stone counter under a tall window, with nine treatments laid out on it"
    >
      <header className="jtile walk__h">
        <h2 className="d-m">What do you need today?</h2>
        <p>Nine kinds of treatment, in one clinic.</p>
        <BrokenLink href="/treatments">The full menu</BrokenLink>
      </header>
      <ol className="fit walk__l">
        {treatments.map((t, i) => {
          const tray = `tray-${t.id}`;
          const stop = `trays-${Math.floor(i / 3) + 1}`;
          const stopUpright = `tray-${i + 1}`;
          return (
            <li
              key={t.slug}
              className="bay"
              data-pin={tray}
              data-card
              data-on={stop}
              data-on-m={stopUpright}
              style={css(place(tray, stop, stopUpright))}
            >
              <article className="bay__c">
                <Pic name={t.img} alt="" loading="lazy" className="bay__pic" />
                <h3 className="d-s">{t.name}</h3>
                <p className="small">{t.line}</p>
                <p className="bay__f small">
                  <Mark at={t.depth} reads="depth" />
                  <span>{depthName(t.depth)}</span>
                  <span>
                    <ToSupply what="00 min" />
                  </span>
                  <span>
                    from <ToSupply />
                  </span>
                </p>
                <div className="row">
                  <ButtonLink href={bookHref(t)} size="s">
                    Book
                  </ButtonLink>
                  <BrokenLink href={treatmentHref(t)}>Details</BrokenLink>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </Stop>
  );
}

/** The stone opens: five levels, one for each stone. */
export function DepthLevels() {
  return (
    <Stop
      name="open"
      id="depth"
      road="core 0,core .10,core-open .80,core-open 1"
      hold={170}
      still="core-open"
      alt="Five round stones standing apart in the air above a plinth, pale at the top and dark green at the bottom"
    >
      <header className="open__h">
        <h2 className="d-l">How deep does it go?</h2>
        <p className="e-m">
          Every treatment works at a certain depth. Keep scrolling, and the stone opens.
        </p>
      </header>
      <ol className="fit open__l">
        {depths.map(({ d, name, line }) => (
          <li
            key={d}
            className="level"
            data-pin={`level-${d}`}
            data-on="core-open"
            style={css({ ...place(`level-${d}`, "core-open"), "--n": d })}
          >
            <div className="level__c">
              <h3 className="d-s">{name}</h3>
              <p className="small">{line}</p>
              <p className="level__t small">
                {treatments
                  .filter((t) => t.depth === d)
                  .map((t) => (
                    <Link key={t.slug} className="under" href={treatmentHref(t)}>
                      {t.name}
                    </Link>
                  ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="open__n small">
        <ToSupply what="Lead practitioner to approve the levels" />
      </p>
    </Stop>
  );
}

export function Arrive() {
  return (
    <Stop
      name="arrive"
      road="water 0,water 1"
      still="water"
      alt="A brass bowl of water and three stacked stones on a drum of green stone, beside the couch"
    >
      <div className="jtile">
        <h2 className="d-l">
          Slow down
          <br />
          first
        </h2>
        <p className="e-m">
          Thick walls, warm light, nobody rushing you. The room is quiet on purpose.
        </p>
      </div>
    </Stop>
  );
}

export function Hour() {
  return (
    <Stop
      name="hour"
      road="pillow 0,pillow 1"
      hold={80}
      still="pillow"
      alt="A pillow and rolled towels on the couch, in front of the green stone"
    >
      <div className="jtile jtile--wide">
        <div className="hour__t">
          <h2 className="d-m">Where your hour goes</h2>
          <p className="small">
            <ToSupply what="Sample timings" />, drawn to scale.{" "}
            <BrokenLink href={treatmentHref(treatments[0]!)}>A treatment in full</BrokenLink>
          </p>
        </div>
        <HourBar />
      </div>
    </Stop>
  );
}

/** Under the lamp the day turns to evening. */
export function Look() {
  return (
    <Stop
      name="look"
      road="lamp 0,lamp .52,lamp-night 1"
      hold={130}
      still="lamp"
      alt="The round lamp with its lens, in front of the green stone"
    >
      <div className="jtile">
        <h2 className="d-l">Then we look</h2>
        <p className="e-m">
          One good lamp, and somebody trained to read what it shows. Nothing is chosen before that.
        </p>
        <ButtonLink href="/book?t=skin-check">Book a skin check</ButtonLink>
      </div>
    </Stop>
  );
}
