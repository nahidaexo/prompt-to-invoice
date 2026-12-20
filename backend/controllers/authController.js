import { getSupabaseAdmin } from "../config/supabase.js";

function publicUser(user) {
  return {
    id: user.id,
    name:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "",
    email: user.email || "",
    createdAt: user.created_at || null,
  };
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};
    if (!String(name || "").trim()) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return res.status(400).json({ success: false, message: "A valid email is required" });
    }
    if (String(password || "").length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const { data, error } = await getSupabaseAdmin().auth.signUp({
      email: String(email).trim().toLowerCase(),
      password: String(password),
      options: { data: { full_name: String(name).trim(), name: String(name).trim() } },
    });
    if (error) {
      const status = /already registered|already exists/i.test(error.message) ? 409 : 400;
      return res.status(status).json({ success: false, message: error.message });
    }
    return res.status(201).json({
      success: true,
      needsEmailConfirmation: !data.session,
      token: data.session?.access_token || null,
      user: data.user ? publicUser(data.user) : null,
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(503).json({ success: false, message: "Supabase Auth is unavailable." });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const { data, error } = await getSupabaseAdmin().auth.signInWithPassword({
      email: String(email).trim().toLowerCase(),
      password: String(password),
    });
    if (error || !data.session) {
      return res.status(401).json({ success: false, message: error?.message || "Invalid email or password" });
    }
    return res.status(200).json({
      success: true,
      token: data.session.access_token,
      user: publicUser(data.user),
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(503).json({ success: false, message: "Supabase Auth is unavailable." });
  }
}

export async function me(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, user: publicUser(user) });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
