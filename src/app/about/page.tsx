import type { Metadata } from "next";
import Link from "next/link";
import { SiteLayout } from "@/components/SiteLayout";
import "../content-page.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Pioneering the convergence of Artificial Intelligence, Superintelligence, blockchain, tokenization, and global financial markets.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | LCX AI Labs",
    description:
      "Building the future of intelligent finance through AI-native products and programmable financial infrastructure.",
    url: "/about",
  },
};

const BODY_PARAGRAPHS = [
  "The future of finance is intelligent, programmable, interconnected, and increasingly autonomous. Artificial Intelligence (AI) is fundamentally transforming how financial systems operate, how capital moves, and how value is created. As AI advances toward Superintelligence (SI), the convergence of machine intelligence, blockchain technology, and digital assets will unlock entirely new possibilities for the global economy.",
  "LCX is making this transformation a reality through a growing ecosystem of live AI-powered products and financial infrastructure spanning digital asset trading, decentralized finance (DeFi), tokenization, intelligent payments, autonomous AI agents, and programmable financial services.",
  "From AI-driven trading systems and global liquidity networks to autonomous payments, intelligent developer platforms, and next-generation financial infrastructure, LCX is building the technological foundation for a world where humans, businesses, AI agents, and increasingly intelligent systems interact seamlessly with money, assets, and global markets.",
  "Our ambition extends beyond today's Artificial Intelligence applications. We are building financial infrastructure designed for an era of advanced AI, autonomous economies, and the emergence of Superintelligence (SI).",
] as const;

export default function AboutPage() {
  return (
    <SiteLayout>
      <article className="content-page container-site w-full max-w-[42rem] pb-16 pt-28 md:pb-20 md:pt-36">
        <p className="content-eyebrow text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2323ff]">
          LCX AI Labs · About
        </p>

        <h1 className="content-headline">
          Building the Future of Intelligent Finance
        </h1>

        <p className="content-lead !font-normal">
          Pioneering the convergence of Artificial Intelligence (AI),
          Superintelligence (SI), blockchain, tokenization, and global financial
          markets.
        </p>

        <div className="content-body">
          {BODY_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>

        <section className="content-outro" aria-labelledby="about-closing">
          <p
            id="about-closing"
            className="content-closing border-l-[3px] border-[#2323ff] pl-4 text-[clamp(1.25rem,2.8vw,1.55rem)] leading-snug text-[#001b59]"
          >
            Innovation isn&apos;t just our vision. It&apos;s what we build.
          </p>
          <p className="mt-6 max-w-[34rem] text-pretty text-[15px] leading-relaxed text-foreground/70">
            LCX AI Labs is the dedicated innovation unit within LCX—designing
            AI-native trading, DeFi, payments, and agent infrastructure for
            humans and autonomous systems.
          </p>
          <div className="content-ctas flex flex-wrap gap-3">
            <Link href="/" className="cta cta-secondary">
              Explore products
            </Link>
            <Link href="#" className="cta cta-primary">
              Chat
            </Link>
          </div>
        </section>
      </article>
    </SiteLayout>
  );
}