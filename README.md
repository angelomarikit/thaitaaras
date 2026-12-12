# Thai Taaras Wellness Spa

Thai wellness spa website + admin CMS for **Thai Taaras Wellness Spa** (six branches across Cavite, Muntinlupa, Laguna, and Manila).

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion, Lucide React
- React Hook Form + Zod
- React Helmet Async
- Supabase CMS (`cms_*` tables, slug-scoped)
- Vercel-ready SPA routing

## Site isolation

All data is scoped to business slug:

```
thai-taaras-wellness-spa
```

Tables use the `cms_*` prefix so they can share a Supabase project with other sites without overwriting each other.

## Supabase SQL (run once)

1. Open your Supabase project in the dashboard.
2. SQL Editor → New query.
3. Run in order:

```
supabase/migrations/001_thai_taaras_cms_schema.sql   -- shared CMS schema
supabase/migrations/006_thai_taaras_wellness_spa_seed.sql   -- branches + content (authoritative)
supabase/migrations/007_thai_taaras_media_bucket.sql   -- optional uploads bucket
```

Also run `002` / `003` for storage + RLS, `004` for staff branch column, and `011` if admin login gets 403.  
Staff `branch` values must match branch **names** in settings: Bacoor, Alabang, Los Baños, Masapang, Pagsanjan, Bay (Cavite, Muntinlupa, Laguna, Manila metro).

## Environment

Copy `.env.example` to `.env` and set:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `VITE_SITE_SLUG=thai-taaras-wellness-spa`
- `VITE_SITE_URL` (production URL)

Without Supabase env vars, the public site still runs using **mock data** in `src/data/mockData.ts`.

## Develop

```bash
npm install
npm run dev
```

Admin: `/admin/login` (mock auth when Supabase Auth is not wired).

## Build

```bash
npm run build
npm run preview
```

See [DEPLOY.md](./DEPLOY.md) for Vercel + Supabase setup details.