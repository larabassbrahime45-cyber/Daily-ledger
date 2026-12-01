import { errorMessage } from "@/lib/errors";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
  PaymentKind,
} from "@/lib/types";

function throwQueryError(error: unknown): never {
  throw new Error(errorMessage(error, "Database request failed"));
}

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
  date?: string | null;
  amount: number | string;
  description: string;
  location: string;
  created_at: string;
};

function monthlyFromRow(row: MonthlyRow): MonthlyExpense {
  const date =
    row.date && /^\d{4}-\d{2}-\d{2}/.test(row.date)
      ? row.date.slice(0, 10)
      : undefined;
  return {
    id: row.id,
    month: row.month || date?.slice(0, 7) || "",
    date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  };
}

function num(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function fetchLedgerServer(): Promise<LedgerData> {
  const supabase = getSupabaseAdmin();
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

  const err = incomes.error || daily.error || monthly.error || ali.error;
  if (err) throwQueryError(err);

  return {
    incomes:
      (incomes.data as IncomeRow[] | null)?.map((row) => ({
        id: row.id,
        date: row.date,
        amount: num(row.amount),
        kind: row.kind,
        bankName: row.bank_name ?? "",
        note: row.note ?? "",
        createdAt: row.created_at,
      })) ?? [],
    dailyExpenses:
      (daily.data as ExpenseRow[] | null)?.map((row) => ({
        id: row.id,
        date: row.date,
        amount: num(row.amount),
        description: row.description ?? "",
        location: row.location ?? "",
        createdAt: row.created_at,
      })) ?? [],
    monthlyExpenses:
      (monthly.data as MonthlyRow[] | null)?.map(monthlyFromRow) ?? [],
    aliExpenses:
      (ali.data as ExpenseRow[] | null)?.map((row) => ({
        id: row.id,
        date: row.date,
        amount: num(row.amount),
        description: row.description ?? "",
        location: row.location ?? "",
        createdAt: row.created_at,
      })) ?? [],
  };
}

export async function insertIncomeServer(
  entry: Omit<IncomeEntry, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const supabase = getSupabaseAdmin();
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
  if (error) throwQueryError(error);
  const row = data as IncomeRow;
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    kind: row.kind,
    bankName: row.bank_name ?? "",
    note: row.note ?? "",
    createdAt: row.created_at,
  } satisfies IncomeEntry;
}

export async function insertDailyServer(
  entry: Omit<DailyExpense, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const supabase = getSupabaseAdmin();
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
  if (error) throwQueryError(error);
  const row = data as ExpenseRow;
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  } satisfies DailyExpense;
}

export async function insertMonthlyServer(
  entry: Omit<MonthlyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("monthly_expenses")
    .insert({
      id: entry.id,
      month: entry.date ? entry.date.slice(0, 7) : entry.month,
      date: entry.date ?? null,
      amount: entry.amount,
      description: entry.description,
      location: entry.location,
      created_at: entry.createdAt,
    })
    .select("*")
    .single();
  if (error) throwQueryError(error);
  return monthlyFromRow(data as MonthlyRow);
}

export async function insertAliServer(
  entry: Omit<AliExpense, "id" | "createdAt"> & { id?: string; createdAt?: string },
) {
  const supabase = getSupabaseAdmin();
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
  if (error) throwQueryError(error);
  const row = data as ExpenseRow;
  return {
    id: row.id,
    date: row.date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  } satisfies AliExpense;
}

export async function deleteLedgerServer(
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
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throwQueryError(error);
}
