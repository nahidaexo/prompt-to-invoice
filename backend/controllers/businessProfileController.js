import BusinessProfile from "../models/businessProfileModel.js";
import {
  assertCanCreateBusinessProfile,
  PlanError,
} from "../services/subscriptionService.js";
import { getUploadUrl } from "../config/publicUrl.js";

// file to url

function uploadedFilesToUrls(req) {
  const urls = {};
  if (!req.files) return urls;

  const logoArr = req.files.logoName || req.files.logo || [];
  const stampArr = req.files.stampName || req.files.stamp || [];
  const sigArr = req.files.signatureNameMeta || req.files.signature || [];

  if (logoArr[0]) urls.logoUrl = getUploadUrl(req, logoArr[0].filename);
  if (stampArr[0]) urls.stampUrl = getUploadUrl(req, stampArr[0].filename);
  if (sigArr[0]) urls.signatureUrl = getUploadUrl(req, sigArr[0].filename);

  return urls;
}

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

// GET /api/businessProfile  -> list all profiles for the account
export async function listBusinessProfiles(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const profiles = await BusinessProfile.find({ owner: userId })
      .sort({ isDefault: -1, createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, data: profiles });
  } catch (err) {
    console.error("ListBusinessProfiles error:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}

// create a business profile
export async function createBusinessProfile(req, res) {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Enforce the plan's business-profile limit (Starter/Professional = 1).
    try {
      await assertCanCreateBusinessProfile(userId);
    } catch (planErr) {
      const handled = planErrorResponse(res, planErr);
      if (handled) return handled;
      throw planErr;
    }

    const body = req.body || {};
    const fileUrls = uploadedFilesToUrls(req);

    const existingCount = await BusinessProfile.countDocuments({ owner: userId });

    const profile = new BusinessProfile({
      owner: userId,
      businessName: body.businessName || "ABC Solutions",
      email: body.email || "",
      address: body.address || "",
      phone: body.phone || "",
      taxId: body.taxId || body.gst || "", // Support legacy GST field
      logoUrl: fileUrls.logoUrl || body.logoUrl || null,
      stampUrl: fileUrls.stampUrl || body.stampUrl || null,
      signatureUrl: fileUrls.signatureUrl || body.signatureUrl || null,
      signatureOwnerName: body.signatureOwnerName || "",
      signatureOwnerTitle: body.signatureOwnerTitle || "",
      defaultTaxPercent:
        body.defaultTaxPercent !== undefined ? Number(body.defaultTaxPercent) : 0,
      // First profile for the account becomes the default automatically.
      isDefault: existingCount === 0 ? true : false,
    });

    const saved = await profile.save();
    return res.status(201).json({
      success: true,
      data: saved,
      message: "Business Profile Created",
    });
  } catch (err) {
    console.error("CreateBusiness Profile error:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// to update business profile
export async function updateBusinessProfile(req, res) {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id } = req.params;
    const body = req.body || {};
    const fileUrls = uploadedFilesToUrls(req);

    const existing = await BusinessProfile.findById(id);
    if (!existing)
      return res.status(404).json({
        success: false,
        message: "Business profile not found",
      });

    if (existing.owner.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Not your profile.",
      });
    }
    const update = {};
    if (body.businessName !== undefined) update.businessName = body.businessName;
    if (body.email !== undefined) update.email = body.email;
    if (body.address !== undefined) update.address = body.address;
    if (body.phone !== undefined) update.phone = body.phone;
    if (body.taxId !== undefined) update.taxId = body.taxId;
    else if (body.gst !== undefined) update.taxId = body.gst; // Support legacy GST field

    if (fileUrls.logoUrl) update.logoUrl = fileUrls.logoUrl;
    else if (body.logoUrl !== undefined) update.logoUrl = body.logoUrl;

    if (fileUrls.stampUrl) update.stampUrl = fileUrls.stampUrl;
    else if (body.stampUrl !== undefined) update.stampUrl = body.stampUrl;

    if (fileUrls.signatureUrl) update.signatureUrl = fileUrls.signatureUrl;
    else if (body.signatureUrl !== undefined) update.signatureUrl = body.signatureUrl;

    if (body.signatureOwnerName !== undefined)
      update.signatureOwnerName = body.signatureOwnerName;
    if (body.signatureOwnerTitle !== undefined)
      update.signatureOwnerTitle = body.signatureOwnerTitle;
    if (body.defaultTaxPercent !== undefined)
      update.defaultTaxPercent = Number(body.defaultTaxPercent);

    const updated = await BusinessProfile.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      data: updated,
      message: "Profile updated",
    });
  } catch (err) {
    console.error("UpdateBusiness Profile error:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// to get my (default) business profile
export async function getMyBusinessProfile(req, res) {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    // Prefer the default profile, else the first one.
    const profile = await BusinessProfile.findOne({ owner: userId })
      .sort({ isDefault: -1, createdAt: 1 })
      .lean();
    if (!profile) {
      return res.status(204).json({
        success: false,
        message: "No profile found",
      });
    }
    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    console.error("GetMyBusiness Profile error:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
}

// DELETE /api/businessProfile/:id
export async function deleteBusinessProfile(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const { id } = req.params;
    const existing = await BusinessProfile.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Business profile not found" });
    }
    if (existing.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden: Not your profile." });
    }

    await BusinessProfile.deleteOne({ _id: existing._id });

    // If we deleted the default, promote another profile to default.
    if (existing.isDefault) {
      const next = await BusinessProfile.findOne({ owner: userId }).sort({ createdAt: 1 });
      if (next) {
        next.isDefault = true;
        await next.save();
      }
    }

    return res.status(200).json({ success: true, message: "Profile deleted" });
  } catch (err) {
    console.error("DeleteBusinessProfile error:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}

// POST /api/businessProfile/:id/default  -> mark as default
export async function setDefaultBusinessProfile(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const { id } = req.params;
    const existing = await BusinessProfile.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Business profile not found" });
    }
    if (existing.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden: Not your profile." });
    }

    await BusinessProfile.updateMany(
      { owner: userId },
      { $set: { isDefault: false } }
    );
    existing.isDefault = true;
    await existing.save();

    return res.status(200).json({ success: true, message: "Default profile updated", data: existing });
  } catch (err) {
    console.error("SetDefaultBusinessProfile error:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
}