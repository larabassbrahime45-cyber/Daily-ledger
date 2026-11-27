# Daily Ledger

Mobile-friendly web app to track business income and expenses. Opens straight into a shared dashboard — no role gate and no Cursor sign-in when you share the public unlock link.

## What it does

- Log each income transaction (cash or bank)
- Growing daily expense list (amount, what for, place)
- Monthly expenses and expenses paid by Professor Ali
- Daily income and daily net profit
- Month summary with final net profit after all deductions
- Charts of income/profit across days and by banks vs cash

> **Rule:** Daily net = income − daily expenses. Final net = sum of daily net − monthly − Professor Ali.

The interface supports Arabic and English. Currency is Mauritanian ouguiya (MRU). Banks: Bankily, Masrifi, BCI, Click, Sedad, Bim.

## Sharing (Public)

1. Publish the app as **Public**.
2. Set secret `LEDGER_ACCESS_CODE` to any shared value you choose.
3. Send people this link (replace with your code):

`https://daily-ledger.apps.grok.bot/?code=YOUR_CODE`

Anyone with that link opens the dashboard directly. No Cursor account, no login screen, no role picker.

## Data & security

Ledger records live in **Supabase Postgres**. The browser never talks to Supabase directly and never receives project URL or keys.

- API routes accept a verified Cursor identity **or** a valid shared-access cookie from `LEDGER_ACCESS_CODE`
- Server uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY` only
- Schema: `supabase/migrations/001_ledger.sql` (RLS on; anon/authenticated revoked)

Bind these secrets for the published app:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_DB_PASSWORD`
- `LEDGER_ACCESS_CODE`

Devices sync by polling the same API every few seconds.

## Run locally

```bash
cp .env.example .env.local
# fill in SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_DB_PASSWORD, LEDGER_ACCESS_CODE
npm install
npm run dev
```

Dev server defaults to port **3847**.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase.
