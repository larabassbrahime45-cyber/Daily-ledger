"use client";

import { createClient } from "@/utils/supabase/client";
import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
  PaymentKind,
} from "@/lib/types";
import { EMPTY_LEDGER } from "@/lib/types";

type IncomeRow = {
  id: string;
  date: string;
  amount: number | string;
  kind: PaymentKind;
  bank_name: string;
  note: string;
  created_at: string;
};

type ExpenseRow = {
  id: string;
  date: string;
  amount: number | string;
  description: string;
  location: string;
  created_at: string;
};

type MonthlyRow = {
  id: string;
  month: string;
  amount: number | string;
  description: string;
  location: string;
  created_at: string;
};

function num(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

function mapIncome(row: IncomeRow): IncomeEntry {
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    kind: row.kind,
    bankName: row.bank_name ?? "",
    note: row.note ?? "",
    createdAt: row.created_at,
  };
}

function mapDaily(row: ExpenseRow): DailyExpense {
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  };
}

function mapMonthly(row: MonthlyRow): MonthlyExpense {
  return {
    id: row.id,
    month: row.month,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  };
}

function mapAli(row: ExpenseRow): AliExpense {
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  };
}

export async function fetchLedger(): Promise<LedgerData> {
  const supabase = createClient();
  const [incomes, daily, monthly, ali] = await Promise.all([
    supabase.from("incomes").select("*").order("created_at", { ascending: false }),
    supabase
      .from("daily_expenses")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("monthly_expenses")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("ali_expenses")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const firstError =
    incomes.error || daily.error || monthly.error || ali.error;
  if (firstError) {
    throw firstError;
  }

  return {
    incomes: (incomes.data as IncomeRow[] | null)?.map(mapIncome) ?? [],
    dailyExpenses: (daily.data as ExpenseRow[] | null)?.map(mapDaily) ?? [],
    monthlyExpenses:
      (monthly.data as MonthlyRow[] | null)?.map(mapMonthly) ?? [],
    aliExpenses: (ali.data as ExpenseRow[] | null)?.map(mapAli) ?? [],
  };
}

export async function insertIncome(
  entry: Omit<IncomeEntry, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("incomes")
    .insert({
      id: entry.id,
      date: entry.date,
      amount: entry.amount,
      kind: entry.kind,
      bank_name: entry.bankName,
      note: entry.note,
      created_at: entry.createdAt,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapIncome(data as IncomeRow);
}

export async function insertDailyExpense(
  entry: Omit<DailyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("daily_expenses")
    .insert({
      id: entry.id,
      date: entry.date,
      amount: entry.amount,
      description: entry.description,
      location: entry.location,
      created_at: entry.createdAt,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapDaily(data as ExpenseRow);
}

export async function insertMonthlyExpense(
  entry: Omit<MonthlyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("monthly_expenses")
    .insert({
      id: entry.id,
      month: entry.month,
      amount: entry.amount,
      description: entry.description,
      location: entry.location,
      created_at: entry.createdAt,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapMonthly(data as MonthlyRow);
}

export async function insertAliExpense(
  entry: Omit<AliExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("ali_expenses")
    .insert({
      id: entry.id,
      date: entry.date,
      amount: entry.amount,
      description: entry.description,
      location: entry.location,
      created_at: entry.createdAt,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapAli(data as ExpenseRow);
}

export async function deleteLedgerRow(
  kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
  id: string,
) {
  const table =
    kind === "incomes"
      ? "incomes"
      : kind === "dailyExpenses"
        ? "daily_expenses"
        : kind === "monthlyExpenses"
          ? "monthly_expenses"
          : "ali_expenses";
  const supabase = createClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function migrateLocalLedgerIfNeeded(local: LedgerData) {
  const remote = await fetchLedger();
  const remoteEmpty =
    remote.incomes.length === 0 &&
    remote.dailyExpenses.length === 0 &&
    remote.monthlyExpenses.length === 0 &&
    remote.aliExpenses.length === 0;
  const localEmpty =
    local.incomes.length === 0 &&
    local.dailyExpenses.length === 0 &&
    local.monthlyExpenses.length === 0 &&
    local.aliExpenses.length === 0;

  if (!remoteEmpty || localEmpty) return remote;

  await Promise.all([
    ...local.incomes.map((e) =>
      insertIncome({
        id: e.id,
        date: e.date,
        amount: e.amount,
        kind: e.kind,
        bankName: e.bankName,
        note: e.note,
        createdAt: e.createdAt,
      }),
    ),
    ...local.dailyExpenses.map((e) =>
      insertDailyExpense({
        id: e.id,
        date: e.date,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      }),
    ),
    ...local.monthlyExpenses.map((e) =>
      insertMonthlyExpense({
        id: e.id,
        month: e.month,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      }),
    ),
    ...local.aliExpenses.map((e) =>
      insertAliExpense({
        id: e.id,
        date: e.date,
        amount: e.amount,
        description: e.description,
        location: e.location,
        createdAt: e.createdAt,
      }),
    ),
  ]);

  const { clearLocalLedger } = await import("@/lib/storage");
  clearLocalLedger();

  return fetchLedger();
}

export { EMPTY_LEDGER };
