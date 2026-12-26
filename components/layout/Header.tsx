"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RoundButton } from "@/components/ui/RoundButton";
import { nav } from "@/lib/content";
import { cx } from "@/lib/css";
import { bagCount, useBag } from "@/lib/stores/bag";
import { useShell } from "@/lib/stores/shell";
import { MegaMenu } from "./MegaMenu";

type Mega = { which: "treat" | "shop"; focus: boolean } | null;

const onScroll = (tell: () => void) => {
  addEventListener("scroll", tell, { passive: true });
  return () => removeEventListener("scroll", tell);
};
const pastTheBar = () =>
  scrollY > 60 + (document.querySelector<HTMLElement>(".bar")?.offsetHeight ?? 0);

/** Clear over the hero, a glass plate after 60 px, solid on inner pages. */
export function Header() {
  const path = usePathname();
  const stuck = useSyncExternalStore(onScroll, pastTheBar, () => false);
  const dark = useShell((s) => s.dark);
  const show = useShell((s) => s.show);
  const count = useBag(bagCount);
  const [mega, setMega] = useState<Mega>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inside = useRef<HTMLDivElement>(null);

  /* opens on hover after 90 ms, on a tap or with arrow down; closes on leave, Escape or focus leaving */
  const soon = (next: Mega, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMega(next), ms);
  };
  const close = () => {
    clearTimeout(timer.current);
    setMega(null);
  };
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const link = inside.current?.querySelector<HTMLElement>(`[data-mega="${mega.which}"]`);
      if (inside.current?.querySelector(".mega")?.contains(document.activeElement)) link?.focus();
      setMega(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [mega]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <header
      className={cx(
        "head",
        path === "/spa" || dark ? "is-dark" : path !== "/" && "head--solid",
        stuck && "is-stuck",
        mega && "has-mega",
      )}
    >
      <div
        className="head__in wrap"
        ref={inside}
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={() => soon(null, 160)}
        onBlur={(e) => {
          if (mega && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
        }}
      >
        <div className="head__clip">
          <div className="head__plate plate" />
        </div>
        <Link className="home" href="/" aria-label="STONELABSKIN, home">
          <Logo />
        </Link>
        <nav className="nav" aria-label="Main">
          {nav.map(({ name, href, mega: which }) =>
            which ? (
              <Link
                key={href}
                href={href}
                data-mega={which}
                aria-haspopup="true"
                aria-expanded={mega?.which === which}
                aria-current={path.startsWith(href) ? "page" : undefined}
                className={mega?.which === which ? "open" : undefined}
                onPointerEnter={() => soon({ which, focus: false }, 90)}
                onClick={(e) => {
                  if (matchMedia("(hover:none)").matches && mega?.which !== which) {
                    e.preventDefault();
                    setMega({ which, focus: false });
                  } else close();
                }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowDown") return;
                  e.preventDefault();
                  setMega({ which, focus: true });
                }}
              >
                {name}
              </Link>
            ) : (
              <Link
                key={href}
                href={href}
                aria-current={path.startsWith(href) ? "page" : undefined}
                onPointerEnter={() => soon(null, 120)}
              >
                {name}
              </Link>
            ),
          )}
        </nav>
        <div className="head__act">
          <RoundButton
            icon="search"
            label="Search"
            variant="bare"
            className="keep"
            data-open="search"
            onClick={(e) => show("search", e.currentTarget)}
          />
          <Link
            className="bag hole hole--bare"
            href="/bag"
            data-open="bag"
            aria-label={`Bag, ${count} ${count === 1 ? "product" : "products"}`}
            onClick={(e) => {
              e.preventDefault();
              show("bag", e.currentTarget);
            }}
          >
            <Icon name="bag" />
            {count > 0 && (
              <span className="count" aria-hidden="true">
                <b>{count}</b>
              </span>
            )}
          </Link>
          <Link className={buttonClass({ size: "s" })} href="/book">
            Book appointment
          </Link>
          <RoundButton
            icon="menu"
            label="Menu"
            className="only-t"
            data-open="menu"
            onClick={(e) => show("menu", e.currentTarget)}
          />
        </div>
        {mega && <MegaMenu key={mega.which} {...mega} onLeave={close} />}
      </div>
    </header>
  );
}
