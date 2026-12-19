import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    name: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    lastUsedAt: { type: Date, default: null },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: { type: String, required: true },

    // Subscription (self-managed billing, no Stripe)
    plan: {
      type: String,
      enum: ["starter", "professional", "business", "enterprise"],
      default: "starter",
      index: true,
    },
    billingCycle: { type: String, enum: ["monthly", "annual"], default: "monthly" },
    subscriptionStatus: {
      type: String,
      enum: ["active", "canceled", "past_due"],
      default: "active",
    },
    planStartedAt: { type: Date, default: Date.now },
    planRenewsAt: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },

    // Enterprise API access
    apiKeys: { type: [apiKeySchema], default: [] },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;