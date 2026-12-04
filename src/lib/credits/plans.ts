export type CreditPlanId = "builder" | "scale";

export type CreditPlan = {
  id: CreditPlanId;
  name: string;
  tagline: string;
  usdLabel: string;
  credits: number;
  /** Human-readable LCX amount (18 decimals on-chain). */
  lcxPrice: string;
  featured?: boolean;
  badge?: string;
};

/** Paid packs — Starter welcome credits granted on wallet verify. */
export const PAID_CREDIT_PLANS: CreditPlan[] = [
  {
    id: "builder",
    name: "Builder",
    tagline: "Ship agents with production-grade limits",
    usdLabel: "$49 / month equivalent",
    credits: 10_000,
    lcxPrice: process.env.NEXT_PUBLIC_LCX_PRICE_BUILDER ?? "100",
    featured: true,
    badge: "Popular",
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Teams running agents at volume",
    usdLabel: "$199 / month equivalent",
    credits: 50_000,
    lcxPrice: process.env.NEXT_PUBLIC_LCX_PRICE_SCALE ?? "400",
  },
];

export const WELCOME_CREDITS = 500;

export const PLAN_TIER_RANK: Record<string, number> = {
  none: 0,
  welcome: 1,
  builder: 2,
  scale: 3,
};

export function getCreditPlan(id: string) {
  return PAID_CREDIT_PLANS.find((plan) => plan.id === id);
}

export function plansToUpgrade(currentTier: string) {
  const rank = PLAN_TIER_RANK[currentTier] ?? 0;
  return PAID_CREDIT_PLANS.filter(
    (plan) => (PLAN_TIER_RANK[plan.id] ?? 0) > rank,
  );
}

export function formatCredits(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function planDisplayName(tier: string) {
  if (tier === "scale") return "Scale";
  if (tier === "builder") return "Builder";
  if (tier === "welcome") return "Starter";
  return "Free";
}