import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { ensureSchema, schemaFailureMessage } from "@/lib/ensure-schema";
import { errorMessage } from "@/lib/errors";
import {
  deleteLedgerServer,
  fetchLedgerServer,
} from "@/lib/ledger-server";
import { requireWorkerRole } from "@/lib/role-session";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";
import type { LedgerData } from "@/lib/types";

const EMPTY: LedgerData = {
  incomes: [],
  dailyExpenses: [],
  monthlyExpenses: [],
  aliExpenses: [],
};

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  if (!hasSupabaseAdminConfig()) {
    return json({
      ...EMPTY,
      configured: false,
      message: "Supabase is not configured on the server yet.",
    });
  }

  const schema = await ensureSchema();

  try {
    const data = await fetchLedgerServer();
    return json({ ...data, configured: true });
  } catch (error) {
    const message = errorMessage(error, "Failed to load ledger");
    const schemaHint = schema.ok
      ? undefined
      : schema.error ?? schemaFailureMessage() ?? undefined;
    return json(
      {
        error: schemaHint
          ? `${message} (schema setup: ${schemaHint})`
          : message,
      },
      500,
    );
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

  const denied = requireWorkerRole(request);
  if (denied) return denied;

  if (!hasSupabaseAdminConfig()) {
    return json({ error: "Supabase is not configured" }, 503);
  }

  const { searchParams } = new URL(request.url);
  const kindRaw = searchParams.get("kind");
  const id = searchParams.get("id");

  if (!kindRaw || !isDeleteKind(kindRaw) || !id) {
    return json({ error: "kind and id are required" }, 400);
  }

  await ensureSchema();

  try {
    await deleteLedgerServer(kindRaw, id);
    return json({ ok: true });
  } catch (error) {
    return json({ error: errorMessage(error, "Failed to delete") }, 500);
  }
}
