import type { Metadata } from "next";
import localFont from "next/font/local";
import { site } from "@/data/portfolio";
import "./globals.css";

// Sofia Sans, by Lettersoup, under the SIL Open Font License. Kept in the repo so a build never waits on another server.
const display = localFont({ src: "../fonts/sofia-sans-extra-condensed-800-latin.woff2", weight: "800", variable: "--font-display", adjustFontFallback: false, fallback: ["Poster Fallback", "Poster Fallback Wide"] });
const body = localFont({ src: "../fonts/sofia-sans-variable-latin.woff2", weight: "400 700", variable: "--font-body" });

const title = "Shashank Rushiya, SDET and QA automation engineer";
const description =
  "SDET in Mumbai. I held a chatbot release that leaked customer orders, and built the regression suite and load tester for an exchange’s trading platform. Make the release call yourself.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_US", url: site.url, title, description, siteName: site.name, images: [{ url: "/share.png", width: 1200, height: 630, alt: "Ship it or hold it? A release decision by Shashank Rushiya, SDET" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/share.png"] },
  robots: { index: true, follow: true },
};

const RootLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <html lang="en" className={`${display.variable} ${body.variable}`}>
    <body>{children}</body>
  </html>
);

export default RootLayout;
