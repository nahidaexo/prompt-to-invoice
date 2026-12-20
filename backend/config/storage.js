import crypto from "crypto";
import path from "path";
import { getSupabaseAdmin } from "./supabase.js";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "business-assets";
const SIGNED_URL_SECONDS = 60 * 60;
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function safeName(name = "asset") {
  const ext = path.extname(name).toLowerCase().replace(/[^.a-z0-9]/g, "");
  return `${crypto.randomUUID()}${ext || ""}`;
}

export async function uploadRequestAssets(req, userId, prefix = "assets") {
  const paths = {};
  const fields = {
    logo: "logo_path",
    logoName: "logo_path",
    stamp: "stamp_path",
    stampName: "stamp_path",
    signature: "signature_path",
    signatureNameMeta: "signature_path",
  };

  for (const [field, column] of Object.entries(fields)) {
    const file = req.files?.[field]?.[0];
    if (!file || paths[column]) continue;
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      throw new Error("Only PNG, JPEG, WebP, and SVG image files are allowed.");
    }
    const objectPath = `${userId}/${prefix}/${safeName(file.originalname)}`;
    const { error } = await getSupabaseAdmin()
      .storage.from(BUCKET)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        cacheControl: "3600",
        upsert: false,
      });
    if (error) throw error;
    paths[column] = objectPath;
  }
  return paths;
}

export async function signedAssetUrl(pathValue) {
  if (!pathValue) return null;
  const value = String(pathValue);
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  const { data, error } = await getSupabaseAdmin()
    .storage.from(BUCKET)
    .createSignedUrl(value, SIGNED_URL_SECONDS);
  if (error) throw error;
  return data?.signedUrl || null;
}

export async function removeStoredAssets(paths = []) {
  const clean = paths.filter(
    (value) => typeof value === "string" && value && !/^https?:\/\//i.test(value)
  );
  if (!clean.length) return;
  const { error } = await getSupabaseAdmin().storage.from(BUCKET).remove(clean);
  if (error) console.warn("Storage cleanup failed:", error.message);
}
