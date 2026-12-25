import localFont from "next/font/local";

const belleza = localFont({
  src: "../public/fonts/belleza-400.woff2",
  weight: "400",
  variable: "--font-belleza",
  display: "swap",
  adjustFontFallback: "Arial",
});

const brygada = localFont({
  src: "../public/fonts/brygada1918-var.woff2",
  weight: "400 600",
  variable: "--font-brygada",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// Its own family, because next/font preloads a family whole or not at all.
// It downloads only on a page that uses var(--font-brygada-italic).
const brygadaItalic = localFont({
  src: "../public/fonts/brygada1918-italic-var.woff2",
  weight: "400 600",
  style: "italic",
  variable: "--font-brygada-italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: false,
});

const commissioner = localFont({
  src: "../public/fonts/commissioner-var.woff2",
  weight: "300 700",
  variable: "--font-commissioner",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const fontVariables = [belleza, brygada, brygadaItalic, commissioner]
  .map((font) => font.variable)
  .join(" ");
