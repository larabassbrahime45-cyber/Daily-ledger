# Adalya

Mobile-friendly ledger inspired by BBVA-style banking UI. Choose Worker (entry) or Owner (reports).

## What it does

### Worker
- Log each income transaction (cash or bank)
- Growing daily expense list (amount, what for, place)
- Monthly expenses and expenses paid by Professor Ali

### Owner
- Daily income and daily net profit
- Month summary with final net profit after all deductions
- Charts of income/profit across days and by banks vs cash

> **Rule:** Daily net = income − daily expenses. Final net = sum of daily net − monthly − Professor Ali.

The interface supports Arabic and English. Currency is Mauritanian ouguiya (MRU). Banks: Bankily, Masrifi, BCI, Click, Sedad, Bim.

## Sharing (Public / Vercel)

On **Vercel** there is no Cursor login, so the access code is required.

1. In Vercel → Project → **Settings → Environment Variables**, add:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `SUPABASE_DB_PASSWORD`
   - `LEDGER_ACCESS_CODE` (any shared secret you choose)
2. Redeploy (env vars apply only after a new deployment).
3. Open: `https://YOUR-APP.vercel.app/?code=YOUR_CODE`

That link unlocks the app and sets a cookie. Opening the bare URL without a valid cookie shows the access-code screen.

If you see **Sync: Unauthorized** with empty zeros, the API rejected the request because `LEDGER_ACCESS_CODE` is missing or you opened the site without `?code=...`.

## Data & security

Ledger records live in **Supabase Postgres**. The browser never talks to Supabase directly and never receives project URL or keys.

- API routes accept a verified Cursor identity **or** a valid shared-access cookie
- The access cookie is minted only after the shared code is verified (or when Cursor identity is already verified)
- Server uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY` only
- Schema: `supabase/migrations/001_ledger.sql` (RLS on; anon/authenticated revoked)

Required secrets (Vercel Environment Variables or Cursor app secrets):

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_DB_PASSWORD`
- `LEDGER_ACCESS_CODE`

## Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Dev server defaults to port **3847**.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase.
