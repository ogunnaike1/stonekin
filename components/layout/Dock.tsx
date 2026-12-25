"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { bagCount, useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";

/** Phones: four things within reach of a thumb. On shop pages two of them change to the shop and the bag. */
export function Dock() {
  const path = usePathname();
  const show = useShell((s) => s.show);
  const count = useBag(bagCount);
  const on = (href: string) => (path.startsWith(href) ? "on" : undefined);
  const shop = ["/shop", "/bag", "/wishlist"].some((p) => path.startsWith(p));
  return (
    <nav className="dock plate" aria-label="Quick actions">
      <button type="button" data-open="menu" onClick={(e) => show("menu", e.currentTarget)}>
        <Icon name="menu" />
        Menu
      </button>
      {shop ? (
        <Link href="/shop" className={on("/shop")}>
          <Icon name="sliders" />
          Shop
        </Link>
      ) : (
        <Link href="/treatments" className={on("/treatments")}>
          <Icon name="list" />
          Treatments
        </Link>
      )}
      <Link href="/book" className="dock__book">
        <Icon name="cal" />
        Book
      </Link>
      {shop ? (
        <Link
          href="/bag"
          data-open="bag"
          className={on("/bag")}
          onClick={(e) => {
            e.preventDefault();
            show("bag", e.currentTarget);
          }}
        >
          <Icon name="bag" />
          Bag{count > 0 && `, ${count}`}
        </Link>
      ) : (
        <Link href="/contact" className={on("/contact")}>
          <Icon name="chat" />
          WhatsApp
        </Link>
      )}
    </nav>
  );
}
