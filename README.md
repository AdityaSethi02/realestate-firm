# Tandon Realty

Next.js property site with Supabase Auth/Postgres/Storage, Prisma, admin CMS, enquiries (Resend), favorites, and saved-search alerts.

## Stack

- **Next.js** (App Router) — public site + `/admin` + API routes
- **Prisma 7** + Supabase Postgres
- **Supabase Auth** (email + Google) and **Storage** (`property-images`)
- **Resend** — enquiry + saved-search emails
- **Cloudflare Turnstile** — optional spam protection on forms

## Local setup

1. Copy `.env.example` → `.env` and fill Supabase, `DATABASE_URL` / `DIRECT_URL`, `ADMIN_EMAIL`, `CRON_SECRET`.
2. In Supabase: Auth redirect `http://localhost:3000/auth/callback`, Confirm email **off** for local, public bucket `property-images`.
3. Install and seed:

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up with an email listed in `ADMIN_EMAIL` to access `/admin`.

## Useful scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Local UI + API |
| `npm run db:push` | Sync Prisma schema |
| `npm run db:seed` | Seed from `src/data/mock` (seed-only) |
| `npm run db:studio` | Browse DB |
| `npm run typecheck` | TypeScript |

## Production notes

- Set the same env vars on Vercel (including `APP_URL`).
- `vercel.json` schedules daily `/api/cron/saved-search-alerts` (also keeps Supabase free projects warm). Set `CRON_SECRET`.
- Optional: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`.
- Site contact/hours/social are editable in **Admin → Settings** and shown on the public site.
