"use client";

import { useMemo } from "react";
import { Download, MoreVertical } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RoleSwitchBar } from "@/components/role-gate";
import { useLocale } from "@/hooks/use-locale";
import {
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
  todayISO,
} from "@/lib/format";
import type { LedgerData } from "@/lib/types";

const CHART_COLORS = [
  "#1f6b57",
  "#c4a35a",
  "#2f8f75",
  "#8b6b2e",
  "#4a7c6f",
  "#d4b96a",
  "#165a4a",
  "#a8893f",
];

interface OwnerPanelProps {
  data: LedgerData;
  onSwitchRole: () => void;
}

export function OwnerPanel({ data, onSwitchRole }: OwnerPanelProps) {
  const { t, locale, dir } = useLocale();
  const today = todayISO();
  const month = currentMonthISO();
  const incomeKey = t("chartIncome");
  const profitKey = t("chartProfit");

  const daySummaries = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const todaySummary = useMemo(
    () =>
      daySummaries.find((d) => d.date === today) ?? {
        date: today,
        income: 0,
        dailyExpenses: 0,
        aliExpenses: 0,
        netProfit: 0,
      },
    [daySummaries, today],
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
  const compactAxis = (v: number) => {
    if (locale === "ar") {
      return v >= 1_000_000
        ? `${Math.round(v / 1_000_000)}م`
        : v >= 1000
          ? `${Math.round(v / 1000)}أ`
          : String(v);
    }
    return v >= 1_000_000
      ? `${Math.round(v / 1_000_000)}M`
      : v >= 1000
        ? `${Math.round(v / 1000)}k`
        : String(v);
  };

  function downloadTodaySummary() {
    const content = buildTodaySummaryText(data, today, locale, {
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
    downloadTextFile(`${t("summaryFileName")}-${today}.txt`, content);
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar
        role="owner"
        onSwitch={onSwitchRole}
        trailing={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="border-[#1f6b57]/25 bg-white/70 text-[#1f6b57]"
                aria-label="Menu"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuItem onClick={downloadTodaySummary}>
                <Download className="h-4 w-4" />
                {t("downloadTodaySummary")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <section className="animate-fade-up rounded-2xl bg-[#12352c] p-5 text-white shadow-[0_20px_50px_-28px_rgba(18,53,44,0.8)]">
        <p className="text-sm text-white/70">
          {t("today")} — {formatDayLabel(today, locale)}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Stat
            label={t("dailyIncome")}
            value={formatIQD(todaySummary.income, locale)}
          />
          <Stat
            label={t("dailyNetProfit")}
            value={formatIQD(todaySummary.netProfit, locale)}
            emphasize
          />
          <Stat
            label={t("dailyExpenses")}
            value={formatIQD(todaySummary.dailyExpenses, locale)}
          />
        </div>
      </section>

      <section className="animate-fade-up-delay space-y-3 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-[#12352c]">
          {t("monthSummary")} {formatMonthLabel(month, locale)}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <MiniStat
            label={t("income")}
            value={formatIQD(monthTotals.income, locale)}
          />
          <MiniStat
            label={t("netProfit")}
            value={formatIQD(monthTotals.netProfit, locale)}
          />
          <MiniStat
            label={t("dailyExpensesShort")}
            value={formatIQD(monthTotals.dailyExpenses, locale)}
          />
          <MiniStat
            label={t("monthlyExpensesShort")}
            value={formatIQD(monthTotals.monthlyExpenses, locale)}
            muted
            mutedHint={t("notInCalc")}
          />
          <MiniStat
            label={t("aliExpenses")}
            value={formatIQD(monthTotals.aliExpenses, locale)}
            muted
            mutedHint={t("notInCalc")}
            className="col-span-2"
          />
        </div>
      </section>

      <section className="animate-fade-up-delay2 space-y-3 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-[#12352c]">
          {t("incomeProfitByDays")}
        </h2>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={profitChartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#d5e5de" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10 }}
                width={48}
                tickFormatter={compactAxis}
              />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                contentStyle={{ direction: tooltipDir, borderRadius: 12 }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey={incomeKey}
                stroke="#1f6b57"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey={profitKey}
                stroke="#c4a35a"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="animate-fade-up-delay2 space-y-3 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-[#12352c]">
          {t("incomeSourcesTitle")}
        </h2>
        {bySource.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#5f7a70]">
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
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                    contentStyle={{ direction: tooltipDir, borderRadius: 12 }}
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5e5de" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    width={48}
                    tickFormatter={compactAxis}
                  />
                  <Tooltip
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
                    contentStyle={{ direction: tooltipDir, borderRadius: 12 }}
                  />
                  <Bar
                    dataKey="value"
                    name={t("chartIncomeBar")}
                    radius={[8, 8, 0, 0]}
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
    </div>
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
      <p className="text-xs text-white/60">{label}</p>
      <p
        className={`mt-1 font-heading font-semibold ${emphasize ? "text-xl text-[#e8d5a3]" : "text-lg"}`}
      >
        {value}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  muted,
  mutedHint,
  className = "",
}: {
  label: string;
  value: string;
  muted?: boolean;
  mutedHint?: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl px-3 py-3 ${muted ? "bg-[#fff7e6]" : "bg-[#eef6f2]"} ${className}`}
    >
      <p className={`text-xs ${muted ? "text-[#7a5a12]" : "text-[#5f7a70]"}`}>
        {label}
        {muted && mutedHint ? ` ${mutedHint}` : ""}
      </p>
      <p className="mt-1 font-heading text-base font-semibold text-[#12352c]">
        {value}
      </p>
    </div>
  );
}
