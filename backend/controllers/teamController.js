import TeamMember from "../models/teamMemberModel.js";
import { assertCanAddTeamSeat, PlanError } from "../services/subscriptionService.js";

function planErrorResponse(res, err) {
  if (err instanceof PlanError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      upgrade: err.upgrade || true,
      code: "PLAN_LIMIT",
    });
  }
  return null;
}

// GET /api/team
export async function listTeam(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

    const members = await TeamMember.find({ owner: userId })
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, data: members });
  } catch (err) {
    console.error("listTeam error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/team/invite  { email, role }
export async function inviteTeamMember(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "A valid email is required." });
    }
    const role = ["admin", "member", "viewer"].includes(body.role) ? body.role : "member";

    // Enforce seat limit for the owner's plan.
    try {
      await assertCanAddTeamSeat(userId);
    } catch (planErr) {
      const handled = planErrorResponse(res, planErr);
      if (handled) return handled;
      throw planErr;
    }

    const existing = await TeamMember.findOne({ owner: userId, email });
    if (existing && existing.status !== "revoked") {
      return res.status(409).json({ success: false, message: "That email is already on your team." });
    }

    const member =
      existing ||
      new TeamMember({ owner: userId, email, invitedBy: userId });
    member.role = role;
    member.status = "invited";
    member.invitedAt = new Date();
    await member.save();

    return res.status(201).json({
      success: true,
      message: "Invitation created.",
      data: member,
    });
  } catch (err) {
    console.error("inviteTeamMember error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PUT /api/team/:id  { role?, status? }
export async function updateTeamMember(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

    const { id } = req.params;
    const body = req.body || {};
    const member = await TeamMember.findById(id);
    if (!member) return res.status(404).json({ success: false, message: "Team member not found" });
    if (member.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (body.role && ["admin", "member", "viewer"].includes(body.role)) {
      member.role = body.role;
    }
    if (body.status && ["invited", "active", "revoked"].includes(body.status)) {
      member.status = body.status;
    }
    await member.save();

    return res.status(200).json({ success: true, data: member, message: "Team member updated." });
  } catch (err) {
    console.error("updateTeamMember error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE /api/team/:id
export async function removeTeamMember(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

    const { id } = req.params;
    const member = await TeamMember.findById(id);
    if (!member) return res.status(404).json({ success: false, message: "Team member not found" });
    if (member.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    await TeamMember.deleteOne({ _id: member._id });
    return res.status(200).json({ success: true, message: "Team member removed." });
  } catch (err) {
    console.error("removeTeamMember error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}