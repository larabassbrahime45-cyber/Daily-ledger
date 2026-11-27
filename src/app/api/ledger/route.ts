import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import {
  ensureSchema,
  markSchemaEnsured,
  schemaFailureMessage,
} from "@/lib/ensure-schema";
import { errorMessage } from "@/lib/errors";
import {
  deleteLedgerServer,
  fetchLedgerServer,
} from "@/lib/ledger-server";
import { requireDeleteRole } from "@/lib/role-session";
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

function needsSchema(message: string) {
  const lower = message.toLowerCase();
  return (
    lower.includes("could not find the table") ||
    lower.includes("schema cache") ||
    lower.includes("does not exist") ||
    lower.includes("pgrst205")
  );
}

async function loadLedgerWithSchemaFallback() {
  try {
    const data = await fetchLedgerServer();
    markSchemaEnsured();
    return { data };
  } catch (firstError) {
    const firstMessage = errorMessage(firstError, "Failed to load ledger");
    if (!needsSchema(firstMessage)) {
      return { error: firstMessage };
    }

    const schema = await ensureSchema();
    try {
      const data = await fetchLedgerServer();
      return { data };
    } catch (secondError) {
      const message = errorMessage(secondError, "Failed to load ledger");
      const schemaHint = schema.ok
        ? undefined
        : schema.error ?? schemaFailureMessage() ?? undefined;
      return {
        error: schemaHint ? `${message} (schema setup: ${schemaHint})` : message,
      };
    }
  }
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

  const result = await loadLedgerWithSchemaFallback();
  if ("error" in result && result.error) {
    return json({ error: result.error }, 500);
  }
  return json({ ...result.data, configured: true });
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

  const denied = requireDeleteRole(request);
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

  try {
    await deleteLedgerServer(kindRaw, id);
    return json({ ok: true });
  } catch (error) {
    const message = errorMessage(error, "Failed to delete");
    if (needsSchema(message)) {
      await ensureSchema();
      try {
        await deleteLedgerServer(kindRaw, id);
        return json({ ok: true });
      } catch (retryError) {
        return json({ error: errorMessage(retryError, "Failed to delete") }, 500);
      }
    }
    return json({ error: message }, 500);
  }
}
