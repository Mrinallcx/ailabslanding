import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

export const metadata: Metadata = {
  title: "LCX Exchange AI Trading (MCP Server)",
  description:
    "Natural language cryptocurrency trading through AI assistants connected to LCX Exchange via the Model Context Protocol (MCP).",
  alternates: { canonical: "/lcx-exchange-ai-trading" },
  openGraph: {
    title: "LCX Exchange AI Trading (MCP Server) | LCX AI Labs",
    description:
      "Conversational crypto trading with 17 MCP tools for market data, orders, and automation.",
    url: "/lcx-exchange-ai-trading",
  },
};

const FEATURES = [
  {
    title: "Conversational trading.",
    body: "Place, modify, or cancel orders using natural-language instructions through compatible AI assistants.",
  },
  {
    title: "17 MCP tools.",
    body: "Seven public market-data tools, eight trading tools, and two account-balance tools.",
  },
  {
    title: "Broad AI compatibility.",
    body: "Supports Claude, ChatGPT Desktop, Cursor, Windsurf, GitHub Copilot, and other compatible clients.",
  },
  {
    title: "Security controls.",
    body: "API-key permissions, locally stored credentials, authenticated requests, and read-only access options.",
  },
  {
    title: "Automation frameworks.",
    body: "Developers can build recurring purchase bots, portfolio rebalancers, and price-triggered trading strategies.",
  },
] as const;

export default function LcxExchangeAiTradingPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-exchange-ai-trading-hero.jpg"
            alt="LCX Exchange AI Trading — hunt the perfect trade with AI assistants"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Centralized trading
        </p>

        <h1 className="content-headline">LCX Exchange AI Trading (MCP Server)</h1>

        <p className="content-lead">
          Natural language cryptocurrency trading through AI assistants
          connected to the exchange.
        </p>

        <div className="content-body">
          <p>
            LCX AI Trading connects compatible AI applications to LCX Exchange
            using the Model Context Protocol (MCP). Users can request market
            analysis, retrieve balances, inspect order books, and manage
            cryptocurrency orders through conversational instructions. The
            open-source integration exposes 17 tools and supports both
            interactive trading and developer-built automated trading agents,
            subject to API permissions and applicable account access.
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
          <strong>Relevance.</strong> Makes LCX Exchange accessible to AI-native
          traders and enables developers to build automated trading applications
          using exchange infrastructure.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href="https://lcx.com/en/ai-trading"
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Open AI Trading
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}