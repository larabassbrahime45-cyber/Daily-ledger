"use client";

import { useMemo } from "react";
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
import { RoleSwitchBar } from "@/components/role-gate";
import {
  getIncomeBySource,
  getMonthTotals,
  getRecentDaySummaries,
} from "@/lib/calculations";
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
  const today = todayISO();
  const month = currentMonthISO();

  const daySummaries = useMemo(() => getRecentDaySummaries(data, 14), [data]);
  const todaySummary = useMemo(
    () => daySummaries.find((d) => d.date === today) ?? {
      date: today,
      income: 0,
      dailyExpenses: 0,
      aliExpenses: 0,
      netProfit: 0,
    },
    [daySummaries, today],
  );
  const monthTotals = useMemo(() => getMonthTotals(data, month), [data, month]);
  const bySource = useMemo(() => getIncomeBySource(data, month), [data, month]);

  const profitChartData = daySummaries.map((d) => ({
    label: formatDayLabel(d.date),
    مدخول: d.income,
    ربح: d.netProfit,
  }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar role="owner" onSwitch={onSwitchRole} />

      <section className="animate-fade-up rounded-2xl bg-[#12352c] p-5 text-white shadow-[0_20px_50px_-28px_rgba(18,53,44,0.8)]">
        <p className="text-sm text-white/70">اليوم — {formatDayLabel(today)}</p>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Stat label="المدخول اليومي" value={formatIQD(todaySummary.income)} />
          <Stat
            label="الربح الصافي اليومي"
            value={formatIQD(todaySummary.netProfit)}
            emphasize
          />
          <Stat
            label="المصاريف اليومية"
            value={formatIQD(todaySummary.dailyExpenses)}
          />
          <Stat
            label="مصاريف أستاذ عالي"
            value={formatIQD(todaySummary.aliExpenses)}
          />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-white/55">
          الربح الصافي = المدخول − المصاريف اليومية فقط. المصاريف الشهرية لا تدخل
          في الحساب.
        </p>
      </section>

      <section className="animate-fade-up-delay space-y-3 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-[#12352c]">
          ملخص {formatMonthLabel(month)}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <MiniStat label="المدخول" value={formatIQD(monthTotals.income)} />
          <MiniStat
            label="الربح الصافي"
            value={formatIQD(monthTotals.netProfit)}
          />
          <MiniStat
            label="مصاريف يومية"
            value={formatIQD(monthTotals.dailyExpenses)}
          />
          <MiniStat
            label="مصاريف شهرية"
            value={formatIQD(monthTotals.monthlyExpenses)}
            muted
          />
          <MiniStat
            label="مصاريف أستاذ عالي"
            value={formatIQD(monthTotals.aliExpenses)}
            className="col-span-2"
          />
        </div>
      </section>

      <section className="animate-fade-up-delay2 space-y-3 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-[#12352c]">
          المدخول والربح بين الأيام
        </h2>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={profitChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d5e5de" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis
                tick={{ fontSize: 10 }}
                width={48}
                tickFormatter={(v) =>
                  v >= 1_000_000
                    ? `${Math.round(v / 1_000_000)}م`
                    : v >= 1000
                      ? `${Math.round(v / 1000)}أ`
                      : String(v)
                }
              />
              <Tooltip
                formatter={(value) => formatIQD(Number(value ?? 0))}
                contentStyle={{ direction: "rtl", borderRadius: 12 }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="مدخول"
                stroke="#1f6b57"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="ربح"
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
          أكثر المداخيل: بنوك أم كاش؟
        </h2>
        {bySource.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#5f7a70]">
            لا يوجد مدخول هذا الشهر بعد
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
                    formatter={(value) => formatIQD(Number(value ?? 0))}
                    contentStyle={{ direction: "rtl", borderRadius: 12 }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="h-48 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bySource} margin={{ top: 4, right: 4, left: 0, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5e5de" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    width={48}
                    tickFormatter={(v) =>
                      v >= 1_000_000
                        ? `${Math.round(v / 1_000_000)}م`
                        : v >= 1000
                          ? `${Math.round(v / 1000)}أ`
                          : String(v)
                    }
                  />
                  <Tooltip
                    formatter={(value) => formatIQD(Number(value ?? 0))}
                    contentStyle={{ direction: "rtl", borderRadius: 12 }}
                  />
                  <Bar dataKey="value" name="المدخول" radius={[8, 8, 0, 0]}>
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
  className = "",
}: {
  label: string;
  value: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl px-3 py-3 ${muted ? "bg-[#fff7e6]" : "bg-[#eef6f2]"} ${className}`}
    >
      <p className={`text-xs ${muted ? "text-[#7a5a12]" : "text-[#5f7a70]"}`}>
        {label}
        {muted ? " (لا تدخل بالحساب)" : ""}
      </p>
      <p className="mt-1 font-heading text-base font-semibold text-[#12352c]">
        {value}
      </p>
    </div>
  );
}
