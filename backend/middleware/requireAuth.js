import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-insecure-secret-change-me";

// Verifies the "Authorization: Bearer <token>" header (JWT) OR an
// "x-api-key: <key>" header (Enterprise API access), and attaches
// req.userId / req.userEmail for downstream handlers.
export async function requireAuth(req, res, next) {
  try {
    // 1) Enterprise API key path
    const apiKey = req.headers["x-api-key"];
    if (apiKey) {
      const user = await User.findOne({ "apiKeys.key": String(apiKey).trim() });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid API key",
        });
      }
      req.userId = user._id.toString();
      req.userEmail = user.email;
      req.viaApiKey = true;
      return next();
    }

    // 2) JWT path
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    req.userEmail = payload.email;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
}

export { JWT_SECRET };