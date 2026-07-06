import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./plank.css";
import "./typography.css";
import "./cta.css";
import "./carousel.css";
import "./hero.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fkRaster = localFont({
  src: "../fonts/FKRasterRomanCompact-Smooth.ttf",
  variable: "--font-headline",
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  title: "LCX Ai Lab | Financial Intelligence with AI",
  description:
    "Building the future of financial intelligence with AI models, autonomous agents, and production-ready applications.",
  openGraph: {
    title: "LCX Ai Lab | Financial Intelligence with AI",
    description:
      "Building the future of financial intelligence with AI models, autonomous agents, and production-ready applications.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fkRaster.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
