// Absolute base URL used to build links to uploaded files.
//
// Set PUBLIC_API_URL to the deployed backend origin (for example
// https://prompt-to-invoice-api.vercel.app) so stored links stay correct.
// When it is unset, the origin of the incoming request is used, which keeps
// local development and preview deployments working without configuration.
export function getApiBase(req) {
  const configured = process.env.PUBLIC_API_URL;

  if (configured) return configured.trim().replace(/\/+$/, "");

  const host = req?.get?.("host");
  if (host) return `${req.protocol}://${host}`;

  return "";
}

// Builds a public URL for a file written to the uploads directory.
export function getUploadUrl(req, filename) {
  if (!filename) return "";
  return `${getApiBase(req)}/uploads/${encodeURIComponent(filename)}`;
}
