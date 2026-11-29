import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const MCP_DOCS_URL = "https://dex.lcx.com/docs/mcp-server";

export const metadata: Metadata = {
  title: "LCX Liberty DEX Agent MCP",
  description:
    "Read-only AI tools providing live swap quotes, token prices, and chain discovery through LCX Liberty DEX liquidity.",
  alternates: { canonical: "/lcx-liberty-dex-agent-mcp" },
  openGraph: {
    title: "LCX Liberty DEX Agent MCP | LCX AI Labs",
    description:
      "MCP server for AI assistants to research DeFi routes and prices without signing transactions.",
    url: "/lcx-liberty-dex-agent-mcp",
  },
};

const FEATURES = [
  {
    title: "AI-native integration.",
    body: "Connect Claude, Cursor, and other MCP-compatible applications to DeFi market information.",
  },
  {
    title: "Five specialized tools.",
    body: "Access get_quote, search_tokens, get_price, list_chains, and get_my_usage.",
  },
  {
    title: "Live liquidity information.",
    body: "Retrieve routes and pricing based on LCX’s indexed blockchain liquidity.",
  },
  {
    title: "Hosted infrastructure.",
    body: "No local MCP server installation is necessary. Agents connect to LCX’s hosted endpoint.",
  },
  {
    title: "Read-only security.",
    body: "Agents can analyze and evaluate potential swaps without direct authority to sign or spend assets.",
  },
] as const;

export default function LcxLibertyDexAgentMcpPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-liberty-dex-agent-mcp-hero.jpg"
            alt="LCX Liberty DEX Agent MCP — AI DeFi intelligence"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          AI DeFi intelligence
        </p>

        <h1 className="content-headline">LCX Liberty DEX Agent MCP</h1>

        <p className="content-lead">
          Read-only AI tools providing live swap quotes and prices.
        </p>

        <div className="content-body">
          <p>
            The LCX Liberty DEX MCP server connects AI assistants directly to
            LCX&apos;s decentralized liquidity routing engine. AI agents can
            retrieve swap quotes, resolve token tickers, inspect live USD prices,
            and discover supported blockchain networks. Unlike the LCX Exchange
            trading MCP, this DEX interface is currently read-only and cannot
            create spending transactions or execute swaps.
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
          <strong>Relevance.</strong> Makes LCX liquidity discoverable and usable
          within AI-agent workflows while separating trade research from
          transaction execution.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={MCP_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Connect the MCP server
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}