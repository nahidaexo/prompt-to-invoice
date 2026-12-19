import mongoose from "mongoose";

// A team member belongs to the workspace owned by `owner` (the account that
// invited them). Seat count is enforced against the owner's plan.
const teamMemberSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, index: true }, // inviter's userId
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    role: { type: String, enum: ["admin", "member", "viewer"], default: "member" },
    status: { type: String, enum: ["invited", "active", "revoked"], default: "invited" },
    invitedBy: { type: String, required: true },
    invitedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

teamMemberSchema.index({ owner: 1, email: 1 }, { unique: true });

const TeamMember =
  mongoose.models.TeamMember || mongoose.model("TeamMember", teamMemberSchema);

export default TeamMember;