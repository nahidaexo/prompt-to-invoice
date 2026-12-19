import User from "../models/userModel.js";
import Invoice from "../models/invoiceModel.js";
import BusinessProfile from "../models/businessProfileModel.js";
import TeamMember from "../models/teamMemberModel.js";
import {
  getPlan,
  normalizePlanKey,
  normalizeBillingCycle,
  publicPlan,
} from "../config/plans.js";

// Error type that carries an HTTP status so routes can surface 402/403 cleanly.
export class PlanError extends Error {
  constructor(message, status = 403, extra = {}) {
    super(message);
    this.name = "PlanError";
    this.status = status;
    Object.assign(this, extra);
  }
}

function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export async function countInvoicesThisMonth(userId) {
  const since = startOfMonth();
  return Invoice.countDocuments({
    owner: String(userId),
    createdAt: { $gte: since },
  });
}

export async function countBusinessProfiles(userId) {
  return BusinessProfile.countDocuments({ owner: String(userId) });
}

// Active seats = owner (1) + invited/active members (revoked excluded).
export async function countTeamSeats(userId) {
  const members = await TeamMember.countDocuments({
    owner: String(userId),
    status: { $in: ["invited", "active"] },
  });
  return 1 + members; // the owner always occupies one seat
}

export async function getUsage(userId) {
  const user = await User.findById(userId);
  const plan = getPlan(user?.plan);
  const [invoicesThisMonth, businessProfiles, teamSeats] = await Promise.all([
    countInvoicesThisMonth(userId),
    countBusinessProfiles(userId),
    countTeamSeats(userId),
  ]);

  return {
    plan: publicPlan(plan.key, normalizeBillingCycle(user?.billingCycle)),
    usage: {
      invoicesThisMonth,
      businessProfiles,
      teamSeats,
    },
    subscription: {
      status: user?.subscriptionStatus || "active",
      renewsAt: user?.planRenewsAt || null,
      cancelAtPeriodEnd: Boolean(user?.cancelAtPeriodEnd),
      startedAt: user?.planStartedAt || null,
    },
  };
}

export function planAllows(user, feature) {
  const plan = getPlan(user?.plan);
  return Boolean(plan.limits[feature]);
}

export function assertPlanFeature(user, feature, message) {
  if (!planAllows(user, feature)) {
    throw new PlanError(
      message || `Your ${getPlan(user?.plan).name} plan does not include ${feature}.`,
      403,
      { upgrade: true }
    );
  }
}

export async function assertCanCreateInvoice(userId) {
  const user = await User.findById(userId);
  if (!user) throw new PlanError("Authentication required", 401);

  const plan = getPlan(user.plan);
  const limit = plan.limits.invoicesPerMonth;
  if (!Number.isFinite(limit)) return user; // unlimited

  const used = await countInvoicesThisMonth(userId);
  if (used >= limit) {
    throw new PlanError(
      `You have reached the ${limit}-invoice monthly limit of the ${plan.name} plan. Upgrade to create more.`,
      402,
      { upgrade: true, limit, used }
    );
  }
  return user;
}

export async function assertCanCreateBusinessProfile(userId) {
  const user = await User.findById(userId);
  if (!user) throw new PlanError("Authentication required", 401);

  const plan = getPlan(user.plan);
  const limit = plan.limits.businessProfiles;
  if (!Number.isFinite(limit)) return user;

  const used = await countBusinessProfiles(userId);
  if (used >= limit) {
    throw new PlanError(
      `The ${plan.name} plan allows ${limit} business profile${limit === 1 ? "" : "s"}. Upgrade to add more.`,
      402,
      { upgrade: true, limit, used }
    );
  }
  return user;
}

export async function assertCanAddTeamSeat(userId) {
  const user = await User.findById(userId);
  if (!user) throw new PlanError("Authentication required", 401);

  const plan = getPlan(user.plan);
  const limit = plan.limits.teamSeats;
  const used = await countTeamSeats(userId);
  if (used >= limit) {
    throw new PlanError(
      Number.isFinite(limit)
        ? `The ${plan.name} plan includes ${limit} team seat${limit === 1 ? "" : "s"}. Upgrade to add more.`
        : `No team seats available.`,
      402,
      { upgrade: true, limit, used }
    );
  }
  return user;
}

export async function publicUserPlan(userId) {
  const usage = await getUsage(userId);
  return usage;
}

export { normalizePlanKey, normalizeBillingCycle };