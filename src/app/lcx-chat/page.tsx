import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

/** Set when the public LCX Chat URL is available. */
const LCX_CHAT_URL = "#";

export const metadata: Metadata = {
  title: "LCX Chat",
  description:
    "LCX AI Labs’ conversational AI for live markets, crypto, stocks, charts, and sourced research.",
  alternates: { canonical: "/lcx-chat" },
  openGraph: {
    title: "LCX Chat | LCX AI Labs",
    description:
      "Ask in plain language. Get live markets, charts, and sourced research in one conversation — built for humans and AI agents.",
    url: "/lcx-chat",
  },
};

const WHO_IT_IS_FOR = [
  {
    title: "Traders and investors.",
    body: "A price, a chart, and a clear bias — not a wall of noise.",
  },
  {
    title: "Researchers.",
    body: "Papers, news, social posts, and a written brief in one thread.",
  },
  {
    title: "Everyday users.",
    body: "Weather, flights, places, movies, or a simple explanation in the same chat.",
  },
  {
    title: "Teams and builders.",
    body: "An embeddable assistant on your site, or research that runs on a schedule.",
  },
] as const;

const HOW_IT_WORKS = [
  {
    title: "Ask in your own words.",
    body: "Plain-language questions are enough — no finance jargon required.",
  },
  {
    title: "Pick a mode when you want a specialist.",
    body: "Stocks, Crypto, Technical Analysis, Stock Finder, Agent Thor, X, YouTube, and more.",
  },
  {
    title: "Get a reply with evidence.",
    body: "Live prices, charts, indicators, papers, posts, or maps — not just a paragraph.",
  },
  {
    title: "Keep going.",
    body: "Follow-ups stay in the same chat. Copy, share, listen, or attach images and PDFs.",
  },
] as const;

const MARKETS_AND_ANALYSIS = [
  {
    title: "Stocks and crypto.",
    body: "Live tickers, charts, conversions, and coin or token research with market stats.",
  },
  {
    title: "Technical analysis.",
    body: "Type / to choose indicators. LCX Chat fetches price history, computes them, and explains bias and invalidation on daily and weekly timeframes.",
  },
  {
    title: "Stock Finder.",
    body: "Describe intent in English — LCX Chat screens and ranks US and Indian names with a table of why each match fit.",
  },
  {
    title: "Web and extreme research.",
    body: "Grounded answers with sources, or multi-source structured briefs when you need full round-ups.",
  },
  {
    title: "Agent Thor.",
    body: "A research agent that mixes web search with live stock and crypto data in one investigation.",
  },
] as const;

const RESEARCH_MODES = [
  {
    title: "X (Twitter), Reddit, and academic.",
    body: "Narratives on X, community discussion on Reddit, and peer-reviewed papers in one product.",
  },
  {
    title: "YouTube.",
    body: "Find videos and search inside transcripts — not only titles.",
  },
  {
    title: "Memory.",
    body: "With an account, save facts you choose and reuse them in later chats.",
  },
  {
    title: "Connectors (Pro).",
    body: "Ask across Google Drive and Notion today; OneDrive is on the way.",
  },
  {
    title: "Prediction markets.",
    body: "Search Polymarket and Kalshi for event odds as the public experience expands.",
  },
  {
    title: "Everyday helpers.",
    body: "Links, translation, weather, maps, nearby places, flights, movies, and small code plots beside market tools.",
  },
] as const;

const WORKSPACE = [
  {
    title: "Conversations.",
    body: "Full history, suggested follow-ups, editable messages, private or shareable threads.",
  },
  {
    title: "Voice and files.",
    body: "Speech to text, text to speech, and image or PDF attachments (PDF analysis on Pro).",
  },
  {
    title: "Personalization.",
    body: "Custom instructions, model choice, light or dark theme, and account settings.",
  },
  {
    title: "LCX Lookout (Pro).",
    body: "Schedule a question once — daily, weekly, or monthly — and get written results by email.",
  },
  {
    title: "Embeddable page assistant.",
    body: "Sites add an Ask AI control so visitors question the page they are on, on-brand for LCX.",
  },
] as const;

function FeatureList({ items }: { items: ReadonlyArray<{ title: string; body: string }> }) {
  return (
    <ul className="content-list">
      {items.map((item) => (
        <li key={item.title}>
          <strong>{item.title}</strong>
          {item.body}
        </li>
      ))}
    </ul>
  );
}

export default function LcxChatPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-chat-hero.jpg"
            alt="LCX Chat — conversational AI for markets and research"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Conversational AI
        </p>

        <h1 className="content-headline">LCX Chat</h1>

        <p className="content-lead">
          Intelligent finance you can ask for — plain-language questions, live
          markets, charts, and sourced research in one conversation.
        </p>

        <div className="content-body">
          <p>
            LCX Chat is the conversational AI product from LCX AI Labs — the AI
            innovation unit of LCX. You do not need five tabs, copied charts, or
            specialist vocabulary. You type or speak; LCX Chat searches, reads,
            charts, and explains. It is not a generic chatbot that only recalls
            training data: it looks things up, pulls live market data, and shows
            its work with charts, tables, links, and sources.
          </p>
          <p>
            A live market ticker sits at the top of chat while you research.
            Modes turn one conversation into a specialist toolkit — from crypto
            candles and computed technical analysis to deep web briefs and agent
            workflows. LCX Chat is built for humans today and designed to sit
            beside MCP-style access, PayAgent, Liberty, and other LCX AI Labs
            infrastructure as autonomous finance grows.
          </p>
        </div>

        <h2 className="content-section-title">Who it is for</h2>
        <FeatureList items={WHO_IT_IS_FOR} />

        <h2 className="content-section-title">How it works</h2>
        <FeatureList items={HOW_IT_WORKS} />

        <h2 className="content-section-title">Markets and analysis</h2>
        <FeatureList items={MARKETS_AND_ANALYSIS} />

        <h2 className="content-section-title">Research modes and data</h2>
        <FeatureList items={RESEARCH_MODES} />

        <h2 className="content-section-title">Your workspace</h2>
        <FeatureList items={WORKSPACE} />

        <h2 className="content-section-title">Plans</h2>
        <div className="content-body content-body--tight">
          <p>
            <strong>Free</strong> includes a limited daily search allowance, core
            models, and chat history. Sign in to keep history and unlock features
            such as Extreme research and Memory.
          </p>
          <p>
            <strong>LCX Pro</strong> adds unlimited searches, all models, PDF
            analysis, LCX Lookout scheduled research, Connectors (Google Drive
            and Notion), and priority support. Student pricing may apply for
            eligible emails.
          </p>
        </div>

        <h2 className="content-section-title">Direction</h2>
        <div className="content-body content-body--tight">
          <p>
            LCX Chat is the first surface of a wider LCX AI Labs stack: richer
            prediction-market and on-chain context, swap-aware answers alongside
            research, Agent Loky and stronger multi-step agents, flagship models
            in the picker, and embeds so chat quality appears across LCX.com,
            Liberty, and partner products.
          </p>
        </div>

        <p className="content-callout">
          <strong>Relevance.</strong> Gives LCX a conversational surface for
          intelligent finance — where human users and autonomous agents discover
          markets, research, and LCX infrastructure in plain language.
        </p>

        <p className="content-callout mt-4">
          <strong>Note.</strong> LCX Chat is a research and information tool. It
          can show data, charts, and clearly labeled views; it is not a substitute
          for licensed financial advice. Use your own judgment and risk rules
          before any decision.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a href={LCX_CHAT_URL} className="cta cta-secondary">
            Open LCX Chat
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}