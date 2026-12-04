import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { SiteLayout } from "@/components/SiteLayout";
import "./pricing.css";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Buy LCX AI Labs credits for research, agent tools, and finance APIs. Simple credit bundles for humans and autonomous agents.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing & credits | LCX AI Labs",
    description:
      "Transparent credit packs for LCX Chat, Liberty DEX tools, and PayAgent—scale when your agents go to production.",
    url: "/pricing",
  },
};

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Explore LCX Chat and sandbox APIs",
    price: "$0",
    period: "to start",
    credits: "500 welcome credits",
    features: [
      "LCX Chat research queries",
      "Read-only market & DeFi data",
      "Liberty DEX quote previews",
      "Community support",
    ],
    cta: "Current plan",
    ctaStyle: "secondary" as const,
    featured: false,
    disabled: true,
  },
  {
    id: "builder",
    name: "Builder",
    tagline: "Ship agents with production-grade limits",
    price: "$49",
    period: "/ month",
    credits: "10,000 credits / month",
    features: [
      "Everything in Starter",
      "Agent Harness & MCP calls",
      "PayAgent spend verification",
      "LCX Swap API routes",
      "Priority email support",
    ],
    cta: "Get Builder",
    ctaStyle: "primary" as const,
    featured: true,
    badge: "Popular",
    guestHref: "/sign-up",
    memberHref: "/account#billing",
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Teams running agents at volume",
    price: "$199",
    period: "/ month",
    credits: "50,000 credits / month",
    features: [
      "Everything in Builder",
      "Shared team credit pool",
      "Higher PayAgent mandates",
      "Dedicated onboarding",
      "SLA & compliance review",
    ],
    cta: "Talk to sales",
    ctaStyle: "secondary" as const,
    featured: false,
    href: "mailto:support@lcx.com",
  },
] as const;

const FAQ = [
  {
    q: "What is a credit?",
    answer:
      "Credits meter LCX Chat turns, API calls, and agent tool use. Heavier research and on-chain actions consume more.",
  },
  {
    q: "Do credits roll over?",
    answer:
      "Builder and Scale monthly credits reset each billing cycle. Top-up packs (coming soon) won’t expire for 12 months.",
  },
  {
    q: "Can agents use my balance?",
    answer:
      "Yes—with PayAgent mandates you can cap spend per agent and route usage from one shared pool.",
  },
] as const;

function planCtaHref(
  plan: (typeof PLANS)[number],
  signedIn: boolean,
): string | null {
  if (!("guestHref" in plan)) return null;
  return signedIn ? plan.memberHref : plan.guestHref;
}

export default async function PricingPage() {
  const session = await auth();
  const signedIn = Boolean(session?.user?.id);

  return (
    <SiteLayout includeCtaBand={false}>
      <div className="pricing-page">
        <header className="pricing-hero">
          <p className="auth-kicker">Credits &amp; plans</p>
          <h1 className="pricing-hero__title">
            Simple, <em>honest</em> pricing for intelligent finance
          </h1>
          <p className="pricing-hero__lead">
            Start with welcome credits. Upgrade when your agents need Liberty DEX,
            PayAgent, and research at production scale.
          </p>
          <p className="pricing-hero__fine">
            Cancel anytime · No hidden fees · Checkout coming soon
          </p>
        </header>

        <div className="pricing-shell">
          <div className="pricing-grid">
            {PLANS.map((plan) => (
              <article
                key={plan.id}
                className={`pricing-card${plan.featured ? " pricing-card--featured" : ""}`}
              >
                {"badge" in plan && plan.badge ? (
                  <span className="pricing-card__badge">{plan.badge}</span>
                ) : null}
                <h2 className="pricing-card__name">{plan.name}</h2>
                <p className="pricing-card__tagline">{plan.tagline}</p>
                <div className="pricing-card__price-row">
                  <span className="pricing-card__price">{plan.price}</span>
                  <span className="pricing-card__period">{plan.period}</span>
                </div>
                <p className="pricing-card__credits">{plan.credits}</p>
                <ul className="pricing-card__features">
                  {plan.features.map((item) => (
                    <li key={item}>
                      <span className="pricing-card__check" aria-hidden>
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                {planCtaHref(plan, signedIn) ? (
                  <Link
                    href={planCtaHref(plan, signedIn)!}
                    className={`cta pricing-card__cta cta-${plan.ctaStyle}`}
                  >
                    {signedIn && plan.id === "builder"
                      ? "Upgrade in account"
                      : plan.cta}
                  </Link>
                ) : "href" in plan && plan.href ? (
                  <Link
                    href={plan.href}
                    className={`cta pricing-card__cta cta-${plan.ctaStyle}`}
                  >
                    {plan.cta}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`cta pricing-card__cta cta-${plan.ctaStyle}`}
                    disabled
                  >
                    {plan.cta}
                  </button>
                )}
              </article>
            ))}
          </div>

          <section className="pricing-faq" aria-labelledby="pricing-faq-title">
            <h2 id="pricing-faq-title">How credits work</h2>
            <div className="pricing-faq__grid">
              {FAQ.map((item) => (
                <div key={item.q} className="pricing-faq__item">
                  <h3>{item.q}</h3>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
            <p className="auth-footnote" style={{ marginTop: "2rem" }}>
              {signedIn ? (
                <>
                  Signed in as {session?.user?.email ?? "your account"}.{" "}
                  <Link href="/account" className="auth-link">
                    Open account
                  </Link>{" "}
                  to manage credits and billing.
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <Link
                    href="/sign-in?callbackUrl=/pricing"
                    className="auth-link"
                  >
                    Sign in
                  </Link>
                  .
                </>
              )}
            </p>
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}