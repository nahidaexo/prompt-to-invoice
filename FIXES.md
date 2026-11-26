# PromptToInvoice — Critical Bug Fixes

Release: **0.0.2** (documentation and verification update)

Date: 2026-11-26

Five critical bugs were identified and fixed across the backend and frontend.

---

## Bug 1: "Create with AI" does nothing

**Symptom:** Invoices > Create with AI > Generate: the modal stays open and nothing is created.

**Root cause:** In `frontend/components/Invoices.jsx`, the AI flow parsed the Gemini response into `aiInvoice` (which is already the invoice object via `aiJson?.data || aiJson`), but then sent `aiInvoice.data` to the create-invoice endpoint. Since `aiInvoice` is the object itself, `aiInvoice.data` is `undefined`, so the backend received an empty body and rejected it ("At least one invoice item with a description is required."). The error was only logged to the console, never surfaced in the modal.

**Fix:** `frontend/components/Invoices.jsx:520`
- Changed `body: JSON.stringify(aiInvoice.data)` → `body: JSON.stringify(aiInvoice)`.

**Additional fix (create-error surfacing):** `frontend/components/Invoices.jsx:529-534`
- The `POST /api/invoices` failure branch previously did `console.error(errMsg); return;`, so a save failure left the modal open with no message. It now `throw new Error(errMsg)` so the modal's `catch` displays the error, fully satisfying "Any error is shown in the modal."

**Result:** The AI-generated invoice is now POSTed to `/api/invoices` correctly, saved, and the user is redirected to the edit page. Both AI-generation errors and invoice-create errors are thrown and caught by `AiInvoiceModal`, which displays them to the user.

---

## Bug 2: Mobile menu covers the whole app

**Symptom:** On screens narrower than 1024px, the mobile menu and dark backdrop cover every app page and cannot be closed.

**Root cause:** In `frontend/components/AppShell.jsx`, the `<div className={appShellStyles.mobileOverlay}>` block (containing the backdrop and sidebar) was not wrapped in a `{mobileOpen && (...)}` condition, so it rendered permanently on mobile viewports.

**Fix:** `frontend/components/AppShell.jsx:267-354`
- Wrapped the mobile overlay/sidebar block in `{mobileOpen && ( ... )}` so it only renders when `mobileOpen` is true.
- The menu button toggles `setMobileOpen(true)`; the X button and backdrop tap both call `setMobileOpen(false)`.

**Result:** The mobile menu only appears after tapping the hamburger button, and closes via the X or backdrop tap.

---

## Bug 3: Logo, stamp and signature uploads fail

**Symptom:** Saving the business profile with a logo, stamp or signature fails with "Unexpected field".

**Root cause:** Field name mismatch between frontend and backend:
- Frontend (`BusinessProfile.jsx`) sends files as `logo`, `stamp`, `signature`.
- Backend (`businessProfileRouter.js`) configured multer `upload.fields()` to accept only `logoName`, `stampName`, `signatureNameMeta`. Multer rejects unknown fields with "Unexpected field".

**Fix:** `backend/routes/businessProfileRouter.js:29-49`
- Added `{name: "logo"}`, `{name: "stamp"}`, `{name: "signature"}` to the `upload.fields()` arrays on both POST and PUT routes.
- The controller (`uploadedFilesToUrls` in `businessProfileController.js`) already checks both `logoName || logo` etc., so no controller change was needed.

**Result:** Uploads succeed with either field name, and the images are stored under `/uploads/` and served on the profile and invoice preview.

---

## Bug 4: Cannot type decimal prices

**Symptom:** Prices like `19.99` cannot be typed — the dot disappears as you type. Clearing a field jumps it to `0`.

**Root cause:** Two issues in `frontend/components/CreateInvoice.jsx`:
1. `updateItem()` forced `Number(value) || 0` on every keystroke for all non-description fields. Typing `.` yields `Number(".") === NaN`, so `NaN || 0` → `0`, resetting the field. Clearing the field yields `Number("") || 0` → `0`.
2. The qty input had `pattern="[0-9]*"`, which blocks the `.` character entirely.

**Fix:** `frontend/components/CreateInvoice.jsx:251-261` and `:1220-1228`
- `updateItem()` now stores raw string values for `qty` and `unitPrice` during typing (conversion to `Number` happens at save time in `computeTotals()` / `handleSave()`).
- Removed `pattern="[0-9]*"` from the qty input and changed `inputMode` from `"numeric"` to `"decimal"`.

**Result:** Decimal quantities and unit prices (e.g., `19.99`, `0.5`) can be typed normally. Totals are computed correctly on save.

---

## Bug 5: AI endpoint has no login check

**Symptom:** `POST /api/ai/generate` works without a login token, allowing unauthenticated users to consume Gemini quota.

**Root cause:** `backend/routes/aiInvoiceRouter.js` did not apply the `requireAuth` middleware, unlike the invoice and business profile routers.

