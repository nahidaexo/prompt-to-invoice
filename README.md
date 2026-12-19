# PromptToInvoice

AI-assisted invoice creation and management built with **Next.js 16**, **React 19**, **Node.js**, **Express 5**, **MongoDB**, and **Google Gemini**.

## Features

- Generate invoice drafts from natural-language prompts using Google Gemini.
- Create, edit, preview, and manage invoices.
- Manage business details, logo, stamp, and signature uploads.
- Dashboard with invoice information and analytics.
- JWT-based authentication for protected application and API routes.
- Support for decimal quantities and prices.
- Responsive interface with a collapsible mobile navigation menu.
- Multi-currency invoice support (including USD and EUR).

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, Tailwind CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| AI | Google Gemini via `@google/genai` |
| File uploads | Multer |

## Project structure

```text
PromptToInvoice/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/          # Runtime uploads; not committed
│   └── server.js
├── frontend/
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── public/
│   └── package.json
├── FIXES.md
├── package.json
└── README.md
```

## Requirements

- Node.js (use a current supported LTS release).
- npm.
- A MongoDB connection string.
- A Google Gemini API key.

## Getting started

### 1. Install dependencies

From the repository root:

```bash
npm run install:all
```

### 2. Configure environment variables

Create `backend/.env`:

```env
PORT=4000
JWT_SECRET=replace_with_a_long_random_secret
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

The backend requires `JWT_SECRET`, `MONGODB_URI`, and `GEMINI_API_KEY`. Keep real credentials private and never commit `.env` files.

The frontend uses the backend API configuration in its source. A legacy `VITE_CLERK_PUBLISHABLE_KEY` value is not required for the current custom JWT authentication flow.

### 3. Start the application

From the repository root:

```bash
npm run dev
```

This starts both services:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000

You can also start each service separately.

**Backend**

```bash
cd backend
npm start
```

**Frontend**

```bash
cd frontend
npm run dev
```

The frontend's default development and production scripts use Next.js with Webpack for a stable Windows development/build workflow. Optional Turbopack scripts are available as `npm run dev:turbo` and `npm run build:turbo` from the `frontend/` directory.

## Production build

Build the frontend:

```bash
cd frontend
npm run build
npm start
```

The production frontend runs on port `5173` using the current start script. Start the backend separately with `cd backend && npm start`.

## Deploying to Vercel

The repository holds two deployable apps. Create two Vercel projects from the
same Git repository and set each project's **Root Directory** to the folder
below. No `vercel.json` is needed: Vercel auto-detects both Next.js and
Express.

### 1. Backend project (`backend`)

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Framework Preset | Express (auto-detected) |
| Environment variables | `JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY`, `CORS_ORIGINS`, `PUBLIC_API_URL` |

```env
JWT_SECRET=replace_with_a_long_random_secret
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
CORS_ORIGINS=https://your-frontend.vercel.app
PUBLIC_API_URL=https://your-backend.vercel.app
```

- `backend/server.js` exports the Express app (`export default app`) and only
  calls `app.listen` when it is not running on Vercel, so the same file works
  locally and as a Vercel Function.
- The Mongoose connection is cached per instance, and every `/api` request
  waits for it. A database outage answers `503` instead of crashing.
- `CORS_ORIGINS` is a comma-separated list of allowed browser origins.
  `localhost`, private-network hosts and `*.vercel.app` are always allowed.
- `PUBLIC_API_URL` is the absolute origin stored in uploaded-file links; when
  unset, the request origin is used.
- In MongoDB Atlas, allow Vercel's egress IPs (`0.0.0.0/0` unless you use Vercel
  Secure Compute).

### 2. Frontend project (`frontend`)

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Next.js (auto-detected) |
| Environment variable | `NEXT_PUBLIC_API_URL` |

```env
NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
```

`NEXT_PUBLIC_API_URL` is read in `frontend/lib/apiBase.js` and inlined at build
time, so set it before the first deployment and redeploy after changing it.
When it is unset, requests fall back to `http://localhost:4000`.

### Deployed limitations

- **Uploads are ephemeral.** Vercel's filesystem is read-only except `/tmp`, so
  `UPLOAD_DIR` defaults to `/tmp/uploads` there. Files disappear when the
  function instance recycles; use a mounted volume or object storage (S3/R2) if
  uploaded logos, stamps and signatures must persist.
- **4.5 MB request body limit.** Vercel rejects larger request bodies, which caps
  upload size regardless of the Express `20mb` JSON limit.
- **AI generation duration.** `/api/ai/generate` can try several Gemini models;
  raise the function's max duration in the Vercel project settings if it times
  out.

## API overview

The backend exposes REST endpoints under `/api`, including:

| Area | Common operations |
| --- | --- |
| Authentication | Register and login |
| Invoices | List, create, retrieve, update, and delete invoices |
| Business profile | Retrieve, create, and update profile details and uploaded assets |
| AI invoice generation | Generate invoice data from a text prompt |

Protected endpoints require a valid JWT in the authorization header. The AI generation route is protected by authentication middleware to prevent unauthenticated use of the Gemini API quota.

## Bug fixes and verification

See [FIXES.md](./FIXES.md) for the reported issues, root causes, implemented fixes, and verification notes. The documented work includes:

1. Correcting the AI invoice payload and surfacing save errors.
2. Fixing the mobile navigation overlay state.
3. Aligning business-profile upload field names with Multer.
4. Allowing decimal quantities and unit prices while typing.
5. Requiring authentication for AI invoice generation.
6. Resolving additional frontend build/runtime and invoice-preview issues.

## Security

- Never commit `.env` files, API keys, database credentials, JWT secrets, or private test-account details.
- Use a strong, unique `JWT_SECRET` in each environment.
- Restrict CORS origins to the frontend domains you trust when deploying.
- Review uploaded-file storage and access rules before deploying to production.
- Use test data for development and remove temporary test records before handing the application over.

## License

MIT
