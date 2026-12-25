import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { Session } from "@/components/book/Session";
import { Fault } from "@/components/brand/Fault";
import { Mark } from "@/components/brand/Mark";
import { Accordion } from "@/components/ui/Accordion";
import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { BuyBar } from "@/components/ui/BuyBar";
import { Pic } from "@/components/ui/Pic";
import { Minutes, Price, ToConfirm } from "@/components/ui/ToSupply";
import { unanswered } from "@/components/ui/Unanswered";
import {
  afterwards,
  bookHref,
  depthName,
  kindBySlug,
  treatmentHref,
  treatments,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => treatments.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = kindBySlug((await params).slug);
  return t ? { title: `${t.name}, STONELABSKIN`, description: t.page.intro } : {};
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div>
    <dt>{name}</dt>
    <dd>{children}</dd>
  </div>
);

export default async function OneTreatment({ params }: Props) {
  const t = kindBySlug((await params).slug);
  if (!t) notFound();
  const { page } = t;
  const total = page.steps.reduce((sum, s) => sum + s.minutes, 0);
  const book = t.checkFirst ? "Book a skin check" : "Book this";
  return (
    <>
      <main id="main" className="td">
        <section className="td__hero g-emerald on-dark">
          <div className="td__t">
            <nav className="crumbs small" aria-label="Breadcrumb">
              <Link href="/treatments">Treatments</Link>
              <span>/</span>
              <span aria-current="page">{t.name}</span>
            </nav>
            <h1 className="d-xl">
              {page.title.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && (
                    <>
                      {" "}
                      <br />
                    </>
                  )}
                  {line}
                </Fragment>
              ))}
            </h1>
            <p className="e-l">{page.intro}</p>
            <dl className="td__facts">
              <Fact name="Time">
                <Minutes value={t.minutes} />
              </Fact>
              <Fact name="From">
                <Price kobo={t.priceKobo} />
              </Fact>
              <Fact name="With">
                <ToConfirm what="Practitioner" />
              </Fact>
              <Fact name="Works at">
                <Mark at={t.depth} reads="depth" />
                {depthName(t.depth)}
              </Fact>
            </dl>
            <div className="row" data-mainbuy>
              <ButtonLink href={bookHref(t)} variant="light">
                {book}
              </ButtonLink>
              <BrokenLink href="/contact">Ask about it</BrokenLink>
            </div>
          </div>
          <div className="td__pic">
            <Pic name={t.img} alt={t.alt} fetchPriority="high" />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <Fault name="The session" right={`Sample timings, ${total} minutes in all`} at="40%" />
            <Session steps={page.steps} />
          </div>
        </section>

        <section className="section g-mist">
          <div className="wrap grid">
            <div style={{ gridColumn: "1/7" }}>
              <Pic
                name={page.room.img}
                alt={page.room.alt}
                loading="lazy"
                style={{
                  width: "100%",
                  aspectRatio: 1,
                  objectFit: "cover",
                  objectPosition: page.room.position,
                }}
              />
            </div>
            <div style={{ gridColumn: "8/13" }} className="stack">
              <h2 className="d-l">
                Good for,
                <br />
                not for
              </h2>
              <div className="gn">
                <h3 className="d-s">Good for</h3>
                <ul className="dots">
                  <li className="tc">The lead practitioner is writing this list.</li>
                </ul>
                <h3 className="d-s">Not for</h3>
                <ul className="dots">
                  <li>
                    Tell us first about pregnancy, recent peels, an active infection, or medicines
                    that thin the skin.
                  </li>
                  <li className="tc">The full list comes from the lead practitioner.</li>
                </ul>
                <h3 className="d-s">Before you come</h3>
                <ul className="dots">
                  {t.checkFirst && (
                    <li>
                      A skin check and a patch test come first. We book the rest with you there.
                    </li>
                  )}
                  <li className="tc">What to do, and what to leave off, is being written.</li>
                </ul>
              </div>
              <p className="small">
                This page describes what happens in the room. It does not promise a medical result.
              </p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <Fault name="Afterwards" right="You also get this in writing" at="54%" rise />
            <div className="after">
              <h2 className="d-l">
                Tonight,
                <br />
                this week
              </h2>
              <ol>
                {afterwards.map(({ when, what }) => (
                  <li key={when}>
                    <h3 className="d-m">{when}</h3>
                    <p className="tc">{what}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="section g-white">
          <div className="wrap grid">
            <h2 className="d-l" style={{ gridColumn: "1/6" }}>
              Questions
            </h2>
            <div style={{ gridColumn: "6/13" }}>
              <Accordion
                items={unanswered([
                  "What should I do before I come?",
                  "Can I choose who does it?",
                  page.lastQuestion,
                ])}
              />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <Fault
              name="Goes well with"
              right={<BrokenLink href="/treatments">All treatments</BrokenLink>}
              at="52%"
              rise
            />
            <div className="t3">
              {page.goesWith.map((slug) => {
                const other = kindBySlug(slug)!;
                return (
                  <Link href={treatmentHref(other)} key={slug}>
                    <Pic name={other.img} alt={other.alt} loading="lazy" />
                    <h3 className="d-m">{other.name}</h3>
                    <p className="muted">{other.line}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <BuyBar>
        <Pic name={t.img} alt="" />
        <div>
          <strong>{t.name}</strong>
          <br />
          <span className="small">
            {t.checkFirst ? "Starts with a skin check" : <Minutes value={t.minutes} />}
          </span>
        </div>
        <ButtonLink href={bookHref(t)} size="s">
          {t.checkFirst ? "Book check" : "Book this"}
        </ButtonLink>
      </BuyBar>
    </>
  );
}
