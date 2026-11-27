# Daily Ledger

Mobile-friendly web app to track business income and expenses between **Worker** and **Owner**.

## What it does

On open, choose your role:

### Worker
- Log each income transaction (cash or bank name you type yourself)
- Growing daily expense list (amount, what for, place)
- Monthly expenses for logging only
- Expenses paid by Professor Ali

### Owner
- Daily income and daily net profit
- Daily expenses and Professor Ali expenses
- Monthly expenses (display only — **not included in profit**)
- Chart of income and profit across days
- Chart of income by banks vs cash

> **Rule:** Net profit = income − daily expenses only.

Data is stored locally in the browser (localStorage) on this device. The interface is English.

## Supabase

Ledger records (income, daily/monthly/Ali expenses) are stored in **Supabase Postgres** and synced live with Realtime.

- Browser client: `src/utils/supabase/client.ts`
- Server client: `src/utils/supabase/server.ts`
- Session refresh proxy: `src/proxy.ts` (Next.js 16)
- Schema: `supabase/migrations/001_ledger.sql`
- Setup route (applies migration): `POST /api/setup` — needs `SUPABASE_DB_PASSWORD`

Public URL/key live in `.env.public`. For local overrides copy `.env.example` to `.env.local`.

To create tables once: add the database password, then open `/api/setup` or let the app call it on launch.

## Run locally

```bash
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
