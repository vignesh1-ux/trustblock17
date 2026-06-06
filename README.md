# TrustBlock 17

Every Rupee Clear. Every Resident Safe.

Block 17 Money, Safety & Complaint App. Independent React app with clean original code and branding.

## Local Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Environment

Create `.env.local` from `.env.example`.

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_DEMO_MODE=true
```

If Supabase values are missing, app stays usable with local demo data and shows `Demo data shown`.

Set `VITE_DEMO_MODE=false` to hide demo role switching and require login.

## Supabase Setup

1. Create Supabase project.
2. Open SQL editor.
3. Run `supabase/migrations/001_schema.sql`.
4. Run `supabase/seed.sql` for demo records.
5. Add site URL in Auth settings after Netlify deploy.
6. Add storage buckets if SQL storage insert is not allowed in dashboard project:
   - `payment-proofs`
   - `expense-bills`
   - `expense-photos`
   - `complaint-photos`
   - `announcement-attachments`

## Netlify

Build command:

```bash
npm run build
```

Publish directory:

```bash
dist
```

Environment variables:

```bash
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_DEMO_MODE
```

## Working Pages

- Home
- Money
- Where Did Money Go
- My Floor
- My House
- Complaints
- Safety
- Notices
- Committee
- Festival Fund
- Reports
- Visitor Log
- Activity History
- Collections
- Expense Approvals
- Settings
- Login / Demo Role Selector

## Demo Roles

President, Vice President, Secretary, Treasurer, Floor Incharge, Owner, Tenant, Security, Worker, Auditor.

## Demo Only

Proof previews, call actions, report downloads, visitor entry, complaint state, payment entry.

## Production Ready

React/Vite app shell, mobile-first UI, INR formatter, role-aware UI, Supabase client fallback, SQL schema, RLS draft, Netlify config, PWA manifest.
