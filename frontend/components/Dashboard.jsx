"use client";

import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { dashboardStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";
import KpiCard from "@/components/KpiCard";
import { EyeIcon, FileTextIcon } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import API_BASE from "@/lib/apiBase";

const API_BASE_URL = API_BASE;

/* normalize client object */
function normalizeClient(raw) {
  if (!raw) return { name: "", email: "", address: "", phone: "" };
  if (typeof raw === "string")
    return { name: raw, email: "", address: "", phone: "" };
  if (typeof raw === "object") {
    return {
      name: raw.name ?? raw.company ?? raw.client ?? "",
      email: raw.email ?? raw.emailAddress ?? "",
      address: raw.address ?? "",
      phone: raw.phone ?? raw.contact ?? "",
    };
  }
  return { name: "", email: "", address: "", phone: "" };
}

function currencyFmt(amount = 0, currency = "USD") {
  try {
    const n = Number(amount || 0);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(n);
  } catch {
    return `${currency} ${amount}`;
  }
}

function capitalize(s) {
  if (!s) return s;
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

function formatDate(dateInput) {
  if (!dateInput) return "—";
  const d = dateInput instanceof Date ? dateInput : new Date(String(dateInput));
  if (Number.isNaN(d.getTime())) return "—";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

/* Most-used currency in the account, so aggregates are shown in a real
   currency instead of a hard-coded dollar sign. */
function dominantCurrency(list) {
  const counts = new Map();
  list.forEach((inv) => {
    const code = (inv.currency || "USD").toUpperCase();
    counts.set(code, (counts.get(code) || 0) + 1);
  });
  let best = "USD";
  let bestCount = -1;
  counts.forEach((count, code) => {
    if (count > bestCount) {
      bestCount = count;
      best = code;
    }
  });
  return best;
}

function sumFor(list, currency) {
  return list
    .filter((inv) => (inv.currency || "USD").toUpperCase() === currency)
    .reduce((sum, inv) => sum + (inv.amount || 0), 0);
}

const Dashboard = () => {
  const router = useRouter();
  const { getToken, isSignedIn } = useAuth();

  const obtainToken = useCallback(async () => {
    if (typeof getToken !== "function") return null;
    try {
      let token = await getToken({ template: "default" }).catch(() => null);
      if (!token) {
        token = await getToken({ forceRefresh: true }).catch(() => null);
      }
      return token;
    } catch {
      return null;
    }
  }, [getToken]);

  const [storedInvoices, setStoredInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [businessProfile, setBusinessProfile] = useState(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = await obtainToken();
      const headers = { Accept: "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/invoices`, {
        method: "GET",
        headers,
      });

      const json = await res.json().catch(() => null);

      if (res.status === 401) {
        setError("Unauthorized. Please sign in.");
        setStoredInvoices([]);
        return;
      }

      if (!res.ok) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }

      const raw = json?.data || [];

      const mapped = (Array.isArray(raw) ? raw : []).map((inv) => {
        const amountVal = Number(inv?.total ?? inv?.amount ?? 0);
        const currency = (inv?.currency || "USD").toUpperCase();

        return {
          ...inv,
          id: inv?.invoiceNumber || inv?._id || String(inv?._id || ""),
          client: normalizeClient(inv?.client),
          amount: amountVal,
          currency,
          status:
            typeof inv?.status === "string"
              ? capitalize(inv.status)
              : inv?.status || "Draft",
        };
      });

      setStoredInvoices(mapped);
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
      setError(err?.message || "Failed to load invoices");
      setStoredInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [obtainToken]);

  const fetchBusinessProfile = useCallback(async () => {
    try {
      const token = await obtainToken();
      if (!token) return;

      const res = await fetch(`${API_BASE_URL}/api/businessProfile/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!res.ok) return;

      const json = await res.json().catch(() => null);
      if (json?.data) setBusinessProfile(json.data);
    } catch (err) {
      console.warn("Failed to fetch business profile:", err);
    }
  }, [obtainToken]);

  useEffect(() => {
    fetchInvoices();
    fetchBusinessProfile();

    function onStorage(e) {
      if (e.key === "invoices_v1") fetchInvoices();
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [fetchInvoices, fetchBusinessProfile, isSignedIn]);

  const kpis = useMemo(() => {
    const paid = storedInvoices.filter((inv) => inv.status === "Paid");
    const open = storedInvoices.filter(
      (inv) => inv.status === "Unpaid" || inv.status === "Overdue"
    );
    const drafts = storedInvoices.filter((inv) => inv.status === "Draft");
    const overdue = storedInvoices.filter((inv) => inv.status === "Overdue");

    const primary = dominantCurrency(storedInvoices);
    const allCurrencies = new Set(
      storedInvoices.map((inv) => (inv.currency || "USD").toUpperCase())
    );

    const primaryInvoices = storedInvoices.filter(
      (inv) => (inv.currency || "USD").toUpperCase() === primary
    );
    const primaryTotal = primaryInvoices.reduce(
      (sum, inv) => sum + (inv.amount || 0),
      0
    );

    return {
      totalInvoices: storedInvoices.length,
      paidCount: paid.length,
      openCount: open.length,
      draftCount: drafts.length,
      overdueCount: overdue.length,
      paidTotal: sumFor(paid, primary),
      outstandingTotal: sumFor(open, primary),
      averageInvoice:
        primaryInvoices.length > 0 ? primaryTotal / primaryInvoices.length : 0,
      primary,
      mixedCurrencies: allCurrencies.size > 1,
      paidRate:
        storedInvoices.length > 0
          ? (paid.length / storedInvoices.length) * 100
          : 0,
    };
  }, [storedInvoices]);

  const recent = useMemo(() => [...storedInvoices].slice(0, 5), [storedInvoices]);

  function getClientName(inv) {
    return inv?.client?.name || "Unknown";
  }

  function getClientInitial(inv) {
    const name = getClientName(inv);
    return name ? name.charAt(0).toUpperCase() : "?";
  }

  function openInvoice(inv) {
    if (!inv?.id) return;
    router.push(`/app/invoices/${inv.id}`);
  }



  return (
    <div className={dashboardStyles.pageContainer}>
      <div className={dashboardStyles.headerContainer}>
        <h1 className={dashboardStyles.headerTitle}>Overview</h1>
        <p className={dashboardStyles.headerSubtitle}>
          Every invoice in this workspace, at a glance.
        </p>
      </div>

      {loading ? (
        <div className="border border-line bg-surface px-5 py-10 text-[13.5px] text-muted">
          Loading invoices…
        </div>
      ) : error ? (
        <div className={dashboardStyles.errorBox}>
          {error}
          <div>
            <button onClick={fetchInvoices} className={dashboardStyles.errorButton}>
              Try again
            </button>
          </div>
        </div>
      ) : null}

      <div className={dashboardStyles.kpiGrid}>
        <KpiCard
          title="Invoices issued"
          value={kpis.totalInvoices}
          hint={`${kpis.draftCount} still in draft`}
        />
        <KpiCard
          title="Paid"
          value={currencyFmt(kpis.paidTotal, kpis.primary)}
          hint={`${kpis.paidCount} of ${kpis.totalInvoices} settled`}
        />
        <KpiCard
          title="Outstanding"
          value={currencyFmt(kpis.outstandingTotal, kpis.primary)}
          hint={
            kpis.mixedCurrencies
              ? `${kpis.openCount} awaiting payment, mixed currencies`
              : `${kpis.openCount} awaiting payment`
          }
        />
      </div>

      <div className={dashboardStyles.mainGrid}>
        <div className={dashboardStyles.sidebarColumn}>
          <div className={dashboardStyles.sidebarPanel}>
            <div className={dashboardStyles.sidebarHeader}>
              <h2 className={dashboardStyles.sidebarTitle}>This workspace</h2>
            </div>
            <div>
              <div className={dashboardStyles.statRow}>
                <span className={dashboardStyles.statLabel}>Paid rate</span>
                <span className={dashboardStyles.statValue}>
                  {kpis.paidRate.toFixed(0)}%
                </span>
              </div>
              <div className={dashboardStyles.statRow}>
                <span className={dashboardStyles.statLabel}>
                  Average invoice ({kpis.primary})
                </span>
                <span className={dashboardStyles.statValue}>
                  {currencyFmt(kpis.averageInvoice, kpis.primary)}
                </span>
              </div>
              <div className={dashboardStyles.statRow}>
                <span className={dashboardStyles.statLabel}>Overdue</span>
                <span className={dashboardStyles.statValue}>
                  {kpis.overdueCount}
                </span>
              </div>
              <div className={dashboardStyles.statRow}>
                <span className={dashboardStyles.statLabel}>Business profile</span>
                <span className={dashboardStyles.statValue}>
                  {businessProfile?.businessName ? "Set" : "Missing"}
                </span>
              </div>
            </div>
          </div>

          <div className={dashboardStyles.cardContainer}>
            <div className={dashboardStyles.sidebarHeader}>
              <h2 className={dashboardStyles.sidebarTitle}>Shortcuts</h2>
            </div>
            <div className={dashboardStyles.quickActionsContainer}>
              <button
                onClick={() => router.push("/app/create-invoice")}
                className={dashboardStyles.quickActionButton}
              >
                <svg
                  className={dashboardStyles.quickActionIcon}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="M12 5v14m-7-7h14" />
                </svg>
                <span className={dashboardStyles.quickActionText}>
                  Create an invoice
                </span>
              </button>

              <button
                onClick={() => router.push("/app/invoices")}
                className={dashboardStyles.quickActionButton}
              >
                <FileTextIcon className={dashboardStyles.quickActionIcon} />
                <span className={dashboardStyles.quickActionText}>
                  All invoices
                </span>
              </button>

              <button
                onClick={() => router.push("/app/business")}
                className={dashboardStyles.quickActionButton}
              >
                <svg
                  className={dashboardStyles.quickActionIcon}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span className={dashboardStyles.quickActionText}>
                  Business profile
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className={dashboardStyles.contentColumn}>
          <div className={dashboardStyles.cardContainerOverflow}>
            <div className={dashboardStyles.tableHeader}>
              <div>
                <h2 className={dashboardStyles.tableTitle}>Recent invoices</h2>
                <p className={dashboardStyles.tableSubtitle}>
                  The five most recently issued
                </p>
              </div>
              <button
                onClick={() => router.push("/app/invoices")}
                className={dashboardStyles.tableActionButton}
              >
                View all
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
            </div>

            <div className={dashboardStyles.tableContainer}>
              <table className={dashboardStyles.table}>
                <thead>
                  <tr className={dashboardStyles.tableHead}>
                    <th className={dashboardStyles.tableHeaderCell}>Client</th>
                    <th className={dashboardStyles.tableHeaderCell}>Amount</th>
                    <th className={dashboardStyles.tableHeaderCell}>Status</th>
                    <th className={dashboardStyles.tableHeaderCell}>Due</th>
                    <th className={dashboardStyles.tableHeaderCellRight}></th>
                  </tr>
                </thead>
                <tbody className={dashboardStyles.tableBody}>
                  {recent.map((inv) => {
                    const clientName = getClientName(inv);

                    return (
                      <tr
                        key={inv.id}
                        className={dashboardStyles.tableRow}
                        onClick={() => openInvoice(inv)}
                      >
                        <td className={dashboardStyles.tableCell}>
                          <div className="flex items-center gap-3">
                            <div className={dashboardStyles.clientAvatar}>
                              {getClientInitial(inv)}
                            </div>
                            <div>
                              <div className={dashboardStyles.clientInfo}>
                                {clientName}
                              </div>
                              <div className={dashboardStyles.clientSubInfo}>
                                {inv.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={dashboardStyles.tableCell}>
                          <div className={dashboardStyles.amountCell}>
                            {currencyFmt(inv.amount, inv.currency)}
                          </div>
                        </td>
                        <td className={dashboardStyles.tableCell}>
                          <StatusBadge status={inv.status} />
                        </td>
                        <td className={dashboardStyles.tableCell}>
                          <div className={dashboardStyles.dateCell}>
                            {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                          </div>
                        </td>
                        <td className={dashboardStyles.tableCell}>
                          <div className="text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openInvoice(inv);
                              }}
                              className={dashboardStyles.actionButton}
                            >
                              <EyeIcon className="h-3.5 w-3.5" />
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {recent.length === 0 && !loading && (
                    <tr>
                      <td colSpan={5} className={dashboardStyles.emptyState}>
                        <FileTextIcon className={dashboardStyles.emptyStateIcon} />
                        <div className={dashboardStyles.emptyStateMessage}>
                          No invoices yet. Paste a note and we will draft the
                          first one.
                        </div>
                        <button
                          onClick={() => router.push("/app/create-invoice")}
                          className={dashboardStyles.emptyStateAction}
                        >
                          Create an invoice
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
