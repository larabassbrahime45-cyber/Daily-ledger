import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import { errorMessage } from "@/lib/errors";
import {
  fetchLedgerServer,
  insertAliServer,
  insertDailyServer,
  insertIncomeServer,
  insertMonthlyServer,
} from "@/lib/ledger-server";
import { requireWorkerRole, readRoleFromRequest } from "@/lib/role-session";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";
import type { LedgerData } from "@/lib/types";

const MAX_ITEMS_PER_COLLECTION = 200;
const MAX_TOTAL_ITEMS = 500;

function countItems(local: LedgerData) {
  return (
    (local.incomes?.length ?? 0) +
    (local.dailyExpenses?.length ?? 0) +
    (local.monthlyExpenses?.length ?? 0) +
    (local.aliExpenses?.length ?? 0)
  );
}

export async function POST(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  // Allow migrate during first boot before a role cookie exists; once a role
  // is chosen, only workers may push local rows.
  const role = readRoleFromRequest(request);
  if (role === "owner") {
    const denied = requireWorkerRole(request);
    if (denied) return denied;
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  await ensureSchema();

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 512_000) {
    return NextResponse.json(
      { error: "Migrate payload is too large" },
      { status: 413, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  let local: LedgerData;
  try {
    local = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (
    (local.incomes?.length ?? 0) > MAX_ITEMS_PER_COLLECTION ||
    (local.dailyExpenses?.length ?? 0) > MAX_ITEMS_PER_COLLECTION ||
    (local.monthlyExpenses?.length ?? 0) > MAX_ITEMS_PER_COLLECTION ||
    (local.aliExpenses?.length ?? 0) > MAX_ITEMS_PER_COLLECTION ||
    countItems(local) > MAX_TOTAL_ITEMS
  ) {
    return NextResponse.json(
      { error: "Migrate payload has too many records" },
      { status: 413, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const remote = await fetchLedgerServer();
    const remoteEmpty =
      remote.incomes.length === 0 &&
      remote.dailyExpenses.length === 0 &&
      remote.monthlyExpenses.length === 0 &&
      remote.aliExpenses.length === 0;
    const localEmpty = countItems(local) === 0;

    if (!remoteEmpty || localEmpty) {
      return NextResponse.json(remote, {
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    // Sequential inserts avoid flooding the database connection pool.
    for (const e of local.incomes ?? []) {
      await insertIncomeServer({
        id: e.id,
        date: e.date,
        amount: e.amount,
        kind: e.kind,
        bankName: e.bankName,
        note: e.note,
        createdAt: e.createdAt,
      });
    }
    for (const e of local.dailyExpenses ?? []) {
      await insertDailyServer({
        id: e.id,
        date: e.date,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      });
    }
    for (const e of local.monthlyExpenses ?? []) {
      await insertMonthlyServer({
        id: e.id,
        month: e.month,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      });
    }
    for (const e of local.aliExpenses ?? []) {
      await insertAliServer({
        id: e.id,
        date: e.date,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      });
    }

    const next = await fetchLedgerServer();
    return NextResponse.json(next, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: errorMessage(error, "Migration failed") },
      { status: 500, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
