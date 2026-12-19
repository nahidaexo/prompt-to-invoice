"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { pricingStyles as s, pricingCardStyles as c } from "@/assets/dummyStyles";
import { SignedIn, SignedOut, useAuth } from "@/context/AuthContext";
import API_BASE from "@/lib/apiBase";

const Check = () => (
  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
    <path d="M4 12.5 9 17l11-11" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PricingCard = ({
  planKey,
  title,
  price,
  period,
  description,
  features = [],
  isPopular = false,
  isAnnual = false,
  delay = 0,
  onCtaClick,
}) => (
  <div
    className={`${c.card} ${isPopular ? c.cardPopular : c.cardRegular}`}
    style={{ transitionDelay: `${delay}ms` }}
  >
    {isPopular && (
      <div className={c.popularBadge}>
        <span className={c.popularBadgeContent}>Recommended</span>
      </div>
    )}

    <div className={c.content}>
      <div className={c.header}>
        <h3 className={`${c.title} ${isPopular ? c.titlePopular : c.titleRegular}`}>
          {title}
        </h3>
        <p className={c.description}>{description}</p>
      </div>

      <div className={c.priceContainer}>
        <div className={c.priceWrapper}>
          <span className={`${c.price} ${isPopular ? c.pricePopular : c.priceRegular}`}>
            {price}
          </span>
          {period && <span className={c.period}>/ {period}</span>}
        </div>
        {isAnnual && (
          <span className={c.annualBadge}>billed yearly, save 20%</span>
        )}
      </div>

      <ul className={c.featuresList}>
        {features.map((feature) => (
          <li key={feature} className={c.featureItem}>
            <span
              className={`${c.featureIcon} ${
                isPopular ? c.featureIconPopular : c.featureIconRegular
              }`}
            >
              <Check />
            </span>
            <span className={c.featureText}>{feature}</span>
          </li>
        ))}
      </ul>

      <SignedIn>
        <button
          type="button"
          onClick={() => onCtaClick && onCtaClick({ title, planKey, isPopular, isAnnual })}
          className={`${c.ctaButton} ${
            isPopular ? c.ctaButtonPopular : c.ctaButtonRegular
          }`}
        >
          {isPopular ? "Choose Professional" : `Choose ${title}`}
        </button>
      </SignedIn>

      <SignedOut>
        <button
          type="button"
          onClick={() =>
            onCtaClick &&
            onCtaClick(
              { title, planKey, isPopular, isAnnual },
              { openSignInFallback: true }
            )
          }
          className={`${c.ctaButton} ${c.ctaButtonRegular}`}
        >
          Sign in to choose
        </button>
      </SignedOut>
    </div>
  </div>
);

const Pricing = () => {
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  const { isSignedIn, getToken } = useAuth();
  const router = useRouter();

  const plans = {
    monthly: [
      {
        key: "starter",
        title: "Starter",
        price: "Free",
        period: "forever",
        description: "Freelancers sending their first invoices",
        features: [
          "Up to 5 invoices a month",
          "1 business profile",
          "AI invoice generation",
          "USD / EUR multi-currency",
          "Standard templates",
          "PDF export",
        ],
        isPopular: false,
      },
      {
        key: "professional",
        title: "Professional",
        price: "$15",
        period: "month",
        description: "One-person businesses billing regularly",
        features: [
          "Unlimited invoices",
          "AI generation",
          "Branded templates",
          "Dashboard analytics",
          "1 business profile",
          "Priority email support",
        ],
        isPopular: true,
      },
      {
        key: "business",
        title: "Business",
        price: "$39",
        period: "month",
        description: "Agencies billing for several clients",
        features: [
          "Everything in Professional",
          "Multiple business profiles",
          "Up to 5 team seats",
          "Advanced reporting",
          "Priority support",
        ],
        isPopular: false,
      },
    ],
    annual: [
      {
        key: "starter",
        title: "Starter",
        price: "Free",
        period: "forever",
        description: "Freelancers sending their first invoices",
        features: [
          "Up to 5 invoices a month",
          "1 business profile",
          "AI invoice generation",
          "USD / EUR multi-currency",
          "Standard templates",
          "PDF export",
        ],
        isPopular: false,
        isAnnual: false,
      },
      {
        key: "professional",
        title: "Professional",
        price: "$12",
        period: "month",
        description: "One-person businesses billing regularly",
        features: [
          "Unlimited invoices",
          "AI generation",
          "Branded templates",
          "Dashboard analytics",
          "1 business profile",
          "Priority email support",
        ],
        isPopular: true,
        isAnnual: true,
      },
      {
        key: "business",
        title: "Business",
        price: "$31",
        period: "month",
        description: "Agencies billing for several clients",
        features: [
          "Everything in Professional",
          "Multiple business profiles",
          "Up to 5 team seats",
          "Advanced reporting",
          "Priority support",
        ],
        isPopular: false,
        isAnnual: true,
      },
    ],
  };

  const currentPlans = plans[billingPeriod];

  const changePlan = useCallback(
    async (planKey) => {
      try {
        const token =
          typeof getToken === "function"
            ? await getToken().catch(() => null)
            : null;
        const res = await fetch(`${API_BASE}/api/subscription/change`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ plan: planKey, billingCycle: billingPeriod }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || `Failed (${res.status})`);
        }
        alert(json.message || "Plan updated.");
        router.push("/app/billing");
      } catch (err) {
        alert(err?.message || "Could not change plan. Please try again.");
      }
    },
    [getToken, billingPeriod, router]
  );

  function handleCtaClick(planMeta, flags = {}) {
    if (flags.openSignInFallback || !isSignedIn) {
      router.push(`/login?from=${encodeURIComponent("/app/billing")}`);
      return;
    }
    const key =
      (planMeta && planMeta.planKey) ||
      String(planMeta?.title || "").toLowerCase();
    changePlan(key);
  }

  return (
    <section id="pricing" className={s.section}>
      <div className={s.container}>
        <div className={s.headerContainer}>
          <div>
            <h2 className={s.title}>Priced per business, not per invoice.</h2>
            <p className={s.description}>
              Start on the free plan and stay there as long as it fits. No
              setup fee, no charge for clients or currency.
            </p>
          </div>

          <div className={s.billingToggle}>
            <button
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              className={`${s.billingButton} ${
                billingPeriod === "monthly"
                  ? s.billingButtonActive
                  : s.billingButtonInactive
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingPeriod("annual")}
              className={`${s.billingButton} ${
                billingPeriod === "annual"
                  ? s.billingButtonActive
                  : s.billingButtonInactive
              }`}
            >
              Yearly
              <span className={s.billingBadge}>-20%</span>
            </button>
          </div>
        </div>

        <div className={s.grid}>
          {currentPlans.map((plan, index) => {
            const { key, ...rest } = plan;
            return (
              <PricingCard
                key={key}
                planKey={key}
                {...rest}
                delay={index * 60}
                onCtaClick={handleCtaClick}
              />
            );
          })}
        </div>

        <div className={s.enterpriseRow}>
          <div>
            <h3 className={s.enterpriseTitle}>Enterprise</h3>
            <p className={s.enterpriseCopy}>
              Unlimited seats, API access, custom integrations and a signed
              service agreement.
            </p>
          </div>
          <a href="mailto:sales@prompttoinvoice.com" className="text-[13.5px] font-semibold text-ink underline decoration-brand/40 decoration-1 underline-offset-4 transition hover:decoration-brand">
            Talk to sales
          </a>
        </div>

        <div className={s.additionalInfo}>
          <div className={s.featuresCard}>
            <h3 className={s.featuresTitle}>Included on every plan</h3>
            <div className={s.featuresGrid}>
              {[
                "Secure cloud storage",
                "Works on phone and desktop",
                "Automatic backups",
                "Email notifications",
                "Multi-currency support",
                "Tax calculation",
              ].map((feature) => (
                <div key={feature} className={s.featureItem}>
                  <span className={s.featureDot} aria-hidden="true" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={s.faqCta}>
          <p className={s.faqText}>
            Not sure which plan fits how you bill?{" "}
            <a href="mailto:sales@prompttoinvoice.com" className={s.contactLink}>
              Ask us
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
