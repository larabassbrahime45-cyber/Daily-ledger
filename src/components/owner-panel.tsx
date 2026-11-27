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
import { EntryList } from "@/components/entry-list";
import { OwnerDrawer } from "@/components/owner-drawer";
import { RoleSwitchBar } from "@/components/role-gate";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import type { LedgerData } from "@/lib/types";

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

interface OwnerPanelProps {
  data: LedgerData;
  onSwitchRole: () => void;
  onRemove: (
    kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
    id: string,
  ) => void | Promise<void>;
}

export function OwnerPanel({ data, onSwitchRole, onRemove }: OwnerPanelProps) {
  const { t, locale, dir } = useLocale();
  const today = todayISO();
  const month = currentMonthISO();
  const [selectedDay, setSelectedDay] = useState(today);
  const incomeKey = t("chartIncome");
  const profitKey = t("chartProfit");

  const daySummaries = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const daySummary = useMemo(
    () => getDaySummary(data, selectedDay),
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
    <div className="app-bg mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar
        role="owner"
        onSwitch={onSwitchRole}
        trailing={
          <OwnerDrawer
            onDownloadSummary={downloadTodaySummary}
            onSwitchRole={onSwitchRole}
          />
        }
      />

      <section className="animate-fade-up glass-card rounded-[1.5rem] p-5">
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
        <div className="mt-4 grid grid-cols-2 gap-4">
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
          <Stat
            label={t("entriesThisDay")}
            value={String(dayEntryCount)}
          />
        </div>
        <p className="mt-3 text-xs text-[#8e8e93]">
          {t("dailyNetProfit")} = {t("dailyIncome")} − {t("dailyExpenses")}
        </p>
      </section>

      <section className="animate-fade-up-delay space-y-4 glass-card rounded-[1.5rem] p-4">
        <EntryList
          title={t("dayIncomeList")}
          empty={t("noDayEntries")}
          items={filterByDate(data.incomes, selectedDay)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount, locale),
              secondary:
                item.kind === "cash"
                  ? t("cash")
                  : `${t("bankPrefix")}: ${item.bankName}${item.note ? ` — ${item.note}` : ""}`,
            }))}
          onRemove={(id) => onRemove("incomes", id)}
        />
        <EntryList
          title={t("dayExpenseList")}
          empty={t("noDayEntries")}
          items={filterByDate(data.dailyExpenses, selectedDay)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount, locale),
              secondary: `${item.description} — ${item.location}`,
            }))}
          onRemove={(id) => onRemove("dailyExpenses", id)}
        />
        <EntryList
          title={t("dayAliList")}
          empty={t("noDayEntries")}
          items={filterByDate(data.aliExpenses, selectedDay)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount, locale),
              secondary: `${item.description} — ${item.location}`,
            }))}
          onRemove={(id) => onRemove("aliExpenses", id)}
        />
      </section>

      <section className="animate-fade-up-delay space-y-3 glass-card rounded-[1.5rem] p-4">
        <h2 className="font-heading text-lg font-semibold text-white">
          {t("monthSummary")} {formatMonthLabel(month, locale)}
        </h2>
        <div className="rounded-2xl border border-[#34c759]/35 bg-[#14301c] px-4 py-4">
          <p className="text-sm text-[#8e8e93]">{t("finalNetProfit")}</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#34c759]">
            {formatIQD(monthTotals.finalNetProfit, locale)}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#8e8e93]">
            {t("finalNetProfitHint")}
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
        <p className="text-xs leading-relaxed text-[#8e8e93]">{t("profitRule")}</p>
      </section>

      <section className="animate-fade-up-delay2 space-y-3 glass-card rounded-[1.5rem] p-4">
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

      <section className="animate-fade-up-delay2 space-y-3 glass-card rounded-[1.5rem] p-4">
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
                    formatter={(value) => formatIQD(Number(value ?? 0), locale)}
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
      className={`rounded-2xl px-3 py-3 ${muted ? "bg-[#2a2118]" : "bg-[#2c2c2e]"} ${className}`}
    >
      <p className={`text-xs ${muted ? "text-[#e8872a]/80" : "text-[#8e8e93]"}`}>
        {label}
        {muted && mutedHint ? ` ${mutedHint}` : ""}
      </p>
      <p className="mt-1 font-heading text-base font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
