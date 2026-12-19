"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { heroStyles as s } from "@/assets/dummyStyles";
import { SignedIn, SignedOut } from "@/context/AuthContext";

const Arrow = () => (
  <svg
    className={s.primaryButtonIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const invoiceItems = [
  { description: "Website design & build", amount: "$2,500.00" },
  { description: "Consultation, 2 hours", amount: "$300.00" },
  { description: "Hosting setup", amount: "$200.00" },
];

const capabilities = [
  { label: "Free to start", desc: "Five invoices a month, no card" },
  { label: "USD and EUR", desc: "Tax and currency handled" },
  { label: "Your letterhead", desc: "Logo, stamp and signature" },
];

const Hero = () => {
  const router = useRouter();

  return (
    <section className={s.section}>
      <div className={s.gridPattern} aria-hidden="true" />

      <div className={s.container}>
        <div className={s.grid}>
          <div className={s.content}>
            <div className={s.contentInner}>
              <p className={s.badge}>
                <span className={s.badgeDot} aria-hidden="true" />
                <span className={s.badgeText}>
                  Invoicing that starts from the work itself
                </span>
              </p>

              <h1 className={s.heading}>
                <span className={s.headingLine1}>Describe the work.</span>
                <span className={s.headingLine2}>Send the invoice.</span>
              </h1>

              <p className={s.description}>
                Write down what you did, for whom, and what it cost.
                PromptToInvoice sets it as a real invoice —{" "}
                <span className={s.descriptionHighlight}>
                  line items, tax and totals
                </span>{" "}
                — ready to send from the same screen.
              </p>

              <div className={s.ctaContainer}>
                <SignedIn>
                  <button
                    type="button"
                    onClick={() => router.push("/app/create-invoice")}
                    className={s.primaryButton}
                  >
                    Create an invoice
                    <Arrow />
                  </button>
                </SignedIn>
                <SignedOut>
                  <button
                    type="button"
                    onClick={() => router.push("/signup")}
                    className={s.primaryButton}
                  >
                    Start free
                    <Arrow />
                  </button>
                </SignedOut>

                <a href="#features" className={s.secondaryButton}>
                  See what it produces
                </a>
              </div>

              <p className={s.ctaNote}>
                No card required. Your first five invoices are free.
              </p>

              <div className={s.featuresGrid}>
                {capabilities.map((item) => (
                  <div key={item.label} className={s.featureItem}>
                    <span className={s.featureLabel}>{item.label}</span>
                    <span className={s.featureDesc}>{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={s.demoColumn}>
            <div className={s.demoContainer}>
              <div className={s.demoCard}>
                <div className={s.cardHeader}>
                  <div className={s.cardLogoContainer}>
                    <div className={s.cardLogo} aria-hidden="true">
                      NS
                    </div>
                    <div>
                      <div className={s.cardClientName}>Northline Studio</div>
                      <div className={s.cardClientGst}>VAT DE 312 889 04</div>
                    </div>
                  </div>

                  <div className={s.cardInvoiceInfo}>
                    <div className={s.cardInvoiceLabel}>Invoice</div>
                    <div className={s.cardInvoiceNumber}>#INV-0248</div>
                    <div className={s.cardDueDate}>Due 12 Jan 2026</div>
                    <div className={s.cardStatus}>Sent</div>
                  </div>
                </div>

                <div className={s.itemsHeader}>
                  <span>Description</span>
                  <span>Amount</span>
                </div>

                <div className={s.itemsContainer}>
                  {invoiceItems.map((item) => (
                    <div key={item.description} className={s.itemRow}>
                      <span className={s.itemDescription}>
                        {item.description}
                      </span>
                      <span className={s.itemAmount}>{item.amount}</span>
                    </div>
                  ))}
                </div>

                <div className={s.calculationContainer}>
                  <div className={s.calculationRow}>
                    <span className={s.calculationLabel}>Subtotal</span>
                    <span className={s.calculationValue}>$3,000.00</span>
                  </div>
                  <div className={s.calculationRow}>
                    <span className={s.calculationLabel}>VAT 19%</span>
                    <span className={s.calculationValue}>$570.00</span>
                  </div>
                  <div className={s.totalRow}>
                    <span className={s.totalLabel}>Total due</span>
                    <span className={s.totalValue}>$3,570.00</span>
                  </div>
                </div>

                <div className={s.stamp} aria-hidden="true">
                  Paid
                </div>
              </div>

              <div className={s.aiIndicator}>
                <div className={s.aiIndicatorContent}>
                  <span className={s.aiIndicatorDot} aria-hidden="true" />
                  <span>Written as</span>
                  <span className={s.aiIndicatorText}>
                    &quot;website 2,500, 2h consulting, hosting&quot;
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
