import type { Metadata } from "next";
import { PlainPage } from "@/components/layout/PlainPage";
import { BrokenLink } from "@/components/ui/Button";
import { bookable } from "@/lib/content";

export const metadata: Metadata = {
  title: "Book an appointment, STONELABSKIN",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ t?: string | string[] }> };

/** Phase 5 builds the booking. Until then the page repeats what was chosen, so nothing seems lost. */
export default async function Book({ searchParams }: Props) {
  const slugs = [...new Set([(await searchParams).t ?? []].flat())].filter((s) => bookable.has(s));
  const back = slugs.map((s) => `t=${s}`).join("&");
  return (
    <PlainPage title="Book an appointment">
      <p>This page is not built yet.</p>
      {slugs.length > 0 && (
        <>
          <p style={{ marginTop: 20 }}>You chose:</p>
          <ul className="dots">
            {slugs.map((s) => (
              <li key={s}>{bookable.get(s)}</li>
            ))}
          </ul>
          <p style={{ marginTop: 12 }}>
            <BrokenLink href={`/treatments?${back}`}>Change your choice</BrokenLink>
          </p>
        </>
      )}
    </PlainPage>
  );
}
