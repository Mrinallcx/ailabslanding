import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const DOCS_URL = "https://www.payagent.co/docs";

export const metadata: Metadata = {
  title: "PayAgent Merchant & AI Agent API",
  description:
    "Programmable payment verification and spending controls for registered autonomous agents.",
  alternates: { canonical: "/payagent-merchant-api" },
  openGraph: {
    title: "PayAgent Merchant & AI Agent API | LCX AI Labs",
    description:
      "Register agents, enforce spend policies, verify on-chain settlement, and integrate via REST, OpenAPI, and webhooks.",
    url: "/payagent-merchant-api",
  },
};

const FEATURES = [
  {
    title: "Agent onboarding.",
    body: "Register autonomous agents and associate their authorized cryptocurrency wallets with a merchant workspace.",
  },
  {
    title: "Configurable spending controls.",
    body: "Set maximum payments, daily and monthly caps, allowed assets, and supported networks.",
  },
  {
    title: "Human approval thresholds.",
    body: "Require authorization for transactions exceeding defined limits.",
  },
  {
    title: "Verified settlement.",
    body: "Confirm completed blockchain transactions through transaction hashes and receive webhook notifications.",
  },
  {
    title: "Developer integrations.",
    body: "REST endpoints, OpenAPI specifications, and optional WDK wallet integration simplify automation.",
  },
] as const;

export default function PayAgentMerchantApiPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/payagent-merchant-api-hero.jpg"
            alt="PayAgent Merchant & AI Agent API — agent commerce infrastructure"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Agent commerce
        </p>

        <h1 className="content-headline">PayAgent Merchant &amp; AI Agent API</h1>

        <p className="content-lead">
          Programmable payment verification and spending controls for registered
          autonomous agents.
        </p>

        <div className="content-body">
          <p>
            PayAgent Merchant &amp; AI Agent API allows developers to register
            AI agents, connect wallets, create payment requests, and record
            blockchain transactions through PayAgent&apos;s infrastructure.
            Businesses can enforce programmable policies governing tokens,
            networks, limits, and approval thresholds. The platform supports
            external wallet execution, on-chain verification, webhooks, audit
            records, and optional Tether WDK integration for compliant
            autonomous agent payment flows. Agent payment APIs require an active
            compliance policy and verify funds on-chain before recording
            settlement.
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
          <strong>Relevance.</strong> Provides financial control infrastructure
          for businesses deploying AI agents that need permissioned, auditable
          payment capabilities.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Read the API docs
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}
