import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { motionScript } from "@/lib/motion-preference-script";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Human Theory: behaviour is business", template: "%s | Human Theory" },
  description: "Behavioural intelligence, human research and business strategy. We study people to understand business.",
  openGraph: { siteName: "Human Theory", type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#233bff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: motionScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
