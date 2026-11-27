import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import { insertIncomeServer } from "@/lib/ledger-server";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";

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

  let body: {
    date?: string;
    amount?: number;
    kind?: "cash" | "bank";
    bankName?: string;
    note?: string;
    id?: string;
    createdAt?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    !body.date ||
    typeof body.amount !== "number" ||
    !body.kind ||
    (body.kind !== "cash" && body.kind !== "bank")
  ) {
    return NextResponse.json({ error: "Invalid income payload" }, { status: 400 });
  }

  try {
    const created = await insertIncomeServer({
      id: body.id,
      date: body.date,
      amount: body.amount,
      kind: body.kind,
      bankName: body.bankName ?? "",
      note: body.note ?? "",
      createdAt: body.createdAt,
    });
    return NextResponse.json(created);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create income";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
