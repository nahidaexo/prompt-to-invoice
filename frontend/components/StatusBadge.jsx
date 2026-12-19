"use client";

import React from "react";

// Status is a document stamp, not a notification: square corners, mono type,
// one dot of colour. No gradients, no hover scale, no pulse.
const statusConfig = {
  paid: {
    label: "Paid",
    dot: "bg-brand",
    box: "border-brand/25 bg-brand-soft/70 text-brand-dark",
  },
  unpaid: {
    label: "Unpaid",
    dot: "bg-accent",
    box: "border-accent/25 bg-accent-soft/70 text-accent-dark",
  },
  overdue: {
    label: "Overdue",
    dot: "bg-rose-600",
    box: "border-rose-200 bg-rose-50 text-rose-700",
  },
  draft: {
    label: "Draft",
    dot: "bg-muted/45",
    box: "border-line bg-canvas text-muted",
  },
};

const sizeClasses = {
  small: "gap-1 px-1.5 py-0.5 text-[10px]",
  default: "gap-1.5 px-2 py-1 text-[11px]",
  large: "gap-2 px-2.5 py-1.5 text-[12px]",
};

const dots = {
  small: "h-[4px] w-[4px]",
  default: "h-[5px] w-[5px]",
  large: "h-[6px] w-[6px]",
};

const StatusBadge = ({ status = "", size = "default", showIcon = true }) => {
  const key = (status || "").toLowerCase();
  const config = statusConfig[key] || statusConfig.draft;
  const label = statusConfig[key] ? config.label : status || "Draft";

  return (
    <span
      className={`inline-flex items-center rounded-[2px] border font-mono tracking-[0.01em] ${
        sizeClasses[size] || sizeClasses.default
      } ${config.box}`}
    >
      {showIcon && (
        <span
          className={`rounded-full ${dots[size] || dots.default} ${config.dot}`}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
};

export function StatusWithCount({ status, count, size = "default" }) {
  if (count === undefined) return <StatusBadge status={status} size={size} />;

  return (
    <span className="inline-flex items-center gap-1.5">
      <StatusBadge status={status} size={size} />
      <span className="font-mono text-[11px] text-muted">{count}</span>
    </span>
  );
}

export default StatusBadge;
