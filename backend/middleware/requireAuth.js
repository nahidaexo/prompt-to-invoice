import crypto from "crypto";
import { getSupabaseAdmin } from "../config/supabase.js";

const sha256 = (value) =>
  crypto.createHash("sha256").update(String(value)).digest("hex");

export async function requireAuth(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    // Enterprise API keys are stored as SHA-256 hashes, never as plaintext.
    const apiKey = req.headers["x-api-key"];
    if (apiKey) {
      const { data: keyRow, error } = await supabase
        .from("api_keys")
        .select("id, owner")
        .eq("key_hash", sha256(String(apiKey).trim()))
        .maybeSingle();

      if (error) throw error;
      if (!keyRow) {
        return res.status(401).json({ success: false, message: "Invalid API key" });
      }

      req.userId = keyRow.owner;
      req.viaApiKey = true;
      await supabase
        .from("api_keys")
        .update({ last_used_at: new Date().toISOString() })
        .eq("id", keyRow.id);
      const { data: authData } = await supabase.auth.admin.getUserById(keyRow.owner);
      req.userEmail = authData?.user?.email || "";
      req.user = authData?.user || null;
      return next();
    }

    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Always validate the bearer token with Supabase Auth; never trust decoded
    // client-side JWT claims for identity or authorization.
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    req.userId = data.user.id;
    req.userEmail = data.user.email || "";
    req.user = data.user;
    req.accessToken = token;
    return next();
  } catch (err) {
    if (String(err?.message || "").includes("Supabase server configuration")) {
      return res.status(503).json({
        success: false,
        message: "Supabase server configuration is incomplete.",
      });
    }
    console.error("requireAuth error:", err);
    return res.status(503).json({
      success: false,
      message: "Authentication service temporarily unavailable.",
    });
  }
}
