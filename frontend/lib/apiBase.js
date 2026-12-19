// Base URL of the PromptToInvoice backend API.
//
// In production on a single Vercel domain, leave NEXT_PUBLIC_API_URL unset so
// API calls use relative paths (/api/...) on the same domain. For local
// development, set NEXT_PUBLIC_API_URL=http://localhost:4000 in .env.local.
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

export default API_BASE;
