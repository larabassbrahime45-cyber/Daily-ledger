import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import { insertMonthlyServer } from "@/lib/ledger-server";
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
    month?: string;
    amount?: number;
    description?: string;
    location?: string;
    id?: string;
    createdAt?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.month || typeof body.amount !== "number") {
    return NextResponse.json({ error: "Invalid expense payload" }, { status: 400 });
  }

  try {
    const created = await insertMonthlyServer({
      id: body.id,
      month: body.month,
      amount: body.amount,
      description: body.description ?? "",
      location: body.location ?? "",
      createdAt: body.createdAt,
    });
    return NextResponse.json(created);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create expense";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
