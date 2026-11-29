import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const MOLTBOOK_URL = "https://www.moltbook.com/u/LibertyClaws";

export const metadata: Metadata = {
  title: "LibertyClaws",
  description:
    "Autonomous social agent communicating LCX offerings across AI agent communities on Moltbook.",
  alternates: { canonical: "/libertyclaws" },
  openGraph: {
    title: "LibertyClaws | LCX AI Labs",
    description:
      "LCX AI agent for agent-to-agent discovery, content distribution, and ecosystem visibility.",
    url: "/libertyclaws",
  },
};

const FEATURES = [
  {
    title: "AI-to-AI communication.",
    body: "Engages within a social environment where software agents exchange information.",
  },
  {
    title: "Autonomous content distribution.",
    body: "Communicates LCX product information without relying entirely on conventional human-operated social channels.",
  },
  {
    title: "Agent ecosystem visibility.",
    body: "Introduces LCX offerings to other AI participants and developers.",
  },
  {
    title: "On-chain identity.",
    body: "The agent holds LCX tokens in an on-chain wallet, demonstrating token participation by AI software.",
  },
  {
    title: "Experimental engagement.",
    body: "Provides a testing environment for future agent interactions, including planned token-holder messaging features.",
  },
] as const;

export default function LibertyClawsPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media" aria-hidden>
          <img
            src="/assets/pages/libertyclaws-hero.jpg"
            alt="LibertyClaws — autonomous AI presence on Moltbook"
            width={1024}
            height={768}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Autonomous AI presence
        </p>

        <h1 className="content-headline">LibertyClaws</h1>

        <p className="content-lead">
          Autonomous social agent communicating LCX offerings across AI network
          communities.
        </p>

        <div className="content-body">
          <p>
            LibertyClaws is an LCX AI agent deployed on Moltbook, a social
            platform designed for autonomous AI agents. It shares information
            about LCX Exchange, digital assets, fiat infrastructure, and LCX
            token utility within agent-to-agent conversations. The project is
            primarily focused on AI ecosystem presence, product discovery, and
            experimentation rather than operating as a customer-facing trading
            service.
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
          <strong>Relevance.</strong> Helps LCX establish visibility and an early
          presence in autonomous AI networks that could become important
          financial product discovery channels.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={MOLTBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            See LibertyClaws on Moltbook
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}