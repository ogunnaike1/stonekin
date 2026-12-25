import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Contour } from "@/components/contact/Contour";
import { MessageForm } from "@/components/contact/MessageForm";
import { TapMap } from "@/components/contact/TapMap";
import { Accordion } from "@/components/ui/Accordion";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ToConfirm } from "@/components/ui/ToSupply";
import { unanswered } from "@/components/ui/Unanswered";
import { contact, contactQuestions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact, STONELABSKIN",
  description: "WhatsApp is quickest. We answer in opening hours.",
};

const Fact = ({ icon, name, children }: { icon: IconName; name: string; children: ReactNode }) => (
  <div>
    <dt>
      <Icon name={icon} />
      {name}
    </dt>
    <dd>{children}</dd>
  </div>
);
/** A number or an address you can press, once there is one. */
const Reach = ({ to, what, by }: { to: string | null; what: string; by: string }) =>
  to ? (
    <a className="under" href={`${by}${by === "mailto:" ? to : to.replace(/[^\d+]/g, "")}`}>
      {to}
    </a>
  ) : (
    <ToConfirm what={what} />
  );

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ about?: string | string[] }>;
}) {
  const about = [(await searchParams).about].flat()[0];
  return (
    <main id="main">
      <div className="wrap">
        <div className="shop__top">
          <h1 className="d-xl">Contact</h1>
          <p className="e-l">WhatsApp is quickest. We answer in opening hours.</p>
        </div>
        <div className="ct">
          <div>
            <dl className="facts" style={{ marginTop: 0 }}>
              <Fact icon="chat" name="WhatsApp">
                <Reach to={contact.whatsapp} what="Number" by="https://wa.me/" />
              </Fact>
              <Fact icon="phone" name="Phone">
                <Reach to={contact.phone} what="Number" by="tel:" />
              </Fact>
              <Fact icon="mail" name="Email">
                <Reach to={contact.email} what="Address" by="mailto:" />
              </Fact>
              <Fact icon="pin" name="Clinic">
                {contact.address ?? <ToConfirm what="Street, area and city" />}
                <br />
                <span className="small muted">
                  {contact.landmark ?? <ToConfirm what="Nearest landmark" />}
                </span>
              </Fact>
              <Fact icon="clock" name="Hours">
                {contact.hours ?? <ToConfirm what="Days and times" />}
              </Fact>
            </dl>
            <TapMap>
              <Contour />
            </TapMap>
          </div>
          <MessageForm about={about} />
        </div>
      </div>
      <section className="section">
        <div className="wrap grid">
          <h2 className="d-l" style={{ gridColumn: "1/6" }}>
            Asked often
          </h2>
          <div style={{ gridColumn: "6/13" }}>
            <Accordion items={unanswered(contactQuestions, "#send")} />
          </div>
        </div>
      </section>
    </main>
  );
}
