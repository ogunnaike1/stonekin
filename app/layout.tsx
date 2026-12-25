import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "STONELABSKIN: skincare clinic and spa",
  description: "Facials, skin treatments, massage and laser, in one clinic and spa.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG" className={fontVariables}>
      <body className="has-dock">{children}</body>
    </html>
  );
}
