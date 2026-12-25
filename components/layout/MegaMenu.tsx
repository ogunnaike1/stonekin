import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { Mark } from "@/components/brand/Mark";
import { Pic } from "@/components/ui/Pic";
import { productHref, products, treatmentHref, treatments } from "@/lib/content";
import { isCalm, SETTLE } from "@/lib/motion";

function Treatments() {
  return (
    <>
      <div style={{ gridColumn: "1/9" }}>
        <h3>Nine kinds of treatment</h3>
        <div className="mega__nine">
          {treatments.map((t) => (
            <Link key={t.slug} href={treatmentHref(t)}>
              <Pic name={t.img} alt="" />
              <span>
                <span className="d-s">{t.name}</span>
                <Mark at={t.depth} reads="depth" />
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div className="mega__list" style={{ gridColumn: "9/11" }}>
        <h3>Before you book</h3>
        <Link href="/treatments">The full menu</Link>
        <Link href="/#depth">How deep it works</Link>
        <Link href="/#hour">How a visit goes</Link>
        <Link href="/treatments#know">Patch tests and aftercare</Link>
        <Link href="/contact">Ask a question</Link>
      </div>
      <Link href="/book?t=skin-check" style={{ gridColumn: "11/13" }}>
        <Pic
          name="room_towels"
          alt="White rolled towels and a pillow in front of green stone"
          style={{ width: "100%", height: 300, objectFit: "cover" }}
        />
        <span className="d-s" style={{ display: "block", marginTop: 14 }}>
          Not sure yet?
        </span>
        <span className="small muted">Book a skin check. We look first.</span>
      </Link>
    </>
  );
}

function Shop() {
  return (
    <>
      <div className="mega__layers" style={{ gridColumn: "1/7" }}>
        <h3>Five products, in the order they go on</h3>
        {products.map((p) => (
          <Link key={p.id} href={productHref(p)}>
            <span
              className="mega__chip"
              style={{ backgroundImage: `url(/img/cap${p.layer}_chip.webp)` }}
            />
            <span>
              <span className="d-s">{p.name}</span>
              <br />
              <span className="small muted">{p.what}</span>
            </span>
            <Mark at={p.layer} reads="layer" />
          </Link>
        ))}
      </div>
      <div className="mega__list" style={{ gridColumn: "7/9" }}>
        <h3>Also here</h3>
        <Link href="/shop">Everything in the shop</Link>
        <Link href="/shop/full-set">The full set</Link>
        <Link href="/wishlist">Your wishlist</Link>
        <Link href="/bag">Your bag</Link>
        <h3 style={{ marginTop: 28 }}>Help</h3>
        <Link href="/policies/delivery-and-returns">Delivery and returns</Link>
        <Link href="/contact">Ask on WhatsApp</Link>
      </div>
      <Link href="/shop" style={{ gridColumn: "9/13", position: "relative" }}>
        <Pic
          name="hero_home"
          alt="Five bottles with green stone caps on stone plinths"
          style={{ width: "100%", height: 392, objectFit: "cover", objectPosition: "62% 60%" }}
        />
        <span className="d-s" style={{ display: "block", marginTop: 14 }}>
          Take it home
        </span>
        <span className="small muted">A short shelf, for the days between visits</span>
      </Link>
    </>
  );
}

/** Reveals from the top edge. `focus` is set when the keyboard opened it. */
export function MegaMenu({
  which,
  focus,
  onLeave,
}: {
  which: "treat" | "shop";
  focus: boolean;
  onLeave: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!isCalm())
      ref.current?.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], {
        duration: 420,
        easing: SETTLE,
      });
    if (focus) ref.current?.querySelector("a")?.focus();
  }, [which, focus]);
  return (
    <div
      className="mega"
      id={`mega-${which}`}
      ref={ref}
      onClick={(e) => (e.target as HTMLElement).closest("a") && onLeave()}
    >
      <div className="wrap mega__in">{which === "treat" ? <Treatments /> : <Shop />}</div>
    </div>
  );
}
