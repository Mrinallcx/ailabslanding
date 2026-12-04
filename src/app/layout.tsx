import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { SITE_URL } from "@/lib/site-url";
import "./plank.css";
import "./typography.css";
import "./cta.css";
import "./carousel.css";
import "./hero.css";
import "./site-nav.css";
import "./account.css";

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

const SITE_TITLE = "LCX AI Labs | Intelligent Finance for Humans & Agents";
const SITE_DESCRIPTION =
  "LCX AI Labs is the AI innovation unit of LCX. Intelligent finance infrastructure for humans and agents: AI trading, LCX Liberty DEX, developer infrastructure and PayAgent.";
const OG_DESCRIPTION =
  "Intelligent finance for humans and AI agents, by the AI innovation unit of LCX.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | LCX AI Labs",
  },
  description: SITE_DESCRIPTION,
  applicationName: "LCX AI Labs",
  authors: [{ name: "LCX AI Labs" }],
  creator: "LCX AI Labs",
  publisher: "LCX AI Labs",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "LCX AI Labs",
    title: SITE_TITLE,
    description: OG_DESCRIPTION,
    images: [
      {
        url: "/assets/img/og.png",
        width: 1024,
        height: 701,
        alt: "LCX AI Labs. Intelligent finance for humans and AI agents.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@lcx",
    title: SITE_TITLE,
    description: OG_DESCRIPTION,
    images: ["/assets/img/og.png"],
  },
  icons: {
    icon: [
      { url: "/assets/img/favicon.svg", type: "image/svg+xml" },
      {
        url: "/assets/img/favicon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
    ],
    apple: "/assets/img/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#001B59",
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
      <body className="antialiased">
        <SessionProvider>
          <SeoJsonLd />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}