import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlainPage } from "@/components/layout/PlainPage";
import { products, productHref, treatmentHref, treatments } from "@/lib/content";

/* Every address the first page links to that has no page of its own yet (document B, section 1).
   A real page takes its address over by simply existing; then its line here can go. */
const PAGES: Record<string, string> = {
  "/treatments": "Treatments",
  ...Object.fromEntries(treatments.map((t) => [treatmentHref(t), t.name])),
  "/spa": "The spa",
  "/results": "Results",
  "/about": "About",
  "/gallery": "Gallery",
  "/shop": "The shop",
  ...Object.fromEntries(products.map((p) => [productHref(p), p.name])),
  "/shop/full-set": "The full set",
  "/wishlist": "Your wishlist",
  "/bag": "Your bag",
  "/checkout": "Checkout",
  "/contact": "Contact",
  "/book": "Book an appointment",
  "/policies/delivery-and-returns": "Delivery and returns",
  "/policies/privacy": "Privacy",
  "/policies/terms": "Terms",
  "/policies/cookies": "Cookies",
};
const ACCOUNTS: Record<string, string> = {
  "/instagram": "Instagram",
  "/tiktok": "TikTok",
  "/facebook": "Facebook",
};

type Props = { params: Promise<{ path: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys({ ...PAGES, ...ACCOUNTS }).map((href) => ({ path: href.slice(1).split("/") }));

const nameOf = async ({ params }: Props) => {
  const href = `/${(await params).path.join("/")}`;
  return { page: PAGES[href], account: ACCOUNTS[href] };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, account } = await nameOf(props);
  return { title: `${page ?? account}: STONELABSKIN`, robots: { index: false } };
}

export default async function NotBuiltYet(props: Props) {
  const { page, account } = await nameOf(props);
  if (page) return <PlainPage title={page}>This page is not built yet.</PlainPage>;
  if (account)
    return (
      <PlainPage title={account}>The clinic’s {account} address is still to be supplied.</PlainPage>
    );
  notFound();
}
