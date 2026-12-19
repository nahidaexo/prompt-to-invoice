import fs from "fs";
import path from "path";

// Where Multer writes uploads. Serverless hosts (Vercel) mount the deployment
// read-only, so the only writable location is /tmp. Set UPLOAD_DIR to a mounted
// persistent volume (or move uploads to object storage) if files must survive
// redeploys and instances. /tmp contents are per-instance and temporary.
export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : process.env.VERCEL
    ? path.join("/tmp", "uploads")
    : path.join(process.cwd(), "uploads");

export function ensureUploadDir() {
  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  } catch (err) {
    console.error("Could not create upload directory:", err.message);
  }
  return UPLOAD_DIR;
}
