"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { billingStyles as s } from "@/assets/dummyStyles";
import API_BASE from "@/lib/apiBase";

const PLAN_CARDS = [
  { key: "starter", name: "Starter", monthly: 0, annual: 0, blurb: "Freelancers sending their first invoices" },
  { key: "professional", name: "Professional", monthly: 15, annual: 12, blurb: "One-person businesses billing regularly" },
  { key: "business", name: "Business", monthly: 39, annual: 31, blurb: "Agencies billing for several clients" },
  { key: "enterprise", name: "Enterprise", monthly: null, annual: null, blurb: "Unlimited seats and API access" },
];

function money(v) {
  if (v === null || v === undefined) return "Custom";
  return v === 0 ? "Free" : `$${v}`;
}

export default function Billing() {
  const router = useRouter();
  const { getToken, isSignedIn, isLoaded } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cycle, setCycle] = useState("monthly");

  const [keys, setKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [freshKey, setFreshKey] = useState(null);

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
    try {
      const token = await obtainToken();
      if (!token) {
        setError("Please sign in.");
        return;
      }
      const res = await fetch(`${API_BASE}/api/subscription`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setData(json.data);
      setCycle(json.data?.plan?.billingCycle || "monthly");

      const keyRes = await fetch(`${API_BASE}/api/subscription/api-keys`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (keyRes.ok) {
        const keyJson = await keyRes.json().catch(() => null);
        setKeys(Array.isArray(keyJson?.data) ? keyJson.data : []);
      } else {
        setKeys([]);
      }
    } catch (err) {
      setError(err?.message || "Failed to load subscription");
    } finally {
      setLoading(false);
    }
  }, [obtainToken]);

  useEffect(() => {
    if (isLoaded) load();
  }, [isLoaded, isSignedIn, load]);

  async function changePlan(planKey) {
    if (planKey === "enterprise") {
      alert(
        "Please contact sales for Enterprise onboarding. Your account will be marked as Enterprise."
      );
    }
    setBusy(true);
    setError(null);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/subscription/change`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: planKey, billingCycle: cycle }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setData(json.data);
      alert(json.message || "Plan updated.");
    } catch (err) {
      setError(err?.message || "Failed to change plan");
    } finally {
      setBusy(false);
    }
  }

  async function cancelPlan() {
    if (!confirm("Cancel your subscription at the end of this period?")) return;
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/subscription/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      setData(json.data);
      alert(json.message || "Subscription canceled.");
    } catch (err) {
      setError(err?.message || "Failed to cancel");
    } finally {
      setBusy(false);
    }
  }

  async function resumePlan() {
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/subscription/resume`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      setData(json.data);
      alert(json.message || "Subscription resumed.");
    } catch (err) {
      setError(err?.message || "Failed to resume");
    } finally {
      setBusy(false);
    }
  }

  async function createKey() {
    setBusy(true);
    setError(null);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/subscription/api-keys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newKeyName || "API key" }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setFreshKey(json.data?.key || null);
      setNewKeyName("");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to create API key");
    } finally {
      setBusy(false);
    }
  }

  async function revokeKey(id) {
    if (!confirm("Revoke this API key?")) return;
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/subscription/api-keys/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to revoke key");
    } finally {
      setBusy(false);
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className={s.pageContainer}>
        <div className={s.loadingBox}>Loading subscription…</div>
      </div>
    );
  }

  const plan = data?.plan;
  const usage = data?.usage || {};
  const sub = data?.subscription || {};
  const currentKey = plan?.key || "starter";
  const isEnterprise = currentKey === "enterprise";
  const customBranding = plan?.limits?.customBranding;

  return (
    <div className={s.pageContainer}>
      <div>
        <h1 className={s.headerTitle}>Plan and billing</h1>
        <p className={s.headerSubtitle}>
          Your current plan, what you have used this month, and the keys that
          give access to the API.
        </p>
      </div>

      {error && <div className={s.errorBar}>{error}</div>}

      <div className={s.planBlock}>
        <div className={s.planHeader}>
          <div>
            <div className={s.planLabel}>Current plan</div>
            <div className={s.planName}>
              {plan?.name || "Starter"}
              <span className={s.planPrice}>
                {plan?.custom
                  ? "custom pricing"
                  : `${money(plan?.price)} / ${
                      plan?.billingCycle === "annual" ? "mo, billed yearly" : "month"
                    }`}
              </span>
            </div>
          </div>

          <div className={s.planAction}>
            {sub.cancelAtPeriodEnd ? (
              <button
                onClick={resumePlan}
                disabled={busy}
                className={s.resumeButton}
              >
                Resume plan
              </button>
            ) : (
              currentKey !== "starter" && (
                <button
                  onClick={cancelPlan}
                  disabled={busy}
                  className={s.cancelButton}
                >
                  Cancel at period end
                </button>
              )
            )}
          </div>
        </div>

        {sub.cancelAtPeriodEnd && (
          <div className={s.notice}>
            Set to cancel at the end of the current period. Nothing else changes
            until then.
          </div>
        )}

        <div className={s.usageGrid}>
          <div className={s.usageCell}>
            <div className={s.usageLabel}>Invoices this month</div>
            <div className={s.usageValue}>
              {usage.invoicesThisMonth ?? 0}
              {Number.isFinite(plan?.limits?.invoicesPerMonth)
                ? ` / ${plan.limits.invoicesPerMonth}`
                : " / unlimited"}
            </div>
          </div>
          <div className={s.usageCell}>
            <div className={s.usageLabel}>Business profiles</div>
            <div className={s.usageValue}>
              {usage.businessProfiles ?? 0}
              {Number.isFinite(plan?.limits?.businessProfiles)
                ? ` / ${plan.limits.businessProfiles}`
                : " / unlimited"}
            </div>
          </div>
          <div className={s.usageCell}>
            <div className={s.usageLabel}>Team seats</div>
            <div className={s.usageValue}>
              {usage.teamSeats ?? 1}
              {Number.isFinite(plan?.limits?.teamSeats)
                ? ` / ${plan.limits.teamSeats}`
                : " / unlimited"}
            </div>
          </div>
          <div className={s.usageCell}>
            <div className={s.usageLabel}>Renews</div>
            <div className={s.usageValue}>
              {sub.renewsAt
                ? new Date(sub.renewsAt).toLocaleDateString("en-US")
                : "—"}
            </div>
          </div>
        </div>
      </div>

      <div className={s.section}>
        <div className={s.sectionHeader}>
          <h2 className={s.sectionTitle}>Change plan</h2>
          <div className={s.toggle}>
            <button
              onClick={() => setCycle("monthly")}
              className={`${s.toggleButton} ${
                cycle === "monthly" ? s.toggleActive : s.toggleInactive
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setCycle("annual")}
              className={`${s.toggleButton} ${
                cycle === "annual" ? s.toggleActive : s.toggleInactive
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        <div className={s.sectionBody}>
          <div className={s.planGrid}>
            {PLAN_CARDS.map((p) => {
              const price = cycle === "annual" ? p.annual : p.monthly;
              const isCurrent = p.key === currentKey;
              return (
                <div
                  key={p.key}
                  className={`${s.planCard} ${
                    isCurrent ? s.planCardCurrent : ""
                  }`}
                >
                  <div className={s.planHead}>
                    <h3 className={s.planNameSmall}>{p.name}</h3>
                    {isCurrent && <span className={s.currentTag}>Current</span>}
                  </div>
                  <div className={s.planPriceBig}>
                    {money(price)}
                    {price !== null && price !== 0 && (
                      <span className={s.planPriceUnit}> /mo</span>
                    )}
                  </div>
                  <p className={s.planBlurb}>{p.blurb}</p>
                  <button
                    onClick={() => changePlan(p.key)}
                    disabled={busy || isCurrent}
                    className={isCurrent ? s.planCtaCurrent : s.planCta}
                  >
                    {isCurrent
                      ? "Current plan"
                      : p.key === "enterprise"
                        ? "Contact sales"
                        : "Switch"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={s.section}>
        <div className={s.sectionHeader}>
          <div>
            <h2 className={s.sectionTitle}>API keys</h2>
            <p className={s.sectionCopy}>
              {isEnterprise
                ? "Send the key in an x-api-key header to call the API."
                : "API access is part of the Enterprise plan."}
            </p>
          </div>
        </div>

        <div className={s.sectionBody}>
          {!isEnterprise ? (
            <div className={s.apiNote}>
              Upgrade to Enterprise to generate API keys. Nothing else on this
              page changes.
            </div>
          ) : (
            <div>
              {freshKey && (
                <div className={s.freshKey}>
                  New key, shown once: <span className="font-mono">{freshKey}</span>
                </div>
              )}

              <div className={s.keyForm}>
                <input
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Key name, e.g. production"
                  className={s.keyInput}
                />
                <button
                  onClick={createKey}
                  disabled={busy}
                  className={s.planCta}
                >
                  Create key
                </button>
              </div>

              {keys.length === 0 ? (
                <div className="mt-3 text-[13px] text-muted">
                  No API keys yet.
                </div>
              ) : (
                <div className={s.keysBox}>
                  {keys.map((k) => (
                    <div key={k.id} className={s.keyRow}>
                      <div>
                        <div className={s.keyName}>{k.name}</div>
                        <div className={s.keyValue}>{k.key}</div>
                      </div>
                      <button
                        onClick={() => revokeKey(k.id)}
                        className={s.revokeButton}
                      >
                        Revoke
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {customBranding && null}
    </div>
  );
}
