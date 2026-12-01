"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import {
  filterByDate,
  getDayCashRemaining,
  getDaySummary,
  getMonthTotals,
  getRangeTotals,
  getRecentDaySummaries,
  getWalletBalances,
  ledgerMonths,
  monthlyExpenseInRange,
} from "@/lib/calculations";
import {
  buildStatementHtml,
  downloadHtmlFile,
  type StatementLine,
} from "@/lib/download-summary";
import {
  currentMonthISO,
  formatDayLabel,
  formatIQD,
  formatMonthLabel,
  normalizeDateInput,
  previousDayISO,
  todayISO,
} from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { LedgerData } from "@/lib/types";

export function BankTransactions({ data }: { data: LedgerData }) {
  const { t, locale } = useLocale();
  const wallets = useMemo(() => getWalletBalances(data), [data]);

  return (
    <div className="animate-fade-up space-y-4">
      <h2 className="font-heading text-xl font-semibold text-[#070e46]">
        {t("navBanks")}
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {wallets.banks.map((bank) => (
          <article
            key={bank.name}
            className="glass-card rounded-[1.35rem] px-4 py-4"
          >
            <p className="text-sm font-medium text-[#46536d]">{bank.name}</p>
            <p className="mt-1 text-xs text-[#85c8ff]">{t("walletTotal")}</p>
            <p className="font-num mt-1 text-xl font-semibold text-[#001391]">
              {formatIQD(bank.total, locale)}
            </p>
          </article>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <article className="rounded-[1.35rem] border border-[#85c8ff]/50 bg-[#eaf4ff] px-4 py-4">
          <p className="text-sm text-[#46536d]">{t("cashEntered")}</p>
          <p className="font-num mt-2 text-xl font-semibold text-[#001391]">
            {formatIQD(wallets.cashIn, locale)}
          </p>
        </article>
        <article className="adalya-hero-card rounded-[1.35rem] px-4 py-4 text-white">
          <p className="text-sm text-[#85c8ff]">{t("cashOnHand")}</p>
          <p className="font-num mt-2 text-xl font-semibold">
            {formatIQD(wallets.cashRemaining, locale)}
          </p>
          <p className="mt-2 text-xs text-[#8be1e9]">{t("cashOnHandHint")}</p>
        </article>
      </div>
    </div>
  );
}

export function FinancialReports({ data }: { data: LedgerData }) {
  const { t, locale } = useLocale();
  const today = todayISO();
  const [mode, setMode] = useState<"daily" | "monthly">("daily");
  const [day, setDay] = useState(today);
  const [from, setFrom] = useState(`${currentMonthISO()}-01`);
  const [to, setTo] = useState(today);

  const daySummary = useMemo(() => getDaySummary(data, day), [data, day]);
  const dayCash = useMemo(() => getDayCashRemaining(data, day), [data, day]);
  const range = useMemo(() => getRangeTotals(data, from, to), [data, from, to]);

  return (
    <div className="animate-fade-up space-y-4">
      <h2 className="font-heading text-xl font-semibold text-[#070e46]">
        {t("navReports")}
      </h2>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1">
        <button
          type="button"
          onClick={() => setMode("daily")}
          className={`rounded-xl py-2 text-sm font-semibold ${
            mode === "daily"
              ? "bg-[#001391] text-white"
              : "text-[#46536d]"
          }`}
        >
          {t("reportDaily")}
        </button>
        <button
          type="button"
          onClick={() => setMode("monthly")}
          className={`rounded-xl py-2 text-sm font-semibold ${
            mode === "monthly"
              ? "bg-[#001391] text-white"
              : "text-[#46536d]"
          }`}
        >
          {t("reportMonthly")}
        </button>
      </div>

      {mode === "daily" ? (
        <section className="adalya-hero-card space-y-4 rounded-[1.75rem] p-5 text-white">
          <div className="space-y-2">
            <Label htmlFor="report-day" className="text-sm text-[#85c8ff]">
              {t("dayPicker")}
            </Label>
            <Input
              id="report-day"
              type="date"
              value={day}
              onChange={(e) => {
                const next = normalizeDateInput(e.target.value);
                if (next) setDay(next);
              }}
              className="border-white/20 bg-white/10 text-white"
            />
            <p className="text-sm text-[#85c8ff]">
              {formatDayLabel(day, locale)}
            </p>
          </div>
          <ReportFigure
            label={t("dailyIncome")}
            value={formatIQD(daySummary.income, locale)}
          />
          <ReportFigure
            label={t("dailyExpenses")}
            value={formatIQD(daySummary.dailyExpenses, locale)}
          />
          <ReportFigure
            label={t("dailyNetProfit")}
            value={formatIQD(daySummary.netProfit, locale)}
            accent
          />
          <ReportFigure
            label={t("cashOnHand")}
            value={formatIQD(dayCash.remaining, locale)}
          />
          <Button
            type="button"
            onClick={() => downloadDailyStatement(data, day, locale, t)}
            className="h-11 w-full rounded-2xl bg-white text-[#001391] hover:bg-[#eaf4ff]"
          >
            <Download className="h-4 w-4" />
            {t("downloadStatement")}
          </Button>
        </section>
      ) : (
        <section className="glass-card space-y-4 rounded-[1.75rem] p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="report-from" className="text-sm text-[#46536d]">
                {t("fromDate")}
              </Label>
              <Input
                id="report-from"
                type="date"
                value={from}
                onChange={(e) => {
                  const next = normalizeDateInput(e.target.value);
                  if (next) setFrom(next);
                }}
                className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-to" className="text-sm text-[#46536d]">
                {t("toDate")}
              </Label>
              <Input
                id="report-to"
                type="date"
                value={to}
                onChange={(e) => {
                  const next = normalizeDateInput(e.target.value);
                  if (next) setTo(next);
                }}
                className="border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
              />
            </div>
          </div>
          <div className="rounded-2xl bg-[#eaf4ff] px-4 py-4">
            <p className="text-sm text-[#46536d]">{t("finalNetProfit")}</p>
            <p className="font-num mt-1 text-2xl font-semibold text-[#001391]">
              {formatIQD(range.finalNetProfit, locale)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Mini
              label={t("income")}
              value={formatIQD(range.income, locale)}
            />
            <Mini
              label={t("netProfit")}
              value={formatIQD(range.dailyNetProfit, locale)}
            />
            <Mini
              label={t("dailyExpensesShort")}
              value={formatIQD(range.dailyExpenses, locale)}
            />
            <Mini
              label={t("monthlyExpensesShort")}
              value={formatIQD(range.monthlyExpenses, locale)}
            />
            <Mini
              label={t("aliExpenses")}
              value={formatIQD(range.aliExpenses, locale)}
              className="col-span-2"
            />
            <Mini
              label={t("cashEntered")}
              value={formatIQD(range.cashIn, locale)}
            />
            <Mini
              label={t("cashOnHand")}
              value={formatIQD(range.cashRemaining, locale)}
            />
          </div>
          <Button
            type="button"
            onClick={() =>
              downloadRangeStatement(data, range.start, range.end, locale, t)
            }
            className="h-11 w-full rounded-2xl bg-[#001391] text-white hover:bg-[#0a1f9e]"
          >
            <Download className="h-4 w-4" />
            {t("downloadStatement")}
          </Button>
        </section>
      )}
    </div>
  );
}

export function ExpensesPage({ data }: { data: LedgerData }) {
  const { t, locale } = useLocale();
  const dailyTotal = data.dailyExpenses.reduce((n, e) => n + e.amount, 0);
  const monthlyTotal = data.monthlyExpenses.reduce((n, e) => n + e.amount, 0);
  const aliTotal = data.aliExpenses.reduce((n, e) => n + e.amount, 0);

  const monthly = [...data.monthlyExpenses].sort((a, b) =>
    (b.date ?? b.month).localeCompare(a.date ?? a.month),
  );
  const ali = [...data.aliExpenses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="animate-fade-up space-y-4">
      <h2 className="font-heading text-xl font-semibold text-[#070e46]">
        {t("navExpenses")}
      </h2>

      <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
        <header className="flex items-end justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold text-[#070e46]">
            {t("monthlyExpensesTitle")}
          </h3>
          <p className="font-num text-lg font-semibold text-[#001391]">
            {formatIQD(monthlyTotal, locale)}
          </p>
        </header>
        {monthly.length === 0 ? (
          <p className="text-sm text-[#46536d]">{t("noEntries")}</p>
        ) : (
          <ul className="space-y-2">
            {monthly.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#f7f8f8] px-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-num font-semibold text-[#070e46]">
                    {formatIQD(item.amount, locale)}
                  </p>
                  <p className="truncate text-sm text-[#46536d]">
                    {item.date
                      ? formatDayLabel(item.date, locale)
                      : formatMonthLabel(item.month, locale)}
                    {item.description ? ` — ${item.description}` : ""}
                    {item.location ? ` — ${item.location}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
        <header>
          <p className="text-sm text-[#46536d]">{t("dailyExpenses")}</p>
          <p className="font-num mt-1 text-2xl font-semibold text-[#001391]">
            {formatIQD(dailyTotal, locale)}
          </p>
          <p className="mt-1 text-xs text-[#46536d]">{t("dailyExpensesTotal")}</p>
        </header>
        {data.dailyExpenses.length === 0 ? (
          <p className="text-sm text-[#46536d]">{t("noEntries")}</p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {[...data.dailyExpenses]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((item) => (
                <li key={item.id} className="rounded-xl bg-[#f7f8f8] px-3 py-3">
                  <p className="font-num font-semibold text-[#070e46]">
                    {formatIQD(item.amount, locale)}
                  </p>
                  <p className="truncate text-sm text-[#46536d]">
                    {formatDayLabel(item.date, locale)}
                    {item.description ? ` — ${item.description}` : ""}
                    {item.location ? ` — ${item.location}` : ""}
                  </p>
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
        <header className="flex items-end justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold text-[#070e46]">
            {t("aliPageTitle")}
          </h3>
          <p className="font-num text-lg font-semibold text-[#001391]">
            {formatIQD(aliTotal, locale)}
          </p>
        </header>
        {ali.length === 0 ? (
          <p className="text-sm text-[#46536d]">{t("noEntries")}</p>
        ) : (
          <ul className="space-y-2">
            {ali.map((item) => (
              <li
                key={item.id}
                className="rounded-xl bg-[#f7f8f8] px-3 py-3"
              >
                <p className="font-num font-semibold text-[#070e46]">
                  {formatIQD(item.amount, locale)}
                </p>
                <p className="truncate text-sm text-[#46536d]">
                  {formatDayLabel(item.date, locale)}
                  {item.description ? ` — ${item.description}` : ""}
                  {item.location ? ` — ${item.location}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function AnalysisPage({ data }: { data: LedgerData }) {
  const { t, locale, dir } = useLocale();
  const days = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const expenseKey = t("analysisExpenses");
  const profitKey = t("analysisProfit");

  const chartData = days.map((day, index) => {
    const previous = index > 0 ? days[index - 1].netProfit : null;
    return {
      label: formatDayLabel(day.date, locale),
      date: day.date,
      [expenseKey]: day.dailyExpenses,
      [profitKey]: day.netProfit,
      change: percentChange(previous, day.netProfit),
    };
  });

  const today = todayISO();
  const focusDate = data.incomes.some((entry) => entry.date === today)
    ? today
    : previousDayISO(today);
  const latest =
    chartData.find((day) => day.date === focusDate) ??
    chartData[chartData.length - 1];
  const tooltipDir = dir === "rtl" ? "rtl" : "ltr";
  const compactAxis = (value: number) =>
    value >= 1_000_000
      ? `${Math.round(value / 1_000_000)}M`
      : value >= 1000
        ? `${Math.round(value / 1000)}k`
        : String(value);

  return (
    <div className="animate-fade-up space-y-4">
      <h2 className="font-heading text-xl font-semibold text-[#070e46]">
        {t("navAnalysis")}
      </h2>

      <MonthSpendCharts data={data} />

      <section className="adalya-hero-card rounded-[1.75rem] p-5 text-white">
        <p className="text-sm text-[#85c8ff]">{t("analysisProfit")}</p>
        <p className="font-num mt-1 text-4xl font-semibold">
          {formatIQD(Number(latest?.[profitKey] ?? 0), locale)}
        </p>
        <p className="mt-2 text-sm text-[#8be1e9]">
          {latest ? formatDayLabel(latest.date, locale) : ""}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
          <span className="text-sm text-[#85c8ff]">{t("profitIncrease")}</span>
          <span
            className={`font-num text-lg font-semibold ${
              (latest?.change ?? 0) < 0 ? "text-rose-200" : "text-[#8be1e9]"
            }`}
          >
            {formatPercent(latest?.change ?? null)}
          </span>
        </div>
      </section>

      <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
        <h3 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("analysisExpenses")}
        </h3>
        <div className="h-56 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ea" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#46536d" }} interval="preserveStartEnd" />
              <YAxis width={42} tick={{ fontSize: 10, fill: "#46536d" }} tickFormatter={compactAxis} />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                contentStyle={{
                  direction: tooltipDir,
                  borderRadius: 16,
                  border: "1px solid #cad1d8",
                }}
              />
              <Bar dataKey={expenseKey} fill="#001391" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-card space-y-3 rounded-[1.5rem] p-4">
        <h3 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("analysisProfit")}
        </h3>
        <div className="h-56 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ea" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#46536d" }} interval="preserveStartEnd" />
              <YAxis width={42} tick={{ fontSize: 10, fill: "#46536d" }} tickFormatter={compactAxis} />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                contentStyle={{
                  direction: tooltipDir,
                  borderRadius: 16,
                  border: "1px solid #cad1d8",
                }}
              />
              <Area
                type="monotone"
                dataKey={profitKey}
                stroke="#001391"
                strokeWidth={2.5}
                fill="#85c8ff"
                fillOpacity={0.45}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-2">
          {[...chartData].reverse().map((day) => (
            <li
              key={day.date}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#f7f8f8] px-3 py-3"
            >
              <div>
                <p className="text-sm text-[#46536d]">{day.label}</p>
                <p className="font-num font-semibold text-[#070e46]">
                  {formatIQD(Number(day[profitKey] ?? 0), locale)}
                </p>
              </div>
              <p
                className={`font-num text-sm font-semibold ${
                  (day.change ?? 0) < 0 ? "text-rose-600" : "text-[#0b7a3b]"
                }`}
              >
                {formatPercent(day.change)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const SPEND_COLORS = {
  daily: "#001391",
  monthly: "#85c8ff",
  ali: "#ffb56b",
} as const;

function shareOf(part: number, income: number) {
  if (income <= 0) return null;
  return (part / income) * 100;
}

function formatShare(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}%`;
}

function MonthSpendCharts({ data }: { data: LedgerData }) {
  const { t, locale, dir } = useLocale();
  const currentMonth = currentMonthISO();
  const months = useMemo(
    () => ledgerMonths(data, currentMonth),
    [data, currentMonth],
  );
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const month =
    pickedMonth && months.includes(pickedMonth) ? pickedMonth : currentMonth;
  const monthIndex = Math.max(0, months.indexOf(month));
  const canOlder = monthIndex > 0;
  const canNewer = monthIndex < months.length - 1;
  const totals = useMemo(() => getMonthTotals(data, month), [data, month]);

  const spent = totals.dailyExpenses + totals.monthlyExpenses + totals.aliExpenses;
  const spentShare = shareOf(spent, totals.income);
  const rows = [
    {
      key: "daily",
      name: t("dailyExpensesShort"),
      short: t("analysisDailyShort"),
      amount: totals.dailyExpenses,
      share: shareOf(totals.dailyExpenses, totals.income),
      color: SPEND_COLORS.daily,
    },
    {
      key: "monthly",
      name: t("monthlyExpensesShort"),
      short: t("analysisMonthlyShort"),
      amount: totals.monthlyExpenses,
      share: shareOf(totals.monthlyExpenses, totals.income),
      color: SPEND_COLORS.monthly,
    },
    {
      key: "ali",
      name: t("aliExpenses"),
      short: t("analysisAliShort"),
      amount: totals.aliExpenses,
      share: shareOf(totals.aliExpenses, totals.income),
      color: SPEND_COLORS.ali,
    },
  ];
  const slices = rows.filter((row) => row.amount > 0);
  const flow = [
    { name: t("analysisInShort"), amount: totals.income, fill: "#001391" },
    { name: t("analysisDailyShort"), amount: totals.dailyExpenses, fill: SPEND_COLORS.daily },
    {
      name: t("analysisMonthlyShort"),
      amount: totals.monthlyExpenses,
      fill: SPEND_COLORS.monthly,
    },
    { name: t("analysisAliShort"), amount: totals.aliExpenses, fill: SPEND_COLORS.ali },
    {
      name: t("analysisRemaining"),
      amount: totals.finalNetProfit,
      fill: totals.finalNetProfit < 0 ? "#e11d48" : "#88e783",
    },
  ];
  const tooltipDir = dir === "rtl" ? "rtl" : "ltr";

  return (
    <>
      <div className="flex items-center gap-2" dir="ltr">
        <button
          type="button"
          aria-label={t("previousMonth")}
          disabled={!canOlder}
          onClick={() => setPickedMonth(months[monthIndex - 1])}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#001391] disabled:text-[#adb8c2]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="min-w-0 flex-1 text-center font-heading text-lg font-semibold text-[#070e46]">
          {formatMonthLabel(month, locale)}
        </p>
        <button
          type="button"
          aria-label={t("nextMonth")}
          disabled={!canNewer}
          onClick={() => {
            const next = months[monthIndex + 1];
            setPickedMonth(next === currentMonth ? null : next);
          }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#001391] disabled:text-[#adb8c2]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <section className="glass-card space-y-4 rounded-[1.5rem] p-4">
        <div>
          <h3 className="font-heading text-lg font-semibold text-[#070e46]">
            {t("analysisSpendTitle")}
          </h3>
          <p
            className={`font-num mt-1 text-3xl font-semibold ${
              spentShare !== null && spentShare > 100
                ? "text-rose-600"
                : "text-[#001391]"
            }`}
          >
            {formatShare(spentShare)}
          </p>
          <p className="text-sm text-[#46536d]">
            {t("analysisTotalOut")} · {formatIQD(spent, locale)} {t("analysisOfIncome")}
          </p>
          {totals.income <= 0 ? (
            <p className="mt-2 text-sm text-[#46536d]">{t("analysisNoIncomeShare")}</p>
          ) : null}
          {spentShare !== null && spentShare > 100 ? (
            <p className="mt-2 text-sm font-medium text-rose-600">
              {t("analysisOverIncome")}
            </p>
          ) : null}
        </div>

        {slices.length > 0 ? (
          <div className="relative h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.key} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, _name, item) => {
                    const amount = Number(value ?? 0);
                    const share = shareOf(amount, totals.income);
                    return [`${formatIQD(amount, locale)} · ${formatShare(share)}`, item?.payload?.name ?? ""];
                  }}
                  contentStyle={{
                    direction: tooltipDir,
                    borderRadius: 16,
                    border: "1px solid #cad1d8",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : null}

        <ul className="space-y-2">
          {rows.map((row) => (
            <li
              key={row.key}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#f7f8f8] px-3 py-3"
            >
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm text-[#46536d]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: row.color }}
                  />
                  {row.name}
                </p>
                <p className="font-num mt-1 font-semibold text-[#070e46]">
                  {formatIQD(row.amount, locale)}
                </p>
              </div>
              <p className="font-num text-lg font-semibold text-[#001391]">
                {formatShare(row.share)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="glass-card space-y-4 rounded-[1.5rem] p-4">
        <h3 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("analysisFlowTitle")}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          <FlowStat label={t("income")} value={formatIQD(totals.income, locale)} />
          <FlowStat label={t("analysisTotalOut")} value={formatIQD(spent, locale)} />
          <FlowStat
            label={t("analysisRemaining")}
            value={formatIQD(totals.finalNetProfit, locale)}
            tone={totals.finalNetProfit < 0 ? "bad" : "good"}
          />
        </div>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={flow}
              layout="vertical"
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ea" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: "#46536d" }}
                tickFormatter={(value) =>
                  Math.abs(value) >= 1000
                    ? `${Math.round(value / 1000)}k`
                    : String(value)
                }
              />
              <YAxis
                type="category"
                dataKey="name"
                width={72}
                tick={{ fontSize: 11, fill: "#46536d" }}
              />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                contentStyle={{
                  direction: tooltipDir,
                  borderRadius: 16,
                  border: "1px solid #cad1d8",
                }}
              />
              <Bar dataKey="amount" radius={[0, 10, 10, 0]} barSize={18}>
                {flow.map((item) => (
                  <Cell key={item.name} fill={item.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}

function FlowStat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "bad";
}) {
  const color =
    tone === "bad" ? "text-rose-600" : tone === "good" ? "text-[#0b7a3b]" : "text-[#070e46]";
  return (
    <div className="rounded-2xl bg-[#f7f8f8] px-2 py-3">
      <p className="text-[11px] text-[#46536d]">{label}</p>
      <p className={`font-num mt-1 text-sm font-semibold ${color}`}>{value}</p>
    </div>
  );
}

function percentChange(previous: number | null, current: number) {
  if (previous === null) return null;
  if (previous === 0) return current === 0 ? 0 : current > 0 ? 100 : -100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

function formatPercent(value: number | null) {
  if (value === null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}%`;
}

function statementLabels(t: (key: "statementTitle" | "colDate" | "colOperation" | "colAmount" | "totalIn" | "totalOut" | "statementTotal" | "noEntries" | "statementPhone" | "cash" | "bankPrefix" | "income" | "dailyExpenses" | "aliPageTitle" | "monthlyExpensesTitle") => string) {
  return {
    title: t("statementTitle"),
    date: t("colDate"),
    operation: t("colOperation"),
    amount: t("colAmount"),
    totalIn: t("totalIn"),
    totalOut: t("totalOut"),
    total: t("statementTotal"),
    empty: t("noEntries"),
    phone: t("statementPhone"),
    cash: t("cash"),
    bank: t("bankPrefix"),
    income: t("income"),
    daily: t("dailyExpenses"),
    ali: t("aliPageTitle"),
    monthly: t("monthlyExpensesTitle"),
  };
}

function downloadDailyStatement(
  data: LedgerData,
  day: string,
  locale: Locale,
  t: Parameters<typeof statementLabels>[0],
) {
  const labels = statementLabels(t);
  const lines: StatementLine[] = [
    ...filterByDate(data.incomes, day).map((item) => ({
      description:
        item.kind === "cash"
          ? `${labels.income} · ${labels.cash}${item.note ? ` · ${item.note}` : ""}`
          : `${labels.income} · ${labels.bank} ${item.bankName}${item.note ? ` · ${item.note}` : ""}`,
      amount: item.amount,
      direction: "in" as const,
    })),
    ...filterByDate(data.dailyExpenses, day).map((item) => ({
      description: `${labels.daily}${item.description ? ` · ${item.description}` : ""}${item.location ? ` · ${item.location}` : ""}`,
      amount: item.amount,
      direction: "out" as const,
    })),
    ...filterByDate(data.aliExpenses, day).map((item) => ({
      description: `${labels.ali}${item.description ? ` · ${item.description}` : ""}${item.location ? ` · ${item.location}` : ""}`,
      amount: item.amount,
      direction: "out" as const,
    })),
  ];
  const html = buildStatementHtml({
    locale,
    period: `${formatDayLabel(day, locale)} · ${day}`,
    showDate: false,
    lines,
    labels,
  });
  downloadHtmlFile(`Adalya-${day}.html`, html);
}

function downloadRangeStatement(
  data: LedgerData,
  from: string,
  to: string,
  locale: Locale,
  t: Parameters<typeof statementLabels>[0],
) {
  const labels = statementLabels(t);
  const inRange = (date: string) => date >= from && date <= to;
  const lines: StatementLine[] = [
    ...data.incomes.filter((item) => inRange(item.date)).map((item) => ({
      date: item.date,
      description:
        item.kind === "cash"
          ? `${labels.income} · ${labels.cash}${item.note ? ` · ${item.note}` : ""}`
          : `${labels.income} · ${labels.bank} ${item.bankName}${item.note ? ` · ${item.note}` : ""}`,
      amount: item.amount,
      direction: "in" as const,
    })),
    ...data.dailyExpenses.filter((item) => inRange(item.date)).map((item) => ({
      date: item.date,
      description: `${labels.daily}${item.description ? ` · ${item.description}` : ""}${item.location ? ` · ${item.location}` : ""}`,
      amount: item.amount,
      direction: "out" as const,
    })),
    ...data.aliExpenses.filter((item) => inRange(item.date)).map((item) => ({
      date: item.date,
      description: `${labels.ali}${item.description ? ` · ${item.description}` : ""}${item.location ? ` · ${item.location}` : ""}`,
      amount: item.amount,
      direction: "out" as const,
    })),
    ...data.monthlyExpenses
      .filter((item) => monthlyExpenseInRange(item, from, to))
      .map((item) => ({
        date: item.date ?? item.month,
        description: `${labels.monthly}${item.description ? ` · ${item.description}` : ""}${item.location ? ` · ${item.location}` : ""}`,
        amount: item.amount,
        direction: "out" as const,
      })),
  ].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));

  const html = buildStatementHtml({
    locale,
    period: `${from} — ${to}`,
    showDate: true,
    lines,
    labels,
  });
  downloadHtmlFile(`Adalya-${from}-${to}.html`, html);
}

function ReportFigure({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-[#85c8ff]">{label}</p>
      <p
        className={`font-num mt-1 text-2xl font-semibold ${accent ? "text-[#8be1e9]" : "text-white"}`}
      >
        {value}
      </p>
    </div>
  );
}

function Mini({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-[#f7f8f8] px-3 py-3 ${className}`}>
      <p className="text-xs text-[#46536d]">{label}</p>
      <p className="font-num mt-1 text-base font-semibold text-[#070e46]">
        {value}
      </p>
    </div>
  );
}
