import Link from "next/link";
import type { CSSProperties } from "react";
import { Mark } from "@/components/brand/Mark";
import { Icon } from "@/components/ui/Icon";
import { RoundButton } from "@/components/ui/RoundButton";

const BEDS = [
  ["Treatments", "/treatments", "--color-l5", "--color-ink"],
  ["Spa", "/spa", "--color-l4", "--color-ink"],
  ["Results", "/results", "--bed-3", "--color-ink"],
  ["About", "/about", "--color-l3", "--color-ink"],
  ["Gallery", "/gallery", "--bed-5", "--color-ink"],
  ["Shop", "/shop", "--bed-6", "--color-on-dark"],
  ["Contact", "/contact", "--bed-7", "--color-on-dark"],
  ["Book appointment", "/book", "--color-emerald", "--color-on-dark"],
] as const;

const SMALL: CSSProperties = { font: "inherit", padding: 0, flex: "none" };

/** The menu on phones and tablets: eight beds of stone. */
export function StrataMenu() {
  return (
    <nav className="beds" aria-label="Menu">
      <div
        className="beds__top"
        style={{ background: "var(--color-l5)", color: "var(--color-ink)" }}
      >
        <span className="word" style={{ fontSize: "1.35rem" }}>
          STONELABSKIN
        </span>
        <RoundButton icon="x" label="Close menu" variant="bare" data-close data-first />
      </div>
      {BEDS.map(([name, href, ground, text]) => (
        <Link
          key={href}
          href={href}
          style={{ background: `var(${ground})`, color: `var(${text})` }}
        >
          {name}
          {href === "/treatments" && <Mark at={1} reads="depth" />}
          {href === "/book" && <Icon name="cal" />}
        </Link>
      ))}
      <div
        className="beds__top small"
        style={{
          background: "var(--color-deep)",
          color: "var(--color-on-dark)",
          font: "400 var(--text-small)/1.4 var(--font-lab)",
        }}
      >
        <Link href="/" style={SMALL}>
          Home
        </Link>
        <Link href="/contact" style={SMALL}>
          Ask on WhatsApp
        </Link>
      </div>
    </nav>
  );
}
