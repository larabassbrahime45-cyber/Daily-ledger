import { ensureMonthlyDateColumn } from "@/lib/ensure-schema";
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
  const columnDate =
    row.date && /^\d{4}-\d{2}-\d{2}/.test(row.date)
      ? row.date.slice(0, 10)
      : undefined;
  const storedMonth = row.month ?? "";
  const monthAsDate = /^\d{4}-\d{2}-\d{2}/.test(storedMonth)
    ? storedMonth.slice(0, 10)
    : undefined;
  const date = columnDate ?? monthAsDate;
  return {
    id: row.id,
    month: date?.slice(0, 7) || storedMonth.slice(0, 7),
    date,
    amount: num(row.amount),
    description: row.description ?? "",
    location: row.location ?? "",
    createdAt: row.created_at,
  };
}

function missingDateColumn(error: unknown) {
  const message = errorMessage(error, "").toLowerCase();
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  return (
    code === "PGRST204" ||
    (message.includes("date") &&
      (message.includes("schema cache") ||
        message.includes("could not find") ||
        message.includes("does not exist")))
  );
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

function monthlyInsertRow(
  entry: Omit<MonthlyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
  includeDateColumn: boolean,
) {
  const exact =
    entry.date && /^\d{4}-\d{2}-\d{2}/.test(entry.date)
      ? entry.date.slice(0, 10)
      : undefined;
  const row: {
    id?: string;
    month: string;
    date?: string | null;
    amount: number;
    description: string;
    location: string;
    created_at?: string;
  } = {
    id: entry.id,
    month: exact && !includeDateColumn ? exact : exact?.slice(0, 7) || entry.month,
    amount: entry.amount,
    description: entry.description,
    location: entry.location,
    created_at: entry.createdAt,
  };
  if (includeDateColumn) row.date = exact ?? null;
  return row;
}

export async function insertMonthlyServer(
  entry: Omit<MonthlyExpense, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  },
) {
  const supabase = getSupabaseAdmin();

  async function write(includeDateColumn: boolean) {
    return supabase
      .from("monthly_expenses")
      .insert(monthlyInsertRow(entry, includeDateColumn))
      .select("*")
      .single();
  }

  if (entry.date) {
    const first = await write(true);
    if (!first.error) return monthlyFromRow(first.data as MonthlyRow);
    if (!missingDateColumn(first.error)) throwQueryError(first.error);

    await ensureMonthlyDateColumn();
    const second = await write(true);
    if (!second.error) return monthlyFromRow(second.data as MonthlyRow);
    if (!missingDateColumn(second.error)) throwQueryError(second.error);
  }

  const saved = await write(false);
  if (saved.error) throwQueryError(saved.error);
  return monthlyFromRow(saved.data as MonthlyRow);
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
