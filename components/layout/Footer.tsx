import Link from "next/link";
import { SplitWordmark } from "@/components/brand/SplitWordmark";
import { ButtonLink } from "@/components/ui/Button";
import { nav } from "@/lib/content";

const HELP = [
  ["Contact", "/contact"],
  ["Patch tests and deposits", "/treatments#know"],
  ["Shop", "/shop"],
  ["Delivery and returns", "/policies/delivery-and-returns"],
  ["Privacy", "/policies/privacy"],
  ["Terms", "/policies/terms"],
  ["Cookies", "/policies/cookies"],
] as const;

export function Footer() {
  return (
    <footer className="foot on-dark">
      <div className="wrap foot__cols">
        <div className="stack">
          <p className="e-l measure-s">A skincare clinic and spa. We look first, then we choose.</p>
          <div className="row">
            <ButtonLink href="/book" variant="light">
              Book appointment
            </ButtonLink>
          </div>
        </div>
        <div>
          <h3>The clinic</h3>
          <ul>
            {nav
              .filter(({ name }) => name !== "Shop" && name !== "Contact")
              .map(({ name, href }) => (
                <li key={href}>
                  <Link href={href}>{name}</Link>
                </li>
              ))}
            <li>
              <Link href="/book">Book appointment</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3>Help</h3>
          <ul>
            {HELP.map(([name, href]) => (
              <li key={name}>
                <Link href={href}>{name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Visit</h3>
          <ul className="visit">
            {["Clinic address", "Phone and WhatsApp", "Email", "Opening hours"].map((what) => (
              <li key={what}>
                <span className="tbd">{what}</span>
              </li>
            ))}
            <li style={{ marginTop: 14 }}>
              <Link href="/instagram">Instagram</Link>
              <Link href="/tiktok">TikTok</Link>
              <Link href="/facebook">Facebook</Link>
            </li>
          </ul>
        </div>
      </div>
      <SplitWordmark />
      <div className="wrap between row small muted" style={{ paddingBlock: "24px 30px" }}>
        <span>© 2026 STONELABSKIN</span>
        <span>Prices in naira, VAT shown at checkout</span>
      </div>
    </footer>
  );
}
