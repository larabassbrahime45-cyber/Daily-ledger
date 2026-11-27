import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import {
  fetchLedgerServer,
  insertAliServer,
  insertDailyServer,
  insertIncomeServer,
  insertMonthlyServer,
} from "@/lib/ledger-server";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";
import type { LedgerData } from "@/lib/types";

export async function POST(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 },
    );
  }

  await ensureSchema();

  let local: LedgerData;
  try {
    local = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const remote = await fetchLedgerServer();
    const remoteEmpty =
      remote.incomes.length === 0 &&
      remote.dailyExpenses.length === 0 &&
      remote.monthlyExpenses.length === 0 &&
      remote.aliExpenses.length === 0;
    const localEmpty =
      !local ||
      ((local.incomes?.length ?? 0) === 0 &&
        (local.dailyExpenses?.length ?? 0) === 0 &&
        (local.monthlyExpenses?.length ?? 0) === 0 &&
        (local.aliExpenses?.length ?? 0) === 0);

    if (!remoteEmpty || localEmpty) {
      return NextResponse.json(remote);
    }

    await Promise.all([
      ...(local.incomes ?? []).map((e) =>
        insertIncomeServer({
          id: e.id,
          date: e.date,
          amount: e.amount,
          kind: e.kind,
          bankName: e.bankName,
          note: e.note,
          createdAt: e.createdAt,
        }),
      ),
      ...(local.dailyExpenses ?? []).map((e) =>
        insertDailyServer({
          id: e.id,
          date: e.date,
          amount: e.amount,
          description: e.description,
          location: e.location,
          createdAt: e.createdAt,
        }),
      ),
      ...(local.monthlyExpenses ?? []).map((e) =>
        insertMonthlyServer({
          id: e.id,
          month: e.month,
          amount: e.amount,
          description: e.description,
          location: e.location,
          createdAt: e.createdAt,
        }),
      ),
      ...(local.aliExpenses ?? []).map((e) =>
        insertAliServer({
          id: e.id,
          date: e.date,
          amount: e.amount,
          description: e.description,
          location: e.location,
          createdAt: e.createdAt,
        }),
      ),
    ]);

    const next = await fetchLedgerServer();
    return NextResponse.json(next);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Migration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