**Fix:** `backend/routes/aiInvoiceRouter.js:1-10`
- Imported `requireAuth` from `../middleware/requireAuth.js`.
- Added `aiInvoiceRouter.use(requireAuth)` so all routes on this router (currently `/generate`) require a valid JWT.

**Result:** Unauthenticated calls to `/api/ai/generate` return `401 Authentication required`. Authenticated calls proceed normally.

---

## Deep-dive re-verification (2026-11-26)

Each fix was re-checked line-by-line against the current source:

| Bug | File / location | Status |
|-----|-----------------|--------|
| 1 | `Invoices.jsx:506,520,529-534` + `AiInvoiceModal.jsx:38-45,93` | Fixed — sends `aiInvoice` (not `.data`); create errors now thrown and shown in modal |
| 2 | `AppShell.jsx:14,267-354` | Fixed — overlay wrapped in `{mobileOpen && (...)}`; closes via X (`:282`) and backdrop (`:271`) |
| 3 | `businessProfileRouter.js:31-38,45-52` + `businessProfileController.js:11-13` + `BusinessProfile.jsx:204-206` | Fixed — multer accepts `logo`/`stamp`/`signature`; controller reads both names |
| 4 | `CreateInvoice.jsx:251-261,1219-1250` + `computeTotals` `:104-111` | Fixed — qty/unitPrice stored as raw strings; `inputMode="decimal"`, no `pattern`; Number() only at compute/save |
| 5 | `aiInvoiceRouter.js:4,10` | Fixed — `aiInvoiceRouter.use(requireAuth)` |

All five bugs are resolved. Bug 1 required one extra change (surfacing the create-invoice error) which has now been applied.

## Verification

All fixes were verified against a running backend (`http://localhost:4000`) connected to MongoDB Atlas:

| Test | Result |
|------|--------|
| `POST /api/ai/generate` without token | `401 Authentication required` ✓ |
| `POST /api/ai/generate` with valid token | Request reaches handler (not blocked) ✓ |
| `POST /api/businessProfile/` with `logo`/`stamp`/`signature` fields | `201 Created`, URLs returned ✓ |
| `POST /api/invoices` with `unitPrice: 150.50` | `201`, subtotal 301 = 2 × 150.50 ✓ |
| `GET /api/invoices` with auth | `200`, invoice list returned ✓ |
| `POST /api/auth/register` + `POST /api/auth/login` | `201` / `200`, JWT issued ✓ |

