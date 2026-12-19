import crypto from "crypto";
import User from "../models/userModel.js";
import { PLANS, normalizePlanKey, normalizeBillingCycle } from "../config/plans.js";
import {
  getUsage,
  assertPlanFeature,
  PlanError,
} from "../services/subscriptionService.js";

function addCycle(date, cycle) {
  const d = new Date(date);
  if (cycle === "annual") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

// GET /api/subscription  -> current plan + usage
export async function getSubscription(req, res) {
  try {
    const data = await getUsage(req.userId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("getSubscription error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/subscription/change  { plan, billingCycle }
// Self-managed billing: selecting a plan activates it immediately (no payment
// gateway). This is the "offline / invoice-me" billing flow.
export async function changePlan(req, res) {
  try {
    const body = req.body || {};
    const planKey = normalizePlanKey(String(body.plan || "").trim());
    if (!PLANS[planKey]) {
      return res.status(400).json({ success: false, message: "Unknown plan." });
    }
    const cycle = normalizeBillingCycle(body.billingCycle);
    const now = new Date();

    await User.findByIdAndUpdate(req.userId, {
      $set: {
        plan: planKey,
        billingCycle: cycle,
        subscriptionStatus: "active",
        planStartedAt: now,
        planRenewsAt: addCycle(now, cycle),
        cancelAtPeriodEnd: false,
      },
    });

    const data = await getUsage(req.userId);
    return res.status(200).json({
      success: true,
      message: `Switched to the ${PLANS[planKey].name} plan.`,
      data,
    });
  } catch (err) {
    console.error("changePlan error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/subscription/cancel  -> downgrade to Starter at period end
export async function cancelSubscription(req, res) {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { cancelAtPeriodEnd: true } },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const data = await getUsage(req.userId);
    return res.status(200).json({
      success: true,
      message: "Subscription set to cancel at the end of the current period.",
      data,
    });
  } catch (err) {
    console.error("cancelSubscription error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/subscription/resume
export async function resumeSubscription(req, res) {
  try {
    await User.findByIdAndUpdate(req.userId, {
      $set: { cancelAtPeriodEnd: false, subscriptionStatus: "active" },
    });
    const data = await getUsage(req.userId);
    return res.status(200).json({
      success: true,
      message: "Subscription resumed.",
      data,
    });
  } catch (err) {
    console.error("resumeSubscription error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// ---- API keys (Enterprise) ----

// GET /api/subscription/api-keys
export async function listApiKeys(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const keys = (user.apiKeys || []).map((k) => ({
      id: String(k._id),
      name: k.name,
      key: k.key,
      createdAt: k.createdAt,
      lastUsedAt: k.lastUsedAt,
    }));
    return res.status(200).json({ success: true, data: keys });
  } catch (err) {
    console.error("listApiKeys error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/subscription/api-keys  { name }
export async function createApiKey(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    try {
      assertPlanFeature(user, "apiAccess", "API access is available on the Enterprise plan.");
    } catch (e) {
      if (e instanceof PlanError) {
        return res.status(e.status).json({ success: false, message: e.message, upgrade: true });
      }
      throw e;
    }

    const name = String((req.body || {}).name || "API key").trim() || "API key";
    const raw = "ptpi_" + crypto.randomBytes(24).toString("hex");
    user.apiKeys.push({ key: raw, name, createdAt: new Date() });
    await user.save();

    const created = user.apiKeys[user.apiKeys.length - 1];
    return res.status(201).json({
      success: true,
      message: "API key created. Copy it now — it will not be shown again in full.",
      data: { id: String(created._id), name: created.name, key: raw, createdAt: created.createdAt },
    });
  } catch (err) {
    console.error("createApiKey error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE /api/subscription/api-keys/:keyId
export async function deleteApiKey(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const { keyId } = req.params;
    const before = user.apiKeys.length;
    user.apiKeys = user.apiKeys.filter((k) => String(k._id) !== String(keyId));
    if (user.apiKeys.length === before) {
      return res.status(404).json({ success: false, message: "API key not found" });
    }
    await user.save();
    return res.status(200).json({ success: true, message: "API key revoked." });
  } catch (err) {
    console.error("deleteApiKey error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}