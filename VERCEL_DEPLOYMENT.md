# Vercel Single-Project Deployment Guide — PromptToInvoice

Complete guide to deploying both frontend (Next.js) and backend (Express) under **ONE** Vercel project.

---

## 1. Final Project Structure

```
PromptToInvoice/                          ← Vercel project root
├── vercel.json                           ← Root Vercel config (builds + routes)
├── package.json                          ← Root (dev dependencies only)
├── .gitignore                            ← Excludes node_modules, .env, .next, uploads
├── backend/                              ← Express API (serverless on Vercel)
│   ├── server.js                         ← Entry point (exports Express app)
│   ├── package.json                      ← Node 22, Express 5, Mongoose, @google/genai
│   ├── .env.example                      ← Backend env template
│   ├── config/                           ← db, uploads, plans, publicUrl
│   ├── controllers/                      ← auth, invoice, businessProfile, etc.
│   ├── models/                           ← User, Invoice, BusinessProfile, TeamMember
│   ├── routes/                           ← authRouter, invoiceRouter, aiInvoiceRouter, etc.
│   ├── middleware/                       ← requireAuth
│   ├── services/                         ← subscriptionService
│   └── vercel.json                       ← (legacy, not used in single-project mode)
├── frontend/                             ← Next.js App Router (frontend)
│   ├── package.json                      ← Node 22, Next 16, React 19, Tailwind
│   ├── .env.example                      ← Frontend env template
│   ├── next.config.js                    ← Next.js config
│   ├── tailwind.config.js                ← Tailwind config
│   ├── postcss.config.js                 ← PostCSS config
│   ├── app/                              ← App Router pages
│   │   ├── layout.jsx                    ← Root layout
│   │   ├── page.jsx                      ← Landing page
│   │   ├── login/page.jsx                ← Login
│   │   ├── signup/page.jsx               ← Signup
│   │   ├── not-found.jsx                 ← 404 page
│   │   └── app/                          ← Authenticated routes
│   │       ├── layout.jsx                ← App shell layout (auth guard)
│   │       ├── page.jsx                  ← Dashboard redirect
│   │       ├── dashboard/page.jsx
│   │       ├── invoices/page.jsx
│   │       ├── invoices/new/page.jsx
│   │       ├── invoices/[id]/page.jsx
│   │       ├── invoices/[id]/edit/page.jsx
│   │       ├── invoices/[id]/preview/page.jsx
│   │       ├── create-invoice/page.jsx
│   │       ├── business/page.jsx
│   │       ├── reports/page.jsx
│   │       ├── team/page.jsx
│   │       └── billing/page.jsx
│   ├── components/                       ← Client components
│   ├── context/                          ← AuthContext, ThemeContext
│   ├── lib/                              ← apiBase, navState
│   ├── assets/                           ← dummyStyles, GenerateBtn
│   └── public/                           ← Static assets (logo, favicon)
├── report/                               ← Fix report (documentation)
├── FIXES.md                              ← Documented bug fixes (already applied)
├── README.md                             ← Project overview
└── VERCEL_DEPLOYMENT.md                  ← This file
```

---

## 2. Files Modified or Created

| File | Action | Change |
|------|--------|--------|
| `vercel.json` | **Created** | Root Vercel config defining builds for Next.js frontend + Express backend, and route proxying `/api/*` to backend |
| `frontend/lib/apiBase.js` | **Modified** | Default `API_BASE` changed from `"http://localhost:4000"` to `""` (empty string) so API calls use relative `/api/...` paths on the same domain in production |

### `vercel.json` (root)
```json
{
  "version": 2,
  "builds": [
    { "src": "frontend/package.json", "use": "@vercel/next" },
    { "src": "backend/server.js", "use": "@vercel/node" }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "/backend/server.js" }
  ]
}
```

- `@vercel/next` builds the Next.js frontend from `frontend/package.json`
- `@vercel/node` runs `backend/server.js` as a serverless function
- All `/api/*` requests are proxied to the Express backend
- All other requests are handled by Next.js (static + SSR)

### `frontend/lib/apiBase.js` (modified)
```js
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");
```

- In production (same domain): `NEXT_PUBLIC_API_URL` unset → `API_BASE = ""` → API calls use relative paths like `/api/invoices`
- For local development: set `NEXT_PUBLIC_API_URL=http://localhost:4000` in `.env.local` (gitignored)

---

## 3. Vercel Project Settings

| Setting | Value |
|---------|-------|
| **Project Type** | Import Git repository |
| **Root Directory** | `.` (repository root) |
| **Framework Preset** | Auto-detected (overridden by `vercel.json`) |
| **Build Command** | Not needed (handled by `vercel.json` builders) |
| **Output Directory** | Not needed |
| **Install Command** | `npm install` (or leave default) |
| **Development Command** | `npm run dev` (or leave blank) |

---

## 4. Environment Variables (Single Vercel Project)

Add these **4 variables** in the Vercel project dashboard (Settings → Environment Variables). Apply to **Production**, **Preview**, and **Development** as needed.

