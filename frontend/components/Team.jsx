"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { teamStyles as s } from "@/assets/dummyStyles";
import API_BASE from "@/lib/apiBase";

const STATUS_LABEL = {
  active: "Active",
  invited: "Invited",
  revoked: "Revoked",
};

export default function Team() {
  const router = useRouter();
  const { getToken, isSignedIn, isLoaded } = useAuth();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");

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
      const res = await fetch(`${API_BASE}/api/team`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setMembers(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      setError(err?.message || "Failed to load team");
    } finally {
      setLoading(false);
    }
  }, [obtainToken]);

  useEffect(() => {
    if (isLoaded) load();
  }, [isLoaded, isSignedIn, load]);

  async function invite(e) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/team/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, role }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        if (res.status === 402 || json?.code === "PLAN_LIMIT") {
          setError(json?.message || "Team seats limit reached. Upgrade your plan.");
          return;
        }
        throw new Error(json?.message || `Failed (${res.status})`);
      }
      setEmail("");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to invite member");
    } finally {
      setBusy(false);
    }
  }

  async function updateRole(id, newRole) {
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/team/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to update role");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id, status) {
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/team/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to update status");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!confirm("Remove this team member?")) return;
    setBusy(true);
    try {
      const token = await obtainToken();
      const res = await fetch(`${API_BASE}/api/team/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed");
      await load();
    } catch (err) {
      setError(err?.message || "Failed to remove member");
    } finally {
      setBusy(false);
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className={s.pageContainer}>
        <div className={s.loadingBox}>Loading team…</div>
      </div>
    );
  }

  return (
    <div className={s.pageContainer}>
      <div>
        <h1 className={s.headerTitle}>Team</h1>
        <p className={s.headerSubtitle}>
          Who can sign in to this workspace, and what they are allowed to do.
          Seat count follows your plan.
        </p>
      </div>

      {error && (
        <div className={s.errorBar}>
          <span>{error}</span>
          <button
            type="button"
            onClick={() => router.push("/app/billing")}
            className={s.errorAction}
          >
            Manage plan
          </button>
        </div>
      )}

      <form onSubmit={invite} className={s.card}>
        <div className={s.cardHeader}>
          <h2 className={s.cardTitle}>Invite a member</h2>
          <span className={s.cardMeta}>admin, member or viewer</span>
        </div>
        <div className={s.form}>
          <div className={s.formRow}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              className={s.input}
              required
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={s.select}
              aria-label="Role"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
            <button disabled={busy} className={s.inviteButton}>
              Send invite
            </button>
          </div>
        </div>
      </form>

      <div className={s.card}>
        <div className={s.cardHeader}>
          <h2 className={s.cardTitle}>Members</h2>
          <span className={s.cardMeta}>
            {members.length > 0 ? `${members.length} on record` : "no one yet"}
          </span>
        </div>

        {members.length === 0 ? (
          <div className={s.emptyState}>
            Nobody else has access yet. Invite a bookkeeper or a partner who
            needs to see the invoices.
          </div>
        ) : (
          <div>
            {members.map((m) => (
              <div key={m._id} className={s.memberRow}>
                <div className={s.memberIdentity}>
                  <div className={s.memberEmail}>{m.email}</div>
                  <div className={s.memberMeta}>
                    Invited{" "}
                    {m.invitedAt
                      ? new Date(m.invitedAt).toLocaleDateString("en-US")
                      : "—"}
                  </div>
                </div>

                <select
                  value={m.role}
                  onChange={(e) => updateRole(m._id, e.target.value)}
                  disabled={busy}
                  className={s.roleSelect}
                  aria-label={`Role for ${m.email}`}
                >
                  <option value="admin">Admin</option>
                  <option value="member">Member</option>
                  <option value="viewer">Viewer</option>
                </select>

                <span
                  className={`${s.statusChip} ${
                    m.status === "active"
                      ? s.statusActive
                      : m.status === "revoked"
                        ? s.statusRevoked
                        : s.statusInvited
                  }`}
                >
                  {STATUS_LABEL[m.status] || m.status}
                </span>

                {m.status === "invited" && (
                  <button
                    type="button"
                    onClick={() => setStatus(m._id, "active")}
                    disabled={busy}
                    className={s.rowAction}
                  >
                    Mark active
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => remove(m._id)}
                  disabled={busy}
                  className={s.rowDanger}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
