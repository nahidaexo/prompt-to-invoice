import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import { UPLOAD_DIR, ensureUploadDir } from "./config/uploads.js";
import authRouter from "./routes/authRouter.js";
import invoiceRouter from "./routes/invoiceRouter.js";
import businessProfileRouter from "./routes/businessProfileRouter.js";
import aiInvoiceRouter from "./routes/aiInvoiceRouter.js";
import subscriptionRouter from "./routes/subscriptionRouter.js";
import teamRouter from "./routes/teamRouter.js";
import reportRouter from "./routes/reportRouter.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

// Behind the Vercel proxy, so req.protocol reflects x-forwarded-proto and
// uploaded-file links use https.
app.set("trust proxy", true);

// MIDDLEWARE
// Allowed browser origins: same-origin requests (no Origin header, e.g. curl),
// local/private-network addresses for development, every origin listed in
// CORS_ORIGINS, and Vercel preview/production domains. Auth uses a Bearer
// token (no cookies), so reflecting an allowed origin is safe.
const localOriginPattern =
  /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/;

const configuredOrigins = String(process.env.CORS_ORIGINS || "")
  .split(",")
  .map((value) => value.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalized = origin.replace(/\/+$/, "");
  if (configuredOrigins.includes(normalized)) return true;
  if (localOriginPattern.test(normalized)) return true;

  try {
    const { protocol, hostname } = new URL(normalized);
    return protocol === "https:" && hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
};

app.use(
  cors({
    origin: (origin, cb) => cb(null, isAllowedOrigin(origin)),
    credentials: true,
  })
);
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Writable upload directory (read-only filesystem on serverless hosts).
ensureUploadDir();
app.use("/uploads", express.static(UPLOAD_DIR));

// Connect lazily per request: the connection is cached across invocations, and
// a database outage returns 503 instead of crashing the function instance.
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({
      success: false,
      message: "Database unavailable. Check MONGODB_URI.",
    });
  }
});

// ROUTE
app.use("/api/auth", authRouter);
app.use("/api/invoices", invoiceRouter); // plural
app.use("/api/businessProfile", businessProfileRouter);
app.use("/api/ai", aiInvoiceRouter);
app.use("/api/subscription", subscriptionRouter);
app.use("/api/team", teamRouter);
app.use("/api/reports", reportRouter);

app.get("/", (req, res) => {
  res.send("API WORKING");
});

// Vercel runs this file as a serverless function and needs the exported app.
// Everywhere else (local development, containers) it listens on a port.
if (!process.env.VERCEL) {
  connectDB().catch(() => {
    // Already logged; the API answers 503 until the database is reachable.
  });

  app.listen(port, () => {
    console.log(`Server Started on http://localhost:${port}`);
  });
}

export default app;
