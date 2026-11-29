import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

const LCX_OVERVIEW_URL =
  "https://lcx.com/en/what-is-lcx-ai-labs-the-innovation-unit-building-ai-powered-crypto-infrastructure";

export const metadata: Metadata = {
  title: "LCX AI Labs",
  description:
    "LCX innovation studio building autonomous financial tools and tokenization applications on LCX infrastructure.",
  alternates: { canonical: "/lcx-ai-labs" },
  openGraph: {
    title: "LCX AI Labs | LCX AI Labs",
    description:
      "The dedicated innovation unit developing AI-native cryptocurrency applications and autonomous financial services.",
    url: "/lcx-ai-labs",
  },
};

const FEATURES = [
  {
    title: "Dedicated AI development.",
    body: "Focuses on emerging financial products rather than incremental exchange feature development.",
  },
  {
    title: "Rapid prototyping.",
    body: "Uses AI-assisted development methods to build and test concepts efficiently.",
  },
  {
    title: "AI commerce infrastructure.",
    body: "Explores financial services designed for autonomous economic participants.",
  },
  {
    title: "Tokenization research.",
    body: "Works on potential AI applications involving real-world assets, market discovery, and blockchain workflows.",
  },
  {
    title: "LCX ecosystem integration.",
    body: "Designs applications intended to expand LCX infrastructure utilization and potential token utility.",
  },
] as const;

export default function LcxAiLabsPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <div className="content-hero__media content-hero__media--wide" aria-hidden>
          <img
            src="/assets/pages/lcx-ai-labs-hero.jpg"
            alt="LCX AI Labs — innovation and intelligent finance"
            width={1024}
            height={512}
            loading="eager"
            decoding="async"
          />
        </div>

        <p className="content-eyebrow mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          Innovation
        </p>

        <h1 className="content-headline">LCX AI Labs</h1>

        <p className="content-lead">
          LCX innovation studio building autonomous financial tools and
          tokenization applications.
        </p>

        <div className="content-body">
          <p>
            LCX AI Labs is the dedicated innovation unit responsible for
            developing AI-native cryptocurrency applications and experimenting
            with autonomous financial services. Its published work spans AI
            payments, agent ecosystems, tokenization applications, real-world
            asset analytics concepts, and rapid AI-assisted software development.
            LCX has reported exploring over 50 product ideas and developing more
            than 10 MVP prototypes, although not all prototypes are public
            products.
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
          <strong>Relevance.</strong> Serves as the innovation engine connecting
          LCX Exchange, DeFi, tokenization, and autonomous AI financial
          applications.
        </p>

        <div className="content-ctas flex flex-wrap gap-3">
          <a
            href={LCX_OVERVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta cta-secondary"
          >
            Read the LCX AI Labs overview
          </a>
          <Link href="/#showcase" className="cta cta-primary">
            Explore products
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}