import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import {
  deleteLedgerServer,
  fetchLedgerServer,
} from "@/lib/ledger-server";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";
import type { LedgerData } from "@/lib/types";

const EMPTY: LedgerData = {
  incomes: [],
  dailyExpenses: [],
  monthlyExpenses: [],
  aliExpenses: [],
};

export async function GET(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json({
      ...EMPTY,
      configured: false,
      message: "Supabase is not configured on the server yet.",
    });
  }

  await ensureSchema();

  try {
    const data = await fetchLedgerServer();
    return NextResponse.json({ ...data, configured: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load ledger";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

type DeleteKind = "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses";

function isDeleteKind(value: string): value is DeleteKind {
  return (
    value === "incomes" ||
    value === "dailyExpenses" ||
    value === "monthlyExpenses" ||
    value === "aliExpenses"
  );
}

export async function DELETE(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const kindRaw = searchParams.get("kind");
  const id = searchParams.get("id");

  if (!kindRaw || !isDeleteKind(kindRaw) || !id) {
    return NextResponse.json(
      { error: "kind and id are required" },
      { status: 400 },
    );
  }
  const kind = kindRaw;

  try {
    await deleteLedgerServer(kind, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