**Note on frontend runtime (RESOLVED 2026-11-26):** The dev server and build previously died at the CSS compile step on Windows + Node v24.20.0 with no JS error (`next dev`/`next build` printed "Creating an optimized production build ..." / "Compiling ..." then exited 1). This was **not** a Turbopack-only issue and **not** merely an environment incompatibility — it was the `flex-ui-animates` Tailwind plugin. Loading/calling that plugin corrupts the Node process during Tailwind/PostCSS processing (a native crash that bypasses the config's `try/catch`), which took the whole pipeline down.

Diagnosis (each verified by running the Tailwind v3 CLI directly and capturing the real exit code via the .NET Process API, because PowerShell 5.1 masks native stderr as a terminating `NativeCommandError`):
- Minimal config (no plugin, empty theme) → exit 0, CSS emitted.
- Real theme inlined + `plugins: []` → exit 0, CSS emitted (theme is fine).
- Real config (loads `flex-ui-animates`) → exit 1, "Rebuilding..." then silent death, no CSS.

Fixes applied to the frontend:
- `frontend/tailwind.config.js` — removed the `flex-ui-animates` plugin from `plugins` (the app uses none of its classes; all animations are hand-written in `app/globals.css`).
- `frontend/package.json` — `dev`/`build` now pass `--webpack` (documented Next.js 16 opt-out of Turbopack, which also crashes on Windows + Node 24 with `os error 10054`). Added `dev:turbo`/`build:turbo` for macOS/Linux.
- `frontend/next.config.js` — set `outputFileTracingRoot: __dirname` to stop Next inferring the monorepo parent (two lockfiles) as the workspace root.

Verified after the fix (Node v24.20.0, Windows):
- `npx tailwindcss ...` → exit 0, full CSS (75,967 bytes).
- `next build --webpack` → exit 0, all 11 routes generated.
- `next dev --webpack` → Ready in ~1s; `GET /login` → 200, `GET /signup` → 200, no crash.

**Environment variables required:**
- `backend/.env`: `JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY` (already present)
- `frontend/.env`: `VITE_CLERK_PUBLISHABLE_KEY` (not used by custom AuthContext; optional)

**Run:**
```bash
# Backend (port 4000)
cd backend && npm start

# Frontend (port 5173)
cd frontend && npm run dev        # webpack (default, stable on Windows + Node 24)
# cd frontend && npm run dev:turbo   # Turbopack (macOS/Linux)
```

---

## Live end-to-end verification (2026-11-26)

Both servers were started (backend :4000, frontend :5173) and the app was driven in a real
browser (Playwright/Chrome). Logged in with the provided account
(the supplied test account) and exercised every major flow.

| Flow | Result |
|------|--------|
| Login (`/login`) | ✅ Redirects to `/app/dashboard`; authenticated test account shown |
| Dashboard | ✅ Stats + recent invoices render; count updates after create |
| Create Invoice (manual) | ✅ Saved to MongoDB; appears in list; navigates to list |
| Decimal qty/price (bug #4) | ✅ 2 × `19.99` → line `$39.98`, tax 18% `$7.20`, total `$47.18` |
| Create with AI (bug #1) | ✅ Generates, saves, and opens the edit page (verified live) |
| Business Profile uploads (bug #3) | ✅ logo/stamp/signature upload, save, and persist (`/uploads/...` URLs) |
| Invoice Preview | ✅ Shows company logo, stamp, signature, line items, totals |
| Invoice Edit | ✅ Loads saved invoice with correct values |
| Mobile menu (bug #2) | ✅ Hidden by default at 390px; opens on hamburger; closes via X |

**AI note (RESOLVED):** With a valid `GEMINI_API_KEY` the AI flow works end-to-end — the modal
calls `/api/ai/generate`, the invoice is saved, and the edit page opens. Two things were fixed:
1. **Model names were retired.** The old `gemini-2.5-*` candidates now return
   `404 "no longer available to new users"` for new keys. `backend/routes/aiInvoiceRouter.js`
   `MODEL_CANDIDATES` now uses current models (`gemini-flash-lite-latest`, `gemini-flash-latest`,
   `gemini-3.8-flash`, `gemini-3.5-flash`); the request loop falls through on 503/quota/model errors.
2. The key in `backend/.env` must be valid (the previous one was rejected). Restart the backend
   after changing `.env` (env is read at startup).

Verified live: pasting the GreenVibe logo brief created `INV-6293` (client GreenVibe, $120.00) and
redirected to `/app/invoices/INV-6293/edit`. Backend `POST /api/ai/generate` returns 401 without a
token (bug #5).

### Two additional config fixes made during verification
- `frontend/next.config.js` — added `allowedDevOrigins: ["127.0.0.1"]`. Next 16 blocks the dev
  HMR websocket from `127.0.0.1` by default, which stalled hydration (the page rendered but the
  login form did a native GET submit and buttons were dead). With this, HMR connects and the app
  hydrates. Open the app via `http://localhost:5173` (or `127.0.0.1`) — both work now.
- `backend/server.js` — CORS was hardcoded to `http://localhost:5173` only, so requests from
  `127.0.0.1` or the LAN IP failed with `net::ERR_FAILED`. Replaced with an origin function that
  allows `localhost`, `127.0.0.1`, and private-network IPs (192.168/10/172.16-31) on any port.
  Auth is Bearer-token (no cookies), so this is safe.

### Temporary test data
Development verification created temporary invoice and business-profile records with placeholder image uploads. Review the test account and remove any temporary records before production handoff.

---

## Fix: "Create with AI / Preview" 404 on a client UUID (2026-11-26)

**Symptom:** After creating/previewing an invoice the console showed
`GET /api/invoices/<uuid> 404 (Not Found)` (e.g. `.../e33840b2-560a-4922-a49c-116560828103`)
from `InvoicePreview.jsx`.

**Cause:** A brand-new (unsaved) invoice has a client-side `id` generated by `uid()`
(`crypto.randomUUID()`), set in `buildDefaultInvoice()`. `handlePreview()` stashes the draft in
`sessionStorage` via `setNavState(uuid, draft)` and navigates to `/preview/<uuid>`; the preview
page reads it with `getNavState(id)`. But `getNavState()` **deletes the entry on read**, and both
`InvoicePreview` and `CreateInvoice` called it on **every render**. Under React StrictMode
(`reactStrictMode: true`, dev double-render) the second render saw `null` and fell back to a
server fetch using the UUID — which the API correctly 404s (it only resolves a Mongo ObjectId or
an `INV-` number). The backend is behaving correctly; the bug was the frontend misusing the id.

**Fix (`frontend`):**
- `components/InvoicePreview.jsx` & `components/CreateInvoice.jsx` — read the handoff state **once
  per mount** via a `useRef` guard instead of every render, so StrictMode can't consume-then-lose it.
- `components/InvoicePreview.jsx` — the server fetch now only runs for ids the API can resolve
  (`/^[0-9a-fA-F]{24}$/` ObjectId or `/^INV-/i`); a client UUID never hits the network.

**Verified live:** Create → **Preview** (unsaved) → URL `/preview/<uuid>` renders the draft with
**no** `/api/invoices/<uuid>` request and no 404; **Edit Invoice** from that preview loads the draft
(client, qty, price) with no 404.
