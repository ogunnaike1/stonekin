import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Dock } from "@/components/layout/Dock";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { OverlayHost } from "@/components/overlays/OverlayHost";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <NuqsAdapter>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      {children}
      <Footer />
      <Dock />
      <OverlayHost />
    </NuqsAdapter>
  );
}
