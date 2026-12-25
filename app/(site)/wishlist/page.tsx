import type { Metadata } from "next";
import { Wishlist } from "@/components/shop/Wishlist";

export const metadata: Metadata = { title: "Wishlist, STONELABSKIN", robots: { index: false } };

export default function WishlistPage() {
  return (
    <main id="main" className="wrap pagepad">
      <div className="shop__top">
        <h1 className="d-xl">Wishlist</h1>
        <p className="e-l">Kept on this device, and nowhere else.</p>
      </div>
      <h2 className="sr">Saved products</h2>
      <Wishlist />
    </main>
  );
}
