import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const DOCS_URL = "https://dex.lcx.com/docs/introduction";

export const metadata: Metadata = {
  title: "LCX Liberty Swap API & TypeScript SDK",
  description:
    "Developer infrastructure for optimized multichain swap quotes and unsigned transactions across LCX Liberty DEX liquidity.",
  alternates: { canonical: "/lcx-liberty-swap-api" },
  openGraph: {
    title: "LCX Liberty Swap API & TypeScript SDK | LCX AI Labs",
    description:
      "Multichain swap quotes, routing, and TypeScript SDK for wallets, apps, and trading agents.",
    url: "/lcx-liberty-swap-api",
  },
};

const FEATURES = [
  {
    title: "Unified multichain API.",
    body: "Connect to supported blockchain networks through a common developer interface.",
  },
  {
    title: "Proprietary routing infrastructure.",
    body: "Access LCX’s liquidity index spanning more than 1.65 million pools and over 100 venues.",
  },
  {
    title: "Swap transaction building.",
    body: "Request optimized quotes and executable transaction data without surrendering custody.",
  },
  {
    title: "Developer-friendly SDK.",
    body: "Typed TypeScript interfaces support Node.js and compatible JavaScript environments.",
  },
  {
    title: "Accessible pricing.",
    body: "The published free tier provides 150,000 API calls per month without a payment card.",
  },
] as const;

export default function LcxLibertySwapApiPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-liberty-swap-api-hero.jpg"
            alt="LCX Liberty Swap API — developer infrastructure for DeFi routing"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Developer infrastructure
        </p>

        <h1 className="content-headline">
          LCX Liberty Swap API &amp; TypeScript SDK
        </h1>

        <p className="content-lead">
          Developer infrastructure delivering optimized multichain swap quotes and
          unsigned transactions.
        </p>

        <div className="content-body">
          <p>
            The LCX Liberty Swap API exposes the DEX routing engine to developers
            building wallets, exchanges, financial applications, and automated
            trading software. It provides live liquidity information, token prices,
            optimal swap routes, and transaction data that an external wallet can
            sign. A TypeScript SDK simplifies integration across supported chains
            without requiring developers to operate their own blockchain liquidity
            indexing infrastructure.
          </p>
        </div>

        <ul className="content-list">
          {FEATURES.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              {item.body}
            </li>
          ))}
        </ul>

        <p className="content-callout">
          <strong>Relevance.</strong> Positions LCX as infrastructure for
          third-party DeFi applications, trading agents, wallets, and automated
          treasury systems.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Read the Swap API docs
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}