"use client";

import React from "react";
import { kpiCardStyles as s } from "@/assets/dummyStyles";

// A figure from the account's ledger. Deliberately no icon tile and no
// period-over-period percentage: the dashboard has no history to compare
// against, so a trend badge would be invented.
const KpiCard = ({ title, value, hint, className = "" }) => {
  return (
    <div className={`${s.cardContainer} ${className}`}>
      <div className={s.label}>{title}</div>
      <div className={s.value}>{value}</div>
      {hint && <div className={s.hint}>{hint}</div>}
    </div>
  );
};

export default KpiCard;
