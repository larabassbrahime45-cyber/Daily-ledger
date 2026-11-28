"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OwnerDrawer, type OwnerView } from "@/components/owner-drawer";
import {
  BankTransactions,
  ExpensesPage,
  FinancialReports,
} from "@/components/owner-pages";
import { RoleSwitchBar } from "@/components/role-gate";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import {
  filterByDate,
  getDayCashRemaining,
  getDaySummary,
  getIncomeBySource,
  getMonthCashRemaining,
  getMonthTotals,
  getRecentDaySummaries,
} from "@/lib/calculations";
import {
  buildTodaySummaryText,
  downloadTextFile,
} from "@/lib/download-summary";
import {
  currentMonthISO,
  formatAmountOnly,
  formatDayLabel,
  formatIQD,
  formatMonthLabel,
  normalizeDateInput,
  todayISO,
} from "@/lib/format";
import type { LedgerData } from "@/lib/types";

const CHART_COLORS = [
  "#001391",
  "#85c8ff",
  "#8be1e9",
  "#88e783",
  "#ffb56b",
  "#46536d",
  "#9694ff",
  "#adb8c2",
];

interface OwnerPanelProps {
  data: LedgerData;
  onSwitchRole: () => void;
}

export function OwnerPanel({ data, onSwitchRole }: OwnerPanelProps) {
  const { t, locale, dir } = useLocale();
  const today = todayISO();
  const month = currentMonthISO();
  const [view, setView] = useState<OwnerView>("summary");
  const [selectedDay, setSelectedDay] = useState(today);
  const incomeKey = t("chartIncome");
  const profitKey = t("chartProfit");

  const daySummaries = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const daySummary = useMemo(
    () => getDaySummary(data, selectedDay),
    [data, selectedDay],
  );
  const dayCash = useMemo(
    () => getDayCashRemaining(data, selectedDay),
    [data, selectedDay],
  );
  const dayEntryCount = useMemo(() => {
    return (
      filterByDate(data.incomes, selectedDay).length +
      filterByDate(data.dailyExpenses, selectedDay).length +
      filterByDate(data.aliExpenses, selectedDay).length
    );
  }, [data, selectedDay]);
  const monthTotals = useMemo(() => getMonthTotals(data, month), [data, month]);
  const monthCash = useMemo(
    () => getMonthCashRemaining(data, month),
    [data, month],
  );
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

  const tooltipStyle = {
    direction: tooltipDir as "rtl" | "ltr",
    borderRadius: 16,
    background: "#ffffff",
    border: "1px solid #cad1d8",
    color: "#070e46",
    boxShadow: "0 12px 30px -18px rgba(7,14,70,0.35)",
  };

  function downloadTodaySummary(date: string) {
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
    <div className="app-bg-light mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar
        role="owner"
        onSwitch={onSwitchRole}
        trailing={
          <OwnerDrawer
            view={view}
            onNavigate={setView}
            onDownloadSummary={downloadTodaySummary}
            onSwitchRole={onSwitchRole}
          />
        }
      />

      {view === "banks" ? <BankTransactions data={data} /> : null}
      {view === "reports" ? <FinancialReports data={data} /> : null}
      {view === "expenses" ? <ExpensesPage data={data} /> : null}

      {view === "summary" ? (
      <>
      <section className="animate-fade-up adalya-hero-card rounded-[1.75rem] p-5 text-white">
        <div className="space-y-2">
          <Label htmlFor="owner-day" className="text-sm text-[#85c8ff]">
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
            className="border-white/20 bg-white/10 text-white"
          />
          <p className="text-sm text-[#85c8ff]">
            {formatDayLabel(selectedDay, locale)}
            {selectedDay === today ? ` · ${t("today")}` : ""}
          </p>
        </div>

        <div className="mt-5">
          <p className="text-sm text-[#85c8ff]">{t("cashRemaining")}</p>
          <p className="font-num mt-1 text-4xl font-semibold tracking-tight">
            {formatAmountOnly(dayCash.remaining, locale)}
          </p>
          <p className="mt-1 text-xs text-[#8be1e9]">
            {locale === "ar" ? "أوقية" : "MRU"} · {t("cashRemainingHint")}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <HeroStat
            label={t("dailyIncome")}
            value={formatAmountOnly(daySummary.income, locale)}
          />
          <HeroStat
            label={t("dailyNetProfit")}
            value={formatAmountOnly(daySummary.netProfit, locale)}
            accent
          />
          <HeroStat
            label={t("dailyExpenses")}
            value={formatAmountOnly(daySummary.dailyExpenses, locale)}
          />
          <HeroStat label={t("entriesThisDay")} value={String(dayEntryCount)} />
        </div>
      </section>

      <section className="animate-fade-up-delay space-y-3 glass-card rounded-[1.5rem] p-4">
        <h2 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("monthSummary")} {formatMonthLabel(month, locale)}
        </h2>
        <div className="rounded-2xl border border-[#85c8ff]/50 bg-[#eaf4ff] px-4 py-4">
          <p className="text-sm text-[#46536d]">{t("finalNetProfit")}</p>
          <p className="font-num mt-1 text-3xl font-semibold text-[#001391]">
            {formatIQD(monthTotals.finalNetProfit, locale)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#8be1e9]/60 bg-[#f0fcfd] px-4 py-4">
          <p className="text-sm text-[#46536d]">{t("cashRemaining")}</p>
          <p className="font-num mt-1 text-2xl font-semibold text-[#001391]">
            {formatIQD(monthCash.remaining, locale)}
          </p>
          <p className="mt-1 text-xs text-[#46536d]">{t("cashRemainingHint")}</p>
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

      <section className="animate-fade-up-delay2 space-y-3 glass-card rounded-[1.5rem] p-4">
        <h2 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("incomeProfitByDays")}
        </h2>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={profitChartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="adalyaIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#001391" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#001391" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="adalyaProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#85c8ff" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#85c8ff" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ea" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#46536d" }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#46536d", fontFamily: "var(--font-num)" }}
                width={48}
                tickFormatter={compactAxis}
              />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                contentStyle={tooltipStyle}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey={incomeKey}
                stroke="#001391"
                strokeWidth={2.5}
                fill="url(#adalyaIncome)"
                dot={{ r: 2.5, fill: "#001391" }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey={profitKey}
                stroke="#2aa3ef"
                strokeWidth={2.5}
                fill="url(#adalyaProfit)"
                dot={{ r: 2.5, fill: "#85c8ff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="animate-fade-up-delay2 space-y-3 glass-card rounded-[1.5rem] p-4">
        <h2 className="font-heading text-lg font-semibold text-[#070e46]">
          {t("incomeSourcesTitle")}
        </h2>
        {bySource.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#46536d]">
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
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {bySource.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                    contentStyle={tooltipStyle}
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ea" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#46536d" }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    tick={{
                      fontSize: 10,
                      fill: "#46536d",
                      fontFamily: "var(--font-num)",
                    }}
                    width={48}
                    tickFormatter={compactAxis}
                  />
                  <Tooltip
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                    contentStyle={tooltipStyle}
                  />
                  <Bar
                    dataKey="value"
                    name={t("chartIncomeBar")}
                    radius={[12, 12, 0, 0]}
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
      </>
      ) : null}
    </div>
  );
}

function HeroStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-3">
      <p className="text-xs text-[#85c8ff]">{label}</p>
      <p
        className={`font-num mt-1 text-lg font-semibold ${accent ? "text-[#8be1e9]" : "text-white"}`}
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
    <div className={`rounded-2xl bg-[#f7f8f8] px-3 py-3 ${className}`}>
      <p className="text-xs text-[#46536d]">{label}</p>
      <p className="font-num mt-1 text-base font-semibold text-[#070e46]">
        {value}
      </p>
    </div>
  );
}
