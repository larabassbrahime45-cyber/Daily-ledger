import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema } from "@/lib/ensure-schema";
import { errorMessage } from "@/lib/errors";
import { normalizeDateInput } from "@/lib/format";
import { insertMonthlyServer } from "@/lib/ledger-server";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  await ensureSchema();

  let body: {
    month?: string;
    date?: string;
    amount?: number;
    description?: string;
    location?: string;
    id?: string;
    createdAt?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const exactDate =
    typeof body.date === "string" && body.date.trim()
      ? normalizeDateInput(body.date)
      : null;
  if (typeof body.date === "string" && body.date.trim() && !exactDate) {
    return NextResponse.json(
      { error: "Invalid expense payload" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const month = exactDate
    ? exactDate.slice(0, 7)
    : typeof body.month === "string" && /^\d{4}-\d{2}$/.test(body.month)
      ? body.month
      : "";

  if (
    !month ||
    typeof body.amount !== "number" ||
    !Number.isFinite(body.amount) ||
    body.amount < 0
  ) {
    return NextResponse.json(
      { error: "Invalid expense payload" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const created = await insertMonthlyServer({
      id: body.id,
      month,
      date: exactDate ?? undefined,
      amount: body.amount,
      description: body.description ?? "",
      location: body.location ?? "",
      createdAt: body.createdAt,
    });
    return NextResponse.json(created, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: errorMessage(error, "Failed to create expense") },
      { status: 500, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
