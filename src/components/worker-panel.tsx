"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const month = today.slice(0, 7);

  const todaySummary = useMemo(() => getDaySummary(data, today), [data, today]);

  return (
    <div className="app-bg mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar role="worker" onSwitch={onSwitchRole} />

      <section className="animate-fade-up glass-card rounded-[1.5rem] p-5 text-white">
        <p className="text-sm text-[#8e8e93]">
          {t("todaySummary")} — {formatDayLabel(today, locale)}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-[#8e8e93]">{t("income")}</p>
            <p className="font-heading text-lg font-semibold sm:text-xl">
              {formatIQD(todaySummary.income, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8e8e93]">{t("dailyExpenses")}</p>
            <p className="font-heading text-lg font-semibold sm:text-xl">
              {formatIQD(todaySummary.dailyExpenses, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8e8e93]">{t("todayNetShort")}</p>
            <p className="font-heading text-lg font-semibold text-[#34c759] sm:text-xl">
              {formatIQD(todaySummary.netProfit, locale)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-xs text-[#8e8e93]">
          {t("todayNetShort")} = {t("income")} − {t("dailyExpenses")}
        </p>
      </section>

      <Tabs defaultValue="income" className="animate-fade-up-delay w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#1c1c1e] p-1 sm:grid-cols-4">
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

        <TabsContent value="income" className="mt-4 space-y-4">
          <IncomeForm onSubmit={onAddIncome} />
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

        <TabsContent value="daily" className="mt-4 space-y-4">
          <ExpenseForm
            submitLabel={t("addDailyExpense")}
            onSubmit={(input) =>
              onAddDailyExpense({
                amount: input.amount,
                description: input.description,
                location: input.location,
                date: input.date,
              })
            }
          />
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

        <TabsContent value="monthly" className="mt-4 space-y-4">
          <p className="rounded-2xl bg-[#2a2118] px-3 py-2 text-sm text-[#e8872a]">
            {t("monthlyNotePrefix")} {formatMonthLabel(month, locale)}{" "}
            {t("monthlyNoteSuffix")}
          </p>
          <ExpenseForm
            submitLabel={t("addMonthlyExpense")}
            mode="month"
            onSubmit={(input) =>
              onAddMonthlyExpense({
                amount: input.amount,
                description: input.description,
                location: input.location,
                month: input.date.slice(0, 7),
              })
            }
          />
          <EntryList
            title={t("allMonthlyExpenses")}
            empty={t("noMonthlyExpenses")}
            items={[...data.monthlyExpenses]
              .sort((a, b) => b.month.localeCompare(a.month) || b.createdAt.localeCompare(a.createdAt))
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary: `${formatMonthLabel(item.month, locale)} — ${item.description} — ${item.location}`,
              }))}
            onRemove={(id) => onRemove("monthlyExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="ali" className="mt-4 space-y-4">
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

function IncomeForm({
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
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<PaymentKind>("cash");
  const [bankName, setBankName] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    const trimmedBank = bankName.trim();
    if (!value || value <= 0 || !date) return;
    if (kind === "bank" && !trimmedBank) return;

    const safeDate = normalizeDateInput(date);
    if (!safeDate) {
      setError("Invalid date");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        amount: value,
        kind,
        bankName: kind === "bank" ? trimmedBank : "",
        note: note.trim(),
        date: safeDate,
      });
      setAmount("");
      setNote("");
      setBankName("");
      setDate(todayISO());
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
      <h2 className="font-heading text-lg font-semibold text-white">
        {t("registerIncome")}
      </h2>
      {error ? (
        <p className="rounded-xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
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
          className="bg-[#2c2c2e] text-white"
        />
      </div>
      <MoneyInput
        id="income-amount"
        label={t("amount")}
        value={amount}
        onChange={setAmount}
      />
      <div className="space-y-2">
        <Label>{t("paymentMethod")}</Label>
        <Select
          value={kind}
          onValueChange={(v) => setKind(v as PaymentKind)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("choose")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash">{t("cash")}</SelectItem>
            <SelectItem value="bank">{t("bankWallet")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {kind === "bank" && (
        <div className="space-y-2">
          <Label>{t("bankName")}</Label>
          <Select value={bankName} onValueChange={setBankName}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("chooseBank")} />
            </SelectTrigger>
            <SelectContent>
              {COMMON_BANKS.map((bank) => (
                <SelectItem key={bank} value={bank}>
                  {bank}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="income-note">{t("noteOptional")}</Label>
        <Input
          id="income-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("notePlaceholder")}
        />
      </div>
      <Button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-[#e8872a] text-[#1a0f05] hover:bg-[#f09a3d]"
      >
        <Plus className="ms-1 h-4 w-4" />
        {saving ? t("loading") : t("addTransaction")}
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
        <p className="rounded-xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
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
          className="bg-[#2c2c2e] text-white"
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
        className="w-full rounded-2xl bg-[#e8872a] text-[#1a0f05] hover:bg-[#f09a3d]"
      >
        <Plus className="ms-1 h-4 w-4" />
        {saving ? t("loading") : submitLabel}
      </Button>
    </form>
  );
}

function EntryList({
  title,
  empty,
  items,
  onRemove,
}: {
  title: string;
  empty: string;
  items: { id: string; primary: string; secondary: string }[];
  onRemove: (id: string) => void | Promise<void>;
}) {
  const { t } = useLocale();

  return (
    <div className="space-y-3">
      <h3 className="font-heading text-base font-semibold text-white">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 bg-[#1c1c1e] px-4 py-6 text-center text-sm text-[#8e8e93]">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1c1c1e] px-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-white">{item.primary}</p>
                <p className="truncate text-sm text-[#8e8e93]">
                  {item.secondary}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void onRemove(item.id)}
                className="shrink-0 border-[#ff453a]/40 bg-[#2c2c2e] text-[#ff453a] hover:bg-[#3a2020]"
                aria-label={t("delete")}
              >
                <Trash2 className="h-4 w-4" />
                {t("delete")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
