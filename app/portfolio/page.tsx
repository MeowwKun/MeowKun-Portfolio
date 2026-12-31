import type { Metadata } from "next";
import { Albert_Sans, Montserrat } from "next/font/google";
import Portfolio from "./Portfolio";

const heading = Montserrat({ subsets: ["latin"], weight: ["500"], variable: "--font-heading" });
const text = Albert_Sans({ subsets: ["latin"], weight: ["500"], variable: "--font-text" });

const description = "Films, photographs and art by Sujal Nepal, a creative engineer and cinematographer in Thimphu, Bhutan.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.meowkun.art"),
  title: "Sujal Nepal, Creative Engineer and Cinematographer",
  description,
  alternates: { canonical: "/portfolio" },
  icons: { icon: "/portfolio-page/mark.svg" },
  openGraph: { title: "Sujal Nepal, Creative Engineer and Cinematographer", description, url: "/portfolio", images: ["/portfolio-page/og.jpg"], type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function PortfolioPage() {
  return <div className={`${heading.variable} ${text.variable}`}><Portfolio /></div>;
}
