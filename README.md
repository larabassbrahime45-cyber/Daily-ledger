# Daily Ledger

Mobile-friendly web app to track business income and expenses. Opens straight into a shared dashboard with full entry and reports access — no in-app access code or role gate. Published as a private Cursor app so only signed-in viewers you allow can use it.

## What it does

- Log each income transaction (cash or bank)
- Growing daily expense list (amount, what for, place)
- Monthly expenses and expenses paid by Professor Ali
- Daily income and daily net profit
- Month summary with final net profit after all deductions
- Charts of income/profit across days and by banks vs cash

> **Rule:** Daily net = income − daily expenses. Final net = sum of daily net − monthly − Professor Ali.

The interface supports Arabic and English. Currency is Mauritanian ouguiya (MRU). Banks: Bankily, Masrifi, BCI, Click, Sedad, Bim.

## Data & security

Ledger records live in **Supabase Postgres**. The browser never talks to Supabase directly and never receives project URL or keys.

- API routes require a verified Cursor identity (private/team app sign-in)
- Server uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY` only
- Schema: `supabase/migrations/001_ledger.sql` (RLS on; anon/authenticated revoked)

Bind these secrets for the published app:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_DB_PASSWORD`

Devices sync by polling the same API every few seconds.

## Run locally

```bash
cp .env.example .env.local
# fill in SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_DB_PASSWORD
npm install
npm run dev
```

Dev server defaults to port **3847**.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase.
