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

The app is wired to Supabase via `@supabase/ssr`:

- Browser client: `src/utils/supabase/client.ts`
- Server client: `src/utils/supabase/server.ts`
- Session refresh proxy: `src/proxy.ts` (Next.js 16)

Copy `.env.example` to `.env.local` and set:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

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
