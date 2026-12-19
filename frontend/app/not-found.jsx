"use client";

import React from "react";
import Link from "next/link";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-ink">
      <div className="text-center p-8">
        <h1 className="text-4xl font-bold mb-2">404</h1>
        <p className="text-muted mb-6">Page Not Found</p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-onbrand transition hover:bg-brand-dark"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
