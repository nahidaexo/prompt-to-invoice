"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { reportsStyles as s } from "@/assets/dummyStyles";
import StatusBadge from "@/components/StatusBadge";
import API_BASE from "@/lib/apiBase";

function money(value, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
      Number(value || 0)
    );
  } catch {
    return `${currency} ${Number(value || 0).toFixed(2)}`;
  }
}

const STATUS_ORDER = ["paid", "unpaid", "overdue", "draft"];

export default function Reports() {
  const router = useRouter();
  const { getToken, isSignedIn, isLoaded } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locked, setLocked] = useState(false);

  const obtainToken = useCallback(async () => {
    if (typeof getToken !== "function") return null;
    try {
      let t = await getToken().catch(() => null);
      if (!t) t = await getToken({ forceRefresh: true }).catch(() => null);
      return t || null;
    } catch {
      return null;
    }
  }, [getToken]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLocked(false);
    try {
      const token = await obtainToken();
      if (!token) {
        setError("Please sign in.");
        return;
      }
      const res = await fetch(`${API_BASE}/api/reports/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (res.status === 403 || json?.upgrade) {
        setLocked(true);
        return;
      }
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setData(json.data);
    } catch (err) {
      setError(err?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [obtainToken]);

  useEffect(() => {
    if (isLoaded) load();
  }, [isLoaded, isSignedIn, load]);

  if (!isLoaded || loading) {
    return (
      <div className={s.pageContainer}>
        <div className={s.loadingBox}>Loading reports…</div>
      </div>
    );
  }

  if (locked) {
    return (
      <div className={s.pageContainer}>
        <div className={s.lockedBox}>
          <h1 className={s.lockedTitle}>Reports are on the Business plan</h1>
          <p className={s.lockedCopy}>
            Revenue by month, outstanding balances, tax collected and your top
            clients. Available on Business and Enterprise.
          </p>
          <button
            type="button"
            onClick={() => router.push("/app/billing")}
            className={s.lockedButton}
          >
            Compare plans
          </button>
        </div>
      </div>
    );
  }

  const rows = data?.revenueByCurrency || [];
  const primary = rows[0]?.currency || "USD";
  const count = Number(data?.count || 0);
  const statusCount = data?.statusCount || {};

  // One line per currency that has a figure. Falls back to a single zero line
  // so the cell keeps its height on an empty account.
  const linesFor = (field) => {
    const lines = rows
      .filter((r) => Number(r[field]) !== 0)
      .map((r) => ({ currency: r.currency, amount: Number(r[field]) }));
    return lines.length > 0 ? lines : [{ currency: primary, amount: 0 }];
  };

  const monthAmount = (month) =>
    month?.byCurrency ? Number(month.byCurrency[primary] || 0) : Number(month?.revenue || 0);

  const monthLines = (month) =>
    rows
      .map((r) => ({
        currency: r.currency,
        amount: Number(month?.byCurrency?.[r.currency] || 0),
      }))
      .filter((l) => l.amount !== 0);

  const maxMonth = Math.max(
    1,
    ...(data?.revenueByMonth || []).map((m) => monthAmount(m))
  );

  const MoneyLines = ({ lines, small = false }) => (
    <div className={small ? s.barValueStack : s.kpiStack}>
      {lines.length === 0 ? (
        <div className={small ? s.barValueSmall : s.kpiAmountValue}>—</div>
      ) : (
        lines.map((l) =>
          small ? (
            <div key={l.currency} className={s.barValueSmall}>
              {money(l.amount, l.currency)}
            </div>
          ) : (
            <div key={l.currency} className={s.kpiAmount}>
              <span className={s.kpiAmountValue}>
                {money(l.amount, l.currency)}
              </span>
              <span className={s.kpiAmountCode}>{l.currency}</span>
            </div>
          )
        )
      )}
    </div>
  );

  return (
    <div className={s.pageContainer}>
      <div>
        <h1 className={s.headerTitle}>Reports</h1>
        <p className={s.headerSubtitle}>
          Revenue, outstanding balances and client insights. Each currency is
          kept separate.
        </p>
      </div>

      {error && (
        <div className={s.errorBox}>
          {error}
          <div>
            <button type="button" onClick={load} className={s.errorButton}>
              Try again
            </button>
          </div>
        </div>
      )}

      <div className={s.kpiGrid}>
        <div className={s.kpiCell}>
          <div className={s.kpiLabel}>Paid</div>
          <MoneyLines lines={linesFor("paid")} />
          <div className={s.kpiNote}>
            {statusCount.paid || 0} of {count} invoices
          </div>
        </div>
        <div className={s.kpiCell}>
          <div className={s.kpiLabel}>Outstanding</div>
          <MoneyLines lines={linesFor("outstanding")} />
          <div className={s.kpiNote}>
            {(statusCount.unpaid || 0) + (statusCount.overdue || 0)} awaiting
            payment
          </div>
        </div>
        <div className={s.kpiCell}>
          <div className={s.kpiLabel}>Tax collected</div>
          <MoneyLines lines={linesFor("taxCollected")} />
          <div className={s.kpiNote}>On paid invoices</div>
        </div>
        <div className={s.kpiCell}>
          <div className={s.kpiLabel}>Average invoice</div>
          <MoneyLines lines={linesFor("avgInvoice")} />
          <div className={s.kpiNote}>Across {count} invoices</div>
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardHeader}>
          <h2 className={s.cardTitle}>Revenue, last six months</h2>
          <span className={s.cardMeta}>paid invoices only</span>
        </div>
        <div className={s.cardBody}>
          {(data?.revenueByMonth || []).map((m) => {
            const lines = monthLines(m);
            return (
              <div key={m.key} className={s.barRow}>
                <div className={s.barLabel}>{m.label}</div>
                <div className={s.barTrack}>
                  <div
                    className={s.barFill}
                    style={{
                      width: `${Math.round((monthAmount(m) / maxMonth) * 100)}%`,
                    }}
                  />
                </div>
                {lines.length > 0 ? (
                  <MoneyLines lines={lines} small />
                ) : (
                  <div className={s.barValueSmall}>—</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Invoice status</h2>
            <span className={s.cardMeta}>{count} total</span>
          </div>
          <div className={s.cardBody}>
            {STATUS_ORDER.map((key) => (
              <div key={key} className={s.listRow}>
                <StatusBadge status={key} size="small" />
                <span className={s.listValue}>{statusCount[key] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={s.card}>
          <div className={s.cardHeader}>
            <h2 className={s.cardTitle}>Top clients</h2>
            <span className={s.cardMeta}>by total billed</span>
          </div>
          <div className={s.cardBody}>
            {(data?.topClients || []).length === 0 ? (
              <div className="py-6 text-[13px] text-muted">No data yet.</div>
            ) : (
              data.topClients.map((c) => {
                const lines = rows
                  .map((r) => ({
                    currency: r.currency,
                    amount: Number(c.byCurrency?.[r.currency] ?? (rows.length === 1 ? c.amount : 0)),
                  }))
                  .filter((l) => l.amount !== 0);
                return (
                  <div key={c.name} className={s.listRow}>
                    <span className="truncate text-[13px] text-ink">{c.name}</span>
                    <MoneyLines lines={lines} small />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardHeader}>
          <h2 className={s.cardTitle}>By currency</h2>
          <span className={s.cardMeta}>
            {rows.length > 1 ? `${rows.length} currencies` : "one currency"}
          </span>
        </div>
        <div className={s.cardBody}>
          {rows.length === 0 ? (
            <div className="py-4 text-[13px] text-muted">No invoices yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className={`${s.splitTable} min-w-[520px]`}>
              <thead>
                <tr>
                  <th className={s.splitHeaderCell}>Currency</th>
                  <th className={s.splitHeaderCellRight}>Paid</th>
                  <th className={s.splitHeaderCellRight}>Outstanding</th>
                  <th className={s.splitHeaderCellRight}>Tax</th>
                  <th className={s.splitHeaderCellRight}>Total billed</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.currency} className={s.splitRow}>
                    <td className={s.splitCell}>
                      <span className={s.splitCode}>{r.currency}</span>
                      <span className="ml-2 text-[12px] text-muted">
                        {r.count} invoice{r.count === 1 ? "" : "s"}
                      </span>
                    </td>
                    <td className={s.splitCellMono}>{money(r.paid, r.currency)}</td>
                    <td className={s.splitCellMono}>
                      {money(r.outstanding, r.currency)}
                    </td>
                    <td className={s.splitCellMuted}>
                      {money(r.taxCollected, r.currency)}
                    </td>
                    <td className={s.splitCellMono}>{money(r.total, r.currency)}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
