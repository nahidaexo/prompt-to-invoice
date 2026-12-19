# Vercel Multi-Service Deployment Guide — PromptToInvoice

Deploy both frontend (Next.js) and backend (Express) under **ONE** Vercel project using Vercel's **Multi-Service** architecture.

---

## Architecture Summary

| Component | Setting | Value |
|-----------|---------|-------|
| Vercel Project | Single project | `prompt-to-invoice` (one project, one domain) |
| Repository Root | Root Directory | `./` |
| Backend Service | Name | `backend` |
| Backend Service | Framework | Express |
| Backend Service | Root Directory | `backend/` |
| Backend Service | Public Route | `/api/*` |
| Frontend Service | Name | `frontend` |
| Frontend Service | Framework | Next.js |
| Frontend Service | Root Directory | `frontend/` |
| Frontend Service | Public Route | `/` (catch-all, all other paths) |

---

## 1. Root-Level `vercel.json` (Multi-Service Format)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "services": {
    "backend": {
      "root": "backend",
      "framework": "express"
    },
    "frontend": {
      "root": "frontend",
      "framework": "nextjs"
    }
  },
  "rewrites": [
    { "source": "/api/(.*)", "destination": { "service": "backend" } },
    { "source": "/(.*)", "destination": { "service": "frontend" } }
  ]
}
```

- **`services.backend`**: Express backend built from `backend/` directory
- **`services.frontend`**: Next.js frontend built from `frontend/` directory
- **`rewrites[0]`**: All `/api/*` requests → proxied to backend service (most specific, first)
- **`rewrites[1]`**: All other requests (`/*`) → served by frontend service (catch-all, last)

This file lives at the repository root (`vercel.json`).

---

## 2. Service Bindings

**No service bindings are needed.**

### Why:

Vercel service bindings inject a target service's **internal URL** into a calling service's environment variables. They are required only when **server-side code** (Next.js Server Components, API routes, serverless functions) makes direct HTTP calls to another service.

In this application:

- **All frontend ↔ backend communication is browser-side `fetch`** from client components (React components with `"use client"`).
- These fetch calls use **relative paths** (`/api/invoices`, `/api/auth/login`, etc.) which resolve to the same domain.
- Vercel's rewrite rules route `/api/*` to the backend service automatically at the edge — no binding needed.
- No Next.js Server Components or server-side API routes make backend calls.

Services inspected and confirmed to have **no server-side backend calls**:
- `frontend/app/layout.jsx` — Server Component, no API calls
- `frontend/app/app/layout.jsx` — Client Component, no API calls
- All page components (`page.jsx`) import client components only
- All `fetch()` calls reside in client components under `frontend/components/` and `frontend/context/`

If you later add server-side data fetching that calls the backend, add a binding like:

```json
"services": {
  "frontend": {
    "root": "frontend",
    "framework": "nextjs",
    "bindings": [
      { "type": "service", "service": "backend", "format": "url", "env": "BACKEND_URL" }
    ]
  }
}
```

And update `frontend/lib/apiBase.js` to read `process.env.BACKEND_URL` server-side. Not needed now.

---

## 3. Frontend API URL Configuration

### `frontend/lib/apiBase.js` (updated)

```js
// Base URL of the PromptToInvoice backend API.
//
// In production on a single Vercel domain, leave NEXT_PUBLIC_API_URL unset so
// API calls use relative paths (/api/...) on the same domain. For local
// development, set NEXT_PUBLIC_API_URL=http://localhost:4000 in .env.local.
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

export default API_BASE;
```

- **Production (same domain)**: `NEXT_PUBLIC_API_URL` left empty → `API_BASE = ""` → fetch uses relative paths like `/api/invoices`, routed by Vercel rewrite to backend service.
- **Local development**: Set `NEXT_PUBLIC_API_URL=http://localhost:4000` in `.env.local` (gitignored).

---

## 4. Environment Variable Configuration

Add these variables in the Vercel project dashboard (**Settings → Environment Variables**), applying to **Production**, **Preview**, and **Development**:

### Backend Service Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `JWT_SECRET` | Yes | Secret for signing JWT authentication tokens | Long random string (`openssl rand -base64 32`) |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `GEMINI_API_KEY` | Yes | Google Gemini API key for AI invoice generation | From [Google AI Studio](https://aistudio.google.com/) |

### Frontend Service Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | No* | Frontend API base URL | Leave **empty** for same-domain deployment |

\* **Leave `NEXT_PUBLIC_API_URL` empty** for single-domain multi-service deployment. When unset, `API_BASE` defaults to `""` and all API calls use relative paths.

### Do NOT set these (not needed for multi-service same-domain):

| Variable | Reason |
|----------|--------|
| `PUBLIC_API_URL` | Optional backend override; request host is used as fallback |
| `CORS_ORIGINS` | Same-origin requests don't need CORS; localhost and `*.vercel.app` always allowed |
| `UPLOAD_DIR` | Defaults to `/tmp/uploads` on Vercel (ephemeral) |

---

## 5. Backend Serverless Compatibility

`backend/server.js` is already serverless-ready:
- Exports Express app as default (`export default app`)
- Only calls `app.listen()` when `process.env.VERCEL` is **not** set
- Mongoose connection cached per instance (`backend/config/db.js`)
- DB connection established lazily per `/api` request with 503 fallback
- CORS middleware allows same-origin, localhost, private IPs, and `*.vercel.app`

---

## 6. Build Verification Results

### Frontend Build (`npm run build --webpack` from `frontend/`)

```
✓ Compiled successfully in 10.1s
✓ Running TypeScript ... Finished in 5ms
✓ Generating static pages (14/14 routes)
✓ Finalizing page optimization
✓ Collecting build traces

Routes:
○ /                          (Static)
○ /_not-found                (Static)
○ /app                       (Static)
○ /app/billing               (Static)
○ /app/business              (Static)
○ /app/create-invoice        (Static)
○ /app/dashboard             (Static)
○ /app/invoices              (Static)
ƒ /app/invoices/[id]         (Dynamic SSR)
ƒ /app/invoices/[id]/edit    (Dynamic SSR)
ƒ /app/invoices/[id]/preview (Dynamic SSR)
○ /app/invoices/new          (Static)
○ /app/reports               (Static)
○ /app/team                  (Static)
○ /login                     (Static)
○ /signup                    (Static)
```

**Result: 0 errors, 0 warnings.**

### Backend Serverless Load

```
Backend serverless load: OK
Export type: function
```

**Result: Backend loads successfully as a `@vercel/node` serverless function.**

---

## 7. Files Modified or Created

| File | Action | Change |
|------|--------|--------|
| `vercel.json` | **Replaced** | Old `builds`/`routes` format → new multi-service `services`/`rewrites` format |
| `frontend/lib/apiBase.js` | **Modified** | Default `API_BASE` changed from `"http://localhost:4000"` to `""` for same-domain relative paths |

No other source code changes were needed — all existing functionality is preserved.

---

## 8. Deployment Checklist (Do Not Deploy Yet)

Before deploying, complete these manual steps:

- [ ] **Vercel Project**: Create one project, import `minhazexo/Prompt-To-Invoice`, Root Directory = `./`
- [ ] **Environment Variables**: Add `JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY` (backend) and leave `NEXT_PUBLIC_API_URL` empty (frontend)
- [ ] **MongoDB Atlas**: Allow Vercel egress IPs (`0.0.0.0/0`) in Network Access
- [ ] **Gemini API Key**: Ensure the key is valid and not leaked/revoked
- [ ] **Deploy**: Trigger deployment in Vercel dashboard
- [ ] **Verify**: Visit `https://your-project.vercel.app/` and `https://your-project.vercel.app/api/`

### Known Limitations (Production)

| Limitation | Detail | Workaround |
|------------|--------|------------|
| **Uploads are ephemeral** | `/tmp` filesystem is per-instance; files disappear on recycle | Move uploads to S3/R2 or object storage |
| **4.5 MB request body limit** | Vercel caps request bodies regardless of Express setting | Compress images client-side before upload |
| **AI timeout (Hobby plan)** | 10s max function duration on Vercel Hobby | Upgrade to Vercel Pro for longer AI calls |

---

## 9. Security Checklist

- [ ] No `.env` files committed to Git (`.env` is in `.gitignore`)
- [ ] `JWT_SECRET` is a strong, unique random string per environment
- [ ] `GEMINI_API_KEY` is set only in Vercel environment variables
- [ ] `MONGODB_URI` contains credentials but is never logged to console
- [ ] Backend secrets (`JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY`) are never exposed to frontend
- [ ] `NEXT_PUBLIC_API_URL` is empty (no cross-origin leakage)

---

## 10. Questions / Decisions Already Confirmed by You

| Decision | Your Specification |
|----------|-------------------|
| One Vercel Project | Yes |
| Repository Root | `./` |
| Backend service name | `backend` |
| Backend framework | Express |
| Backend root | `backend/` |
| Frontend service name | `frontend` |
| Frontend framework | Next.js |
| Frontend root | `frontend/` |
| Public frontend route | `/` |
| Public backend API route | `/api/*` |
| Service bindings | None needed (browser-side same-origin fetch only) |
| `NEXT_PUBLIC_API_URL` | Empty (same-domain relative paths) |

No further decisions needed — ready for your review and deployment when you're ready.
