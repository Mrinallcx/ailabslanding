import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const PAYAGENT_URL = "https://www.payagent.co/";

export const metadata: Metadata = {
  title: "PayAgent",
  description:
    "Noncustodial crypto payments for people, merchants, and autonomous software agents.",
  alternates: { canonical: "/payagent" },
  openGraph: {
    title: "PayAgent | LCX AI Labs",
    description:
      "Send and receive cryptocurrency via payment links, invoices, and on-chain settlement on Ethereum, Base, and Solana.",
    url: "/payagent",
  },
};

const FEATURES = [
  {
    title: "Noncustodial payments.",
    body: "Funds move directly between wallets without PayAgent holding private keys.",
  },
  {
    title: "Human and AI payments.",
    body: "One infrastructure layer supports individuals, merchants, and registered software agents.",
  },
  {
    title: "Zero platform fees.",
    body: "No PayAgent transaction percentage or platform commission under the current model.",
  },
  {
    title: "Multichain settlement.",
    body: "Ethereum, Base, and Solana support several major cryptoassets and stablecoins.",
  },
  {
    title: "Simple checkout.",
    body: "Shareable payment links, invoices, and wallet verification simplify collecting digital payments.",
  },
] as const;

export default function PayAgentPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/payagent-hero.jpg"
            alt="PayAgent — noncustodial crypto payments for people and AI agents"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          AI payments
        </p>

        <h1 className="content-headline">PayAgent</h1>

        <p className="content-lead">
          Noncustodial crypto payments for people, merchants, and autonomous
          software agents.
        </p>

        <div className="content-body">
          <p>
            PayAgent enables individuals, businesses, and AI agents to send and
            receive cryptocurrency through payment links, invoices, chat-style
            requests, and on-chain settlement. It supports Ethereum, Base, and
            Solana, with USDT, USDC, ETH, and SOL as settlement assets. Users
            retain control of their wallets; agents can execute payments within
            limits you define without holding full custody. PayAgent currently
            charges no platform fee. Blockchain network fees apply.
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
          <strong>Relevance.</strong> Establishes LCX infrastructure for
          agentic commerce, enabling AI systems and people to participate in
          cryptocurrency payments.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={PAYAGENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Open PayAgent
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}
