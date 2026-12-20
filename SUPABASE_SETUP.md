# Supabase setup

The application now uses Supabase Auth, PostgreSQL, and the private Storage bucket `business-assets`. Existing MongoDB records are intentionally not imported; this project starts with an empty Supabase database.

## Vercel environment variables

Set these values in the Vercel project for **Production, Preview, and Development** as appropriate:

### Frontend
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Supabase publishable key.
- `NEXT_PUBLIC_API_URL`: leave empty for the same-domain Vercel rewrite. For local development only, set it to `http://localhost:4000`.

### Backend (server-only)
- `SUPABASE_URL`: same Supabase project URL.
- `SUPABASE_SECRET_KEY`: create a server-side secret key in Supabase API Keys. Never add this value to a `NEXT_PUBLIC_*` variable or frontend file.
- `SUPABASE_STORAGE_BUCKET`: `business-assets`.
- `GEMINI_API_KEY`: required for AI invoice generation.
- `CORS_ORIGINS`: optional comma-separated list of allowed browser origins.

Do not configure `MONGODB_URI` or `JWT_SECRET` for this version.

## Supabase Auth

Set the Auth Site URL to the deployed app origin and add the deployed origin plus local development origin to the allowed redirect URLs. If email confirmation is enabled, users must confirm their email before signing in.

## Storage

The `business-assets` bucket must remain private. Backend uploads use the server-only Supabase key and store objects beneath the authenticated user's UUID. The API returns time-limited signed URLs for display.

## Verification checklist

1. Confirm the frontend publishable key and backend secret key are configured separately.
2. Register a new account and verify the email if confirmation is enabled.
3. Sign in, create a business profile, upload a logo, and confirm the image preview loads.
4. Create, edit, list, and delete an invoice.
5. Check team, reports, subscription, and API-key endpoints with the relevant plan.
6. Confirm the Vercel deployment health endpoint at `/api/health`.

The backend secret key must never be committed to this repository.
