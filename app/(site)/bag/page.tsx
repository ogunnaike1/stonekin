import type { Metadata } from "next";
import { BagPage } from "@/components/shop/BagPage";

export const metadata: Metadata = { title: "Your bag, STONELABSKIN", robots: { index: false } };

export default function Bag() {
  return (
    <main id="main" className="wrap pagepad">
      <BagPage />
    </main>
  );
}
