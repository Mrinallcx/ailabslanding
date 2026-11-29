import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const DEX_URL = "https://dex.lcx.com/";

export const metadata: Metadata = {
  title: "LCX Liberty DEX",
  description:
    "Noncustodial cross-chain token swaps powered by proprietary liquidity routing technology across 21 blockchain networks.",
  alternates: { canonical: "/lcx-liberty-dex" },
  openGraph: {
    title: "LCX Liberty DEX | LCX AI Labs",
    description:
      "Self-custodial DeFi swaps with cross-chain routing, portfolio tracking, and AI-ready API, SDK, and MCP integrations.",
    url: "/lcx-liberty-dex",
  },
};

const FEATURES = [
  {
    title: "Liquidity aggregation.",
    body: "Compares routes using an index of more than 1.65 million liquidity pools.",
  },
  {
    title: "Cross-chain swaps.",
    body: "Enables trading across supported networks in a unified transaction flow.",
  },
  {
    title: "No additional swap fee.",
    body: "LCX Liberty DEX currently charges no platform swap fee, excluding network gas and underlying liquidity fees.",
  },
  {
    title: "Self-custody.",
    body: "Users retain their private keys and sign transactions through their own wallets.",
  },
  {
    title: "Integrated portfolio tracking.",
    body: "Displays token balances, NFT holdings, liquidity positions, and transaction history across networks.",
  },
] as const;

export default function LcxLibertyDexPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-liberty-dex-hero.jpg"
            alt="LCX Liberty DEX — cross-chain decentralized trading"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Decentralized trading
        </p>

        <h1 className="content-headline">LCX Liberty DEX</h1>

        <p className="content-lead">
          Noncustodial cross-chain token swaps powered by proprietary liquidity
          routing technology.
        </p>

        <div className="content-body">
          <p>
            LCX Liberty DEX is a decentralized trading aggregator that finds
            swap routes by indexing blockchain liquidity directly rather than
            relying solely on third-party aggregators. Its consumer interface
            supports self-custodial trading, cross-chain swaps, and portfolio
            tracking across 21 supported blockchain networks. The same routing
            engine is available to AI systems and developers through API, SDK,
            and MCP integrations.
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
          <strong>Relevance.</strong> Expands LCX into noncustodial DeFi and
          provides an on-chain execution destination for AI-powered financial
          applications.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={DEX_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Open LCX Liberty DEX
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}