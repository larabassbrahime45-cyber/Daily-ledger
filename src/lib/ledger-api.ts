"use client";

import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
  Role,
} from "@/lib/types";

function roleHeaders(role?: Role | null): HeadersInit {
  if (!role) return {};
  return { "x-ledger-role": role };
}

async function parseJson<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error: string }).error)
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return body as T;
}

export async function apiSetRole(role: Role | null) {
  const res = await fetch("/api/role", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function apiFetchLedger(): Promise<
  LedgerData & { configured?: boolean }
> {
  const res = await fetch("/api/ledger", { credentials: "same-origin" });
  return parseJson(res);
}

export async function apiMigrateLedger(
  local: LedgerData,
  role?: Role | null,
): Promise<LedgerData> {
  const res = await fetch("/api/ledger/migrate", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...roleHeaders(role),
    },
    body: JSON.stringify(local),
  });
  return parseJson(res);
}

export async function apiInsertIncome(
  entry: Omit<IncomeEntry, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
  role?: Role | null,
) {
  const res = await fetch("/api/ledger/incomes", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...roleHeaders(role),
    },
    body: JSON.stringify(entry),
  });
  return parseJson<IncomeEntry>(res);
}

export async function apiInsertDaily(
  entry: Omit<DailyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
  role?: Role | null,
) {
  const res = await fetch("/api/ledger/daily", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...roleHeaders(role),
    },
    body: JSON.stringify(entry),
  });
  return parseJson<DailyExpense>(res);
}

export async function apiInsertMonthly(
  entry: Omit<MonthlyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
  role?: Role | null,
) {
  const res = await fetch("/api/ledger/monthly", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...roleHeaders(role),
    },
    body: JSON.stringify(entry),
  });
  return parseJson<MonthlyExpense>(res);
}

export async function apiInsertAli(
  entry: Omit<AliExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
  role?: Role | null,
) {
  const res = await fetch("/api/ledger/ali", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...roleHeaders(role),
    },
    body: JSON.stringify(entry),
  });
  return parseJson<AliExpense>(res);
}

export async function apiDelete(
  kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
  id: string,
  role?: Role | null,
) {
  const res = await fetch(
    `/api/ledger?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      credentials: "same-origin",
      headers: roleHeaders(role),
    },
  );
  await parseJson<{ ok: boolean }>(res);
}
