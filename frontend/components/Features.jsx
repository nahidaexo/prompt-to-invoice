"use client";

import React from "react";
import { featuresStyles as s } from "@/assets/dummyStyles";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const icons = {
  parse: (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M4 6h16M4 12h10M4 18h6" />
    </svg>
  ),
  remind: (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M3 7l9 6 9-6" />
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
    </svg>
  ),
  export: (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden="true">
      <path d="M14 3H6a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V8.5z" />
      <path d="M14 3v5.5h5.5M9 14h6M9 17.5h4" />
    </svg>
  ),
};

const features = [
  {
    title: "Freeform in, formatted out",
    desc: "Paste the note you would normally send a client — two hours of consulting, hosting, the site build. Names, quantities and prices come back as line items you can edit.",
    icon: icons.parse,
  },
  {
    title: "Reminders in your own voice",
    desc: "When an invoice runs late, generate the follow-up at the tone you choose: calm, firm, or final. Read it, copy it, send it from your own mailbox.",
    icon: icons.remind,
  },
  {
    title: "PDFs worth keeping",
    desc: "Every invoice exports on your letterhead — logo, stamp, signature, tax lines — sized to print correctly on A4 and Letter, ready for the client's bookkeeper.",
    icon: icons.export,
  },
];

const Features = () => {
  return (
    <section id="features" className={s.section}>
      <div className={s.container}>
        <div className={s.headerContainer}>
          <h2 className={s.title}>Built around the invoice, not a form.</h2>
          <p className={s.subtitle}>
            Most billing tools ask you to fill in twenty fields before you can
            send one page. This one starts where you already are: the sentence
            you were going to write anyway.
          </p>
        </div>

        <div className={s.featuresGrid}>
          {features.map((feature) => (
            <div key={feature.title} className={s.featureCard}>
              <div className={s.featureCardContent}>
                <span className={s.featureCardIconContainer}>
                  {feature.icon}
                </span>
                <h3 className={s.featureCardTitle}>{feature.title}</h3>
              </div>
              <p className={s.featureCardDescription}>{feature.desc}</p>
            </div>
          ))}
        </div>

        <div className={s.bottomCtaContainer}>
          <p className={s.bottomCtaCopy}>
            Bring the text you already have. You will see the finished invoice
            before anything leaves your account.
          </p>
          <a href="/signup" className={s.bottomCtaButton}>
            {s.bottomCtaButtonText}
          </a>
        </div>
      </div>
    </section>
  );
};

export default Features;