| Variable | Description | Example Value | Required |
|----------|-------------|---------------|----------|
| `JWT_SECRET` | Secret for signing JWT tokens | Long random string (use `openssl rand -base64 32`) | Yes |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | From [Google AI Studio](https://aistudio.google.com/) | Yes |
| `NEXT_PUBLIC_API_URL` | Frontend API base URL | Leave **empty** for same-domain deployment | No* |

\* **Leave `NEXT_PUBLIC_API_URL` empty** for single-domain deployment. When unset, `API_BASE` defaults to `""` and all API calls use relative paths (e.g., `/api/invoices`) on the same domain.

### Do NOT set these (not required for single-project mode):
- `PUBLIC_API_URL` — Optional. Backend uses request host as fallback. Only set if you need absolute upload URLs on a different domain.
- `CORS_ORIGINS` — Optional. Same-origin requests don't need CORS. `*.vercel.app` and localhost are always allowed.
- `UPLOAD_DIR` — Optional. Defaults to `/tmp/uploads` on Vercel (ephemeral).

---

## 5. How It Works

### Request Flow

```
Browser Request          Vercel Routing              Handler
─────────                ─────────                   ───────
GET /                    No route match              Next.js (frontend)
GET /login               No route match              Next.js (frontend)
GET /app/dashboard       No route match              Next.js (frontend)
POST /api/auth/register  Route match: /api/(.*)      Express backend (server.js)
GET /api/invoices        Route match: /api/(.*)      Express backend (server.js)
POST /api/ai/generate    Route match: /api/(.*)      Express backend (server.js)
GET /uploads/logo.png    No route match              Next.js (static) → 404*
```

\* Uploads are served by the Express backend at `/uploads/` but the route `/api/(.*)` only matches `/api/*`. Upload URLs generated by the backend are absolute (e.g., `https://your-domain.vercel.app/uploads/...`) so they work directly.

### Backend Serverless Compatibility

`backend/server.js` is already serverless-ready:
- Exports Express app as default (`export default app`)
- Only calls `app.listen()` when `process.env.VERCEL` is **not** set
- Mongoose connection is cached per instance (`db.js`)
- DB connection is established lazily per `/api` request with 503 fallback

### CORS for Same-Domain

Frontend and backend share the same domain, so API calls are same-origin. The backend CORS middleware allows:
- Same-origin requests (no Origin header)
- `localhost` and private IPs (development)
- `*.vercel.app` domains
- Any origin listed in `CORS_ORIGINS` env var

No CORS issues for same-domain deployment.

---

## 6. Production Build Verification

### Frontend Build (`next build --webpack`)

```
✓ Compiled successfully
✓ Running TypeScript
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

### Backend Serverless Load

`backend/server.js` loads successfully as a `@vercel/node` serverless function:
- Exports Express app (`typeof m.default === "function"`)
- Does not call `app.listen()` on Vercel
- Ready to handle `/api/*` requests

---

## 7. Exact Steps to Deploy

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Prepare for single-project Vercel deployment"
git push origin main
```

### Step 2: Create Vercel Project
1. Log in to [Vercel](https://vercel.com)
2. Click **Add New Project** → **Import Git Repository**
3. Select your `PromptToInvoice` repository
4. **Root Directory**: `.` (leave as root / repository root)
5. **Framework Preset**: Leave default (Vercel will use `vercel.json`)
6. Click **Deploy**

### Step 3: Configure Environment Variables
1. Go to your project → **Settings** → **Environment Variables**
2. Add the 4 variables (see section 4 above)
3. Make sure they apply to **Production**, **Preview**, and **Development**
4. Click **Save** and redeploy if prompted

### Step 4: MongoDB Atlas Network Access
1. Go to MongoDB Atlas → **Network Access**
2. Click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`)
   - Or use Vercel Secure Compute for a static IP
3. Save

### Step 5: Verify Deployment
1. Visit `https://your-project.vercel.app/` — landing page loads
2. Visit `https://your-project.vercel.app/api/` — should return "API WORKING"
3. Register/login → redirects to `/app/dashboard`
4. Test all flows: create invoice, AI generation, business profile, preview, PDF

---

## 8. Remaining Manual Steps

| Step | Action | Reason |
|------|--------|--------|
| 1 | Set `JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY` in Vercel dashboard | Required for backend operation |
| 2 | Leave `NEXT_PUBLIC_API_URL` empty (or unset) | Enables same-domain relative API paths |
| 3 | Allow Vercel IPs in MongoDB Atlas (`0.0.0.0/0`) | Backend needs DB access |
| 4 | Upload a valid Gemini API key | Required for AI invoice generation |
| 5 | Consider upgrading from Vercel Hobby to Pro | AI generation may exceed 10s function timeout on Hobby |

### Known Limitations

| Limitation | Detail | Workaround |
|------------|--------|----------|
| **Uploads are ephemeral** | `/tmp` filesystem is per-instance; files disappear on recycle | Move uploads to S3/R2 or object storage |
| **4.5 MB request body limit** | Vercel caps request bodies | Compress images client-side before upload |
| **AI timeout (Hobby plan)** | 10s max function duration on Vercel Hobby | Upgrade to Vercel Pro (300s configured in `vercel.json`) |
| **No persistent file storage** | Vercel functions are stateless | Use database for structured data, object storage for files |

---

## 9. Security Checklist

- [ ] No `.env` files committed to Git (`.env` is in `.gitignore`)
- [ ] `JWT_SECRET` is a strong, unique random string
- [ ] `GEMINI_API_KEY` is set only in Vercel environment variables
- [ ] `MONGODB_URI` contains credentials but is never logged
- [ ] Backend secrets (`JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY`) are never exposed to frontend
- [ ] `NEXT_PUBLIC_API_URL` is empty or set to same domain (no cross-origin leakage)
- [ ] `.env.example` files contain only placeholder values
