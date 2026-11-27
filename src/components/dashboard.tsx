"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppHeader } from "@/components/app-header";
import { EntryList } from "@/components/entry-list";
import { MoneyInput } from "@/components/money-input";
import { OwnerDrawer } from "@/components/owner-drawer";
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
import { useLocale } from "@/hooks/use-locale";
import {
  filterByDate,
  getDaySummary,
  getIncomeBySource,
  getMonthTotals,
  getRecentDaySummaries,
} from "@/lib/calculations";
import {
  buildTodaySummaryText,
  downloadTextFile,
} from "@/lib/download-summary";
import {
  currentMonthISO,
  formatDayLabel,
  formatIQD,
  formatMonthLabel,
  normalizeDateInput,
  todayISO,
} from "@/lib/format";
import {
  COMMON_BANKS,
  type LedgerData,
  type PaymentKind,
} from "@/lib/types";
import { Plus } from "lucide-react";

const CHART_COLORS = [
  "#e8872a",
  "#34c759",
  "#ff9f0a",
  "#64d2ff",
  "#bf5af2",
  "#ff453a",
  "#ffd60a",
  "#ac8e68",
];

interface DashboardProps {
  data: LedgerData;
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

export function Dashboard({
  data,
  onAddIncome,
  onAddDailyExpense,
  onAddMonthlyExpense,
  onAddAliExpense,
  onRemove,
}: DashboardProps) {
  const { t, locale, dir } = useLocale();
  const today = todayISO();
  const month = currentMonthISO();
  const [selectedDay, setSelectedDay] = useState(today);
  const incomeKey = t("chartIncome");
  const profitKey = t("chartProfit");

  const todaySummary = useMemo(() => getDaySummary(data, today), [data, today]);
  const daySummaries = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const daySummary = useMemo(
    () => getDaySummary(data, selectedDay),
    [data, selectedDay],
  );
  const dayEntryCount = useMemo(
    () =>
      filterByDate(data.incomes, selectedDay).length +
      filterByDate(data.dailyExpenses, selectedDay).length +
      filterByDate(data.aliExpenses, selectedDay).length,
    [data, selectedDay],
  );
  const monthTotals = useMemo(() => getMonthTotals(data, month), [data, month]);
  const bySource = useMemo(
    () =>
      getIncomeBySource(data, month, {
        cash: t("cashLabel"),
        bank: t("bankFallback"),
      }),
    [data, month, t],
  );

  const profitChartData = daySummaries.map((d) => ({
    label: formatDayLabel(d.date, locale),
    [incomeKey]: d.income,
    [profitKey]: d.netProfit,
  }));

  const tooltipDir = dir === "rtl" ? "rtl" : "ltr";
  const compactAxis = (v: number) =>
    v >= 1_000_000
      ? `${Math.round(v / 1_000_000)}M`
      : v >= 1000
        ? `${Math.round(v / 1000)}k`
        : String(v);

  function downloadSummary(date: string) {
    const day = normalizeDateInput(date) ?? todayISO();
    const content = buildTodaySummaryText(data, day, locale, {
      title: t("downloadTodayTitle"),
      income: t("dailyIncome"),
      dailyExpenses: t("dailyExpenses"),
      netProfit: t("dailyNetProfit"),
      incomeLines: t("summaryIncomeLines"),
      dailyLines: t("summaryDailyLines"),
      aliLines: t("summaryAliLines"),
      cash: t("cash"),
      bank: t("bankPrefix"),
    });
    downloadTextFile(`${t("summaryFileName")}-${day}.txt`, content);
  }

  return (
    <div className="app-bg mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <AppHeader
        trailing={<OwnerDrawer onDownloadSummary={downloadSummary} />}
      />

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
      </section>

      <Tabs defaultValue="income" className="animate-fade-up-delay w-full">
        <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-[#1c1c1e] p-1 sm:grid-cols-5">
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
          <TabsTrigger value="reports" className="text-xs sm:text-sm">
            {t("tabReports")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="mt-4 space-y-4">
          <IncomeForm onSubmit={onAddIncome} />
          <EntryList
            title={t("allTransactions")}
            empty={t("noTransactions")}
            items={[...data.incomes]
              .sort(
                (a, b) =>
                  b.date.localeCompare(a.date) ||
                  b.createdAt.localeCompare(a.createdAt),
              )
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
              .sort(
                (a, b) =>
                  b.date.localeCompare(a.date) ||
                  b.createdAt.localeCompare(a.createdAt),
              )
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
              .sort(
                (a, b) =>
                  b.month.localeCompare(a.month) ||
                  b.createdAt.localeCompare(a.createdAt),
              )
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
              .sort(
                (a, b) =>
                  b.date.localeCompare(a.date) ||
                  b.createdAt.localeCompare(a.createdAt),
              )
              .map((item) => ({
                id: item.id,
                primary: formatIQD(item.amount, locale),
                secondary: `${formatDayLabel(item.date, locale)} — ${item.description} — ${item.location}`,
              }))}
            onRemove={(id) => onRemove("aliExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="reports" className="mt-4 space-y-4">
          <section className="glass-card space-y-3 rounded-[1.5rem] p-5">
            <div className="space-y-2">
              <Label htmlFor="owner-day" className="text-sm text-[#8e8e93]">
                {t("dayPicker")}
              </Label>
              <Input
                id="owner-day"
                type="date"
                value={selectedDay}
                onChange={(e) => {
                  const next = normalizeDateInput(e.target.value);
                  if (next) setSelectedDay(next);
                }}
                className="bg-[#2c2c2e] text-white"
              />
              <p className="text-sm text-[#8e8e93]">
                {formatDayLabel(selectedDay, locale)}
                {selectedDay === today ? ` · ${t("today")}` : ""}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Stat
                label={t("dailyIncome")}
                value={formatIQD(daySummary.income, locale)}
              />
              <Stat
                label={t("dailyNetProfit")}
                value={formatIQD(daySummary.netProfit, locale)}
                emphasize
              />
              <Stat
                label={t("dailyExpenses")}
                value={formatIQD(daySummary.dailyExpenses, locale)}
              />
              <Stat label={t("entriesThisDay")} value={String(dayEntryCount)} />
            </div>
          </section>

          <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
            <h2 className="font-heading text-lg font-semibold text-white">
              {t("monthSummary")} {formatMonthLabel(month, locale)}
            </h2>
            <div className="rounded-2xl border border-[#34c759]/35 bg-[#14301c] px-4 py-4">
              <p className="text-sm text-[#8e8e93]">{t("finalNetProfit")}</p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#34c759]">
                {formatIQD(monthTotals.finalNetProfit, locale)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <MiniStat
                label={t("income")}
                value={formatIQD(monthTotals.income, locale)}
              />
              <MiniStat
                label={t("netProfit")}
                value={formatIQD(monthTotals.dailyNetProfit, locale)}
              />
              <MiniStat
                label={t("dailyExpensesShort")}
                value={formatIQD(monthTotals.dailyExpenses, locale)}
              />
              <MiniStat
                label={t("monthlyExpensesShort")}
                value={formatIQD(monthTotals.monthlyExpenses, locale)}
              />
              <MiniStat
                label={t("aliExpenses")}
                value={formatIQD(monthTotals.aliExpenses, locale)}
                className="col-span-2"
              />
            </div>
          </section>

          <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
            <h2 className="font-heading text-lg font-semibold text-white">
              {t("incomeProfitByDays")}
            </h2>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={profitChartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#3a3a3c" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#8e8e93" }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#8e8e93" }}
                    width={48}
                    tickFormatter={compactAxis}
                  />
                  <Tooltip
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                    contentStyle={{
                      direction: tooltipDir,
                      borderRadius: 16,
                      background: "#1c1c1e",
                      border: "1px solid #3a3a3c",
                      color: "#f5f5f7",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey={incomeKey}
                    stroke="#e8872a"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey={profitKey}
                    stroke="#34c759"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
            <h2 className="font-heading text-lg font-semibold text-white">
              {t("incomeSourcesTitle")}
            </h2>
            {bySource.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#8e8e93]">
                {t("noIncomeThisMonth")}
              </p>
            ) : (
              <>
                <div className="h-56 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={bySource}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={78}
                        paddingAngle={2}
                      >
                        {bySource.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) =>
                          formatIQD(Number(value ?? 0), locale)
                        }
                        contentStyle={{
                          direction: tooltipDir,
                          borderRadius: 16,
                          background: "#1c1c1e",
                          border: "1px solid #3a3a3c",
                          color: "#f5f5f7",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-48 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={bySource}
                      margin={{ top: 4, right: 4, left: 0, bottom: 24 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#3a3a3c" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: "#8e8e93" }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#8e8e93" }}
                        width={48}
                        tickFormatter={compactAxis}
                      />
                      <Tooltip
                        formatter={(value) =>
                          formatIQD(Number(value ?? 0), locale)
                        }
                        contentStyle={{
                          direction: tooltipDir,
                          borderRadius: 16,
                          background: "#1c1c1e",
                          border: "1px solid #3a3a3c",
                          color: "#f5f5f7",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        name={t("chartIncomeBar")}
                        radius={[10, 10, 0, 0]}
                      >
                        {bySource.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </section>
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
        <Select value={kind} onValueChange={(v) => setKind(v as PaymentKind)}>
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

function Stat({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-[#8e8e93]">{label}</p>
      <p
        className={`mt-1 font-heading font-semibold ${emphasize ? "text-xl text-[#e8872a]" : "text-lg text-white"}`}
      >
        {value}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-[#2c2c2e] px-3 py-3 ${className}`}>
      <p className="text-xs text-[#8e8e93]">{label}</p>
      <p className="mt-1 font-heading text-base font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
