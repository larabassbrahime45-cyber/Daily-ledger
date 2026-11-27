# Daily Ledger

Mobile-friendly web app to track business income and expenses between **Worker** and **Owner**.

## What it does

On open, choose your role:

### Worker
- Log each income transaction (cash or bank)
- Growing daily expense list (amount, what for, place)
- Monthly expenses for logging only
- Expenses paid by Professor Ali

### Owner
- Daily income and daily net profit
- Month summary with final net profit after all deductions
- Chart of income and profit across days
- Chart of income by banks vs cash

> **Rule:** Daily net = income − daily expenses. Final net = sum of daily net − monthly − Professor Ali.

The interface is English. Currency is Mauritanian ouguiya (MRU). Banks: Bankily, Masrifi, BCI, Click, Sedad, Bim.

## Data & security

Ledger records live in **Supabase Postgres**. The browser never talks to Supabase directly and never receives project URL or keys.

- API routes require either a verified Cursor identity **or** a shared access cookie
- Public sharing: set `LEDGER_ACCESS_CODE` and send `https://your-app/?code=YOUR_CODE`
- Server uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY` only
- Schema: `supabase/migrations/001_ledger.sql` (RLS on; anon/authenticated revoked)

Bind these secrets for the published app:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_DB_PASSWORD`
- `LEDGER_ACCESS_CODE` (required for Public links without Cursor login)

Devices sync by polling the same authenticated API every few seconds.

## Run locally

```bash
cp .env.example .env.local
# fill in SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_DB_PASSWORD
npm install
npm run dev
```

Then open the URL shown in the terminal (default port `3847`).

For production:

```bash
npm run build
npm start
```

## Add to phone home screen

1. Open the link in Safari or Chrome on your phone
2. Choose **Add to Home Screen**
3. It opens like a standalone app
