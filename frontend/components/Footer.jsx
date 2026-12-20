"use client";

import React from "react";
import Link from "next/link";
import { footerStyles as s } from "@/assets/dummyStyles";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Dashboard", href: "/app/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create an account", href: "/signup" },
      { label: "Business profile", href: "/app/business" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Contact", href: "mailto:support@prompttoinvoice.com" },
    ],
  },
];

const Footer = () => {
  return (
    <footer className={s.footer}>
      <div className={s.container}>
        <div className={s.top}>
          <div className={s.brandColumn}>
            <Link href="/" className={s.brandLink}>
              <img src="/logo-icon.svg" alt="" className={s.brandImage} />
              <span className={s.brandName}>PromptToInvoice</span>
            </Link>
            <p className={s.brandCopy}>
              Invoices for people who would rather be doing the work. Write it
              once, send it properly.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className={s.columnTitle}>{column.title}</p>
              <div className={s.columnLinks}>
                {column.links.map((link) => (
                  <a key={link.label} href={link.href} className={s.columnLink}>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={s.bottom}>
          <p className={s.copyright}>
            &copy; {new Date().getFullYear()} PromptToInvoice — built by
            Riveen_Official
          </p>
          <div className={s.legalLinks}>
            <a href="/terms" className={s.legalLink}>
              Terms
            </a>
            <a href="/privacy" className={s.legalLink}>
              Privacy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
