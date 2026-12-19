// Central subscription plan configuration (self-managed billing, no Stripe).
// Four tiers matching the product overview:
//   Starter (Free) / Professional ($15) / Business ($39) / Enterprise (Custom)
//
// `Infinity` means "no limit" for that resource on that tier.

export const PLAN_KEYS = ["starter", "professional", "business", "enterprise"];

export const PLAN_ORDER = { starter: 0, professional: 1, business: 2, enterprise: 3 };

export const PLANS = {
  starter: {
    key: "starter",
    name: "Starter",
    tagline: "Freelancers & solo founders",
    priceMonthly: 0,
    priceAnnual: 0, // effective monthly price when billed annually
    custom: false,
    limits: {
      invoicesPerMonth: 5,
      businessProfiles: 1,
      teamSeats: 1, // owner only
      aiGeneration: true,
      customBranding: false,
      advancedReporting: false,
      apiAccess: false,
      prioritySupport: false,
    },
    features: [
      "Up to 5 invoices / month",
      "1 business profile",
      "AI invoice generation",
      "USD / EUR multi-currency",
      "Standard templates",
      "PDF export",
    ],
  },
  professional: {
    key: "professional",
    name: "Professional",
    tagline: "Growing small businesses",
    priceMonthly: 15,
    priceAnnual: 12,
    custom: false,
    limits: {
      invoicesPerMonth: Infinity,
      businessProfiles: 1,
      teamSeats: 1,
      aiGeneration: true,
      customBranding: true,
      advancedReporting: false,
      apiAccess: false,
      prioritySupport: false,
    },
    features: [
      "Unlimited invoices",
      "AI generation",
      "Branded templates (logo / stamp / signature)",
      "Dashboard analytics",
      "1 business profile",
      "Priority email support",
    ],
  },
  business: {
    key: "business",
    name: "Business",
    tagline: "Agencies & multi-client teams",
    priceMonthly: 39,
    priceAnnual: 31,
    custom: false,
    limits: {
      invoicesPerMonth: Infinity,
      businessProfiles: Infinity,
      teamSeats: 5,
      aiGeneration: true,
      customBranding: true,
      advancedReporting: true,
      apiAccess: false,
      prioritySupport: true,
    },
    features: [
      "Everything in Professional",
      "Multiple business profiles",
      "Up to 5 team seats",
      "Advanced reporting",
      "Priority support",
    ],
  },
  enterprise: {
    key: "enterprise",
    name: "Enterprise",
    tagline: "High-volume organizations",
    priceMonthly: null, // custom pricing
    priceAnnual: null,
    custom: true,
    limits: {
      invoicesPerMonth: Infinity,
      businessProfiles: Infinity,
      teamSeats: Infinity,
      aiGeneration: true,
      customBranding: true,
      advancedReporting: true,
      apiAccess: true,
      prioritySupport: true,
    },
    features: [
      "Everything in Business",
      "Unlimited team members",
      "API access",
      "Custom integrations",
      "SLA guarantee",
      "Dedicated onboarding",
    ],
  },
};

export function getPlan(planKey) {
  return PLANS[planKey] || PLANS.starter;
}

export function normalizePlanKey(planKey) {
  return PLANS[planKey] ? planKey : "starter";
}

export function normalizeBillingCycle(cycle) {
  return cycle === "annual" ? "annual" : "monthly";
}

// Effective price for a plan under a billing cycle. Enterprise is custom (null).
export function priceFor(planKey, cycle) {
  const plan = getPlan(planKey);
  if (plan.custom) return null;
  return cycle === "annual" ? plan.priceAnnual : plan.priceMonthly;
}

// Public shape returned to the client.
export function publicPlan(planKey, cycle = "monthly") {
  const plan = getPlan(planKey);
  return {
    key: plan.key,
    name: plan.name,
    tagline: plan.tagline,
    custom: plan.custom,
    billingCycle: cycle,
    price: priceFor(planKey, cycle),
    priceMonthly: plan.priceMonthly,
    priceAnnual: plan.priceAnnual,
    limits: plan.limits,
    features: plan.features,
  };
}

export function publicPlans() {
  return PLAN_KEYS.map((k) => publicPlan(k, "monthly"));
}