"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EntryList } from "@/components/entry-list";
import { MoneyInput } from "@/components/money-input";
import { RoleSwitchBar } from "@/components/role-gate";
import { useLocale } from "@/hooks/use-locale";
import {
  formatDayLabel,
  formatIQD,
  formatMonthLabel,
  normalizeDateInput,
  todayISO,
} from "@/lib/format";
import { getDaySummary } from "@/lib/calculations";
import { COMMON_BANKS, type LedgerData, type PaymentKind } from "@/lib/types";

interface WorkerPanelProps {
  data: LedgerData;
  onSwitchRole: () => void;
  onAddIncome: (input: {
    amount: number;
    kind: PaymentKind;
    bankName: string;
    note: string;
    date: string;
  }) => void | Promise<void>;
  onAddDailyExpense: (input: {
    amount: number;
    description: string;
    location: string;
    date: string;
  }) => void | Promise<void>;
  onAddMonthlyExpense: (input: {
    amount: number;
    description: string;
    location: string;
    month: string;
    date: string;
  }) => void | Promise<void>;
  onAddAliExpense: (input: {
    amount: number;
    description: string;
    location: string;
    date: string;
  }) => void | Promise<void>;
  onRemove: (
    kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
    id: string,
  ) => void | Promise<void>;
}

export function WorkerPanel({
  data,
  onSwitchRole,
  onAddIncome,
  onAddDailyExpense,
  onAddMonthlyExpense,
  onAddAliExpense,
  onRemove,
}: WorkerPanelProps) {
  const { t, locale } = useLocale();
  const today = todayISO();

  const todaySummary = useMemo(() => getDaySummary(data, today), [data, today]);

  return (
    <div className="app-bg-light mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar role="worker" onSwitch={onSwitchRole} />

      <section className="animate-fade-up adalya-hero-card rounded-[1.75rem] p-5 text-white">
        <p className="text-sm text-[#85c8ff]">
          {t("todaySummary")} — {formatDayLabel(today, locale)}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-[#85c8ff]">{t("income")}</p>
            <p className="font-num text-lg font-semibold sm:text-xl">
              {formatIQD(todaySummary.income, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#85c8ff]">{t("dailyExpenses")}</p>
            <p className="font-num text-lg font-semibold sm:text-xl">
              {formatIQD(todaySummary.dailyExpenses, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#85c8ff]">{t("todayNetShort")}</p>
            <p className="font-num text-lg font-semibold text-[#8be1e9] sm:text-xl">
              {formatIQD(todaySummary.netProfit, locale)}
            </p>
          </div>
        </div>
      </section>

      <Tabs defaultValue="income" className="animate-fade-up-delay w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-[#cad1d8] bg-white p-1 sm:grid-cols-4">
          <TabsTrigger value="income" className="text-xs sm:text-sm">
            {t("tabIncome")}
          </TabsTrigger>
          <TabsTrigger value="daily" className="text-xs sm:text-sm">
            {t("tabDaily")}
          </TabsTrigger>
          <TabsTrigger value="monthly" className="text-xs sm:text-sm">
            {t("tabMonthly")}
          </TabsTrigger>
          <TabsTrigger value="ali" className="text-xs sm:text-sm">
            {t("tabAli")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="mt-4 space-y-4 rounded-[1.5rem] border border-[#e2e6ea] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(7,14,70,0.3)]">
          <IncomeTable onSubmit={onAddIncome} />
          <EntryList
            title={t("allTransactions")}
            empty={t("noTransactions")}
            items={[...data.incomes]
              .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary:
                  item.kind === "cash"
                    ? `${formatDayLabel(item.date, locale)} — ${t("cash")}`
                    : `${formatDayLabel(item.date, locale)} — ${t("bankPrefix")}: ${item.bankName}${item.note ? ` — ${item.note}` : ""}`,
              }))}
            onRemove={(id) => onRemove("incomes", id)}
          />
        </TabsContent>

        <TabsContent value="daily" className="mt-4 space-y-4 rounded-[1.5rem] border border-[#e2e6ea] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(7,14,70,0.3)]">
          <DailyExpenseTable onSubmit={onAddDailyExpense} />
          <EntryList
            title={t("allDailyExpenses")}
            empty={t("noDailyExpenses")}
            items={[...data.dailyExpenses]
              .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary: `${formatDayLabel(item.date, locale)} — ${item.description} — ${item.location}`,
              }))}
            onRemove={(id) => onRemove("dailyExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="monthly" className="mt-4 space-y-4 rounded-[1.5rem] border border-[#e2e6ea] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(7,14,70,0.3)]">
          <p className="rounded-2xl bg-[#eaf4ff] px-3 py-2 text-sm text-[#001391]">
            {t("monthlyDateNote")}
          </p>
          <ExpenseForm
            submitLabel={t("addMonthlyExpense")}
            onSubmit={(input) =>
              onAddMonthlyExpense({
                amount: input.amount,
                description: input.description,
                location: input.location,
                date: input.date,
                month: input.date.slice(0, 7),
              })
            }
          />
          <EntryList
            title={t("allMonthlyExpenses")}
            empty={t("noMonthlyExpenses")}
            items={[...data.monthlyExpenses]
              .sort(
                (a, b) =>
                  (b.date ?? b.month).localeCompare(a.date ?? a.month) ||
                  b.createdAt.localeCompare(a.createdAt),
              )
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary: `${item.date ? formatDayLabel(item.date, locale) : formatMonthLabel(item.month, locale)} — ${item.description} — ${item.location}`,
              }))}
            onRemove={(id) => onRemove("monthlyExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="ali" className="mt-4 space-y-4 rounded-[1.5rem] border border-[#e2e6ea] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(7,14,70,0.3)]">
          <ExpenseForm
            submitLabel={t("addAliExpense")}
            descriptionPlaceholder={t("aliDescPlaceholder")}
            onSubmit={(input) =>
              onAddAliExpense({
                amount: input.amount,
                description: input.description,
                location: input.location,
                date: input.date,
              })
            }
          />
          <EntryList
            title={t("allAliExpenses")}
            empty={t("noAliExpenses")}
            items={[...data.aliExpenses]
              .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary: `${formatDayLabel(item.date, locale)} — ${item.description} — ${item.location}`,
              }))}
            onRemove={(id) => onRemove("aliExpenses", id)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

const INCOME_ROWS = ["cash", ...COMMON_BANKS] as const;

function IncomeTable({
  onSubmit,
}: {
  onSubmit: (input: {
    amount: number;
    kind: PaymentKind;
    bankName: string;
    note: string;
    date: string;
  }) => void | Promise<void>;
}) {
  const { t } = useLocale();
  const [date, setDate] = useState(todayISO());
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const safeDate = normalizeDateInput(date);
    if (!safeDate) {
      setError("Invalid date");
      return;
    }
    const rows = INCOME_ROWS.flatMap((key) => {
      const amount = Number(amounts[key] ?? "");
      if (!amount || amount <= 0) return [];
      return [
        {
          amount,
          kind: (key === "cash" ? "cash" : "bank") as PaymentKind,
          bankName: key === "cash" ? "" : key,
          note: "",
          date: safeDate,
        },
      ];
    });
    if (rows.length === 0) return;

    setSaving(true);
    setError(null);
    try {
      for (const row of rows) await onSubmit(row);
      setAmounts({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h2 className="font-heading text-lg font-semibold text-[#070e46]">
        {t("registerIncome")}
      </h2>
      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="income-date">{t("date")}</Label>
        <Input
          id="income-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#e2e6ea]">
        {INCOME_ROWS.map((key) => (
          <label
            key={key}
            className="flex items-center gap-3 border-b border-[#e2e6ea] px-3 py-2 last:border-b-0"
          >
            <span className="w-24 shrink-0 text-sm font-medium text-[#070e46]">
              {key === "cash" ? t("cash") : key}
            </span>
            <Input
              inputMode="numeric"
              value={amounts[key] ?? ""}
              onChange={(e) =>
                setAmounts((prev) => ({
                  ...prev,
                  [key]: e.target.value.replace(/[^\d]/g, ""),
                }))
              }
              placeholder="0"
              className="font-num border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
            />
          </label>
        ))}
      </div>
      <Button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-[#001391] text-white hover:bg-[#0a1f9e]"
      >
        {saving ? t("loading") : t("registerBatch")}
      </Button>
    </form>
  );
}

function emptyExpenseRow() {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    amount: "",
    description: "",
    location: "",
  };
}

function DailyExpenseTable({
  onSubmit,
}: {
  onSubmit: (input: {
    amount: number;
    description: string;
    location: string;
    date: string;
  }) => void | Promise<void>;
}) {
  const { t } = useLocale();
  const [date, setDate] = useState(todayISO());
  const [rows, setRows] = useState(() => [
    emptyExpenseRow(),
    emptyExpenseRow(),
    emptyExpenseRow(),
  ]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateRow(
    id: string,
    field: "amount" | "description" | "location",
    value: string,
  ) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const safeDate = normalizeDateInput(date);
    if (!safeDate) {
      setError("Invalid date");
      return;
    }
    const ready = rows.flatMap((row) => {
      const amount = Number(row.amount);
      if (!amount || amount <= 0) return [];
      return [
        {
          id: row.id,
          amount,
          description: row.description.trim(),
          location: row.location.trim(),
          date: safeDate,
        },
      ];
    });
    if (ready.length === 0) return;

    setSaving(true);
    setError(null);
    try {
      for (const row of ready) {
        await onSubmit({
          amount: row.amount,
          description: row.description,
          location: row.location,
          date: row.date,
        });
      }
      setRows([emptyExpenseRow(), emptyExpenseRow(), emptyExpenseRow()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h2 className="font-heading text-lg font-semibold text-[#070e46]">
        {t("dailyExpenses")}
      </h2>
      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="daily-date">{t("date")}</Label>
        <Input
          id="daily-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
        />
      </div>
      <div className="space-y-2">
        <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-2 px-1 text-xs text-[#46536d]">
          <span>{t("amount")}</span>
          <span>{t("whatFor")}</span>
          <span>{t("expensePlace")}</span>
        </div>
        {rows.map((row) => (
          <div key={row.id} className="grid grid-cols-[1fr_1.2fr_1fr] gap-2">
            <Input
              inputMode="numeric"
              value={row.amount}
              onChange={(e) =>
                updateRow(row.id, "amount", e.target.value.replace(/[^\d]/g, ""))
              }
              placeholder="0"
              className="font-num border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
            />
            <Input
              value={row.description}
              onChange={(e) => updateRow(row.id, "description", e.target.value)}
              className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
            />
            <Input
              value={row.location}
              onChange={(e) => updateRow(row.id, "location", e.target.value)}
              className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="secondary"
        onClick={() => setRows((prev) => [...prev, emptyExpenseRow()])}
        className="w-full rounded-2xl border border-[#cad1d8] bg-white text-[#001391]"
      >
        <Plus className="h-4 w-4" />
        {t("addExpenseRow")}
      </Button>
      <Button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-[#001391] text-white hover:bg-[#0a1f9e]"
      >
        {saving ? t("loading") : t("registerBatch")}
      </Button>
    </form>
  );
}

function ExpenseForm({
  submitLabel,
  descriptionPlaceholder,
  mode = "date",
  onSubmit,
}: {
  submitLabel: string;
  descriptionPlaceholder?: string;
  mode?: "date" | "month";
  onSubmit: (input: {
    amount: number;
    description: string;
    location: string;
    date: string;
  }) => void | Promise<void>;
}) {
  const { t } = useLocale();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(
    mode === "month" ? todayISO().slice(0, 7) : todayISO(),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0 || !description.trim() || !location.trim() || !date)
      return;
    const payloadDate =
      mode === "month"
        ? /^\d{4}-\d{2}$/.test(date)
          ? `${date}-01`
          : null
        : normalizeDateInput(date);
    if (!payloadDate) {
      setError("Invalid date");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        amount: value,
        description: description.trim(),
        location: location.trim(),
        date: payloadDate,
      });
      setAmount("");
      setDescription("");
      setLocation("");
      setDate(mode === "month" ? todayISO().slice(0, 7) : todayISO());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 glass-card rounded-[1.35rem] p-4"
    >
      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="expense-date">
          {mode === "month" ? t("monthLabel") : t("date")}
        </Label>
        <Input
          id="expense-date"
          type={mode === "month" ? "month" : "date"}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
        />
      </div>
      <MoneyInput
        id="expense-amount"
        label={t("expenseAmount")}
        value={amount}
        onChange={setAmount}
      />
      <div className="space-y-2">
        <Label htmlFor="expense-desc">{t("whatFor")}</Label>
        <Input
          id="expense-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={descriptionPlaceholder ?? t("whatFor")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expense-loc">{t("expensePlace")}</Label>
        <Input
          id="expense-loc"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={t("whereSpent")}
        />
      </div>
      <Button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-[#001391] text-white hover:bg-[#0a1f9e]"
      >
        <Plus className="ms-1 h-4 w-4" />
        {saving ? t("loading") : submitLabel}
      </Button>
    </form>
  );
}
