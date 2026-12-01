"use client";

import { useRef, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  AnalysisPage,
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
  getDaySummary,
  getIncomeBySource,
  getMonthTotals,
  getRecentDaySummaries,
  ledgerMonths,
} from "@/lib/calculations";
import {
  currentMonthISO,
  formatAmountOnly,
  formatDayLabel,
  formatIQD,
  formatMonthLabel,
  normalizeDateInput,
  previousDayISO,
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
  const [view, setView] = useState<OwnerView>("summary");
  const autoDay = useMemo(
    () =>
      data.incomes.some((entry) => entry.date === today)
        ? today
        : previousDayISO(today),
    [data.incomes, today],
  );
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const selectedDay = pickedDay ?? autoDay;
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

  const tooltipStyle = {
    direction: tooltipDir as "rtl" | "ltr",
    borderRadius: 16,
    background: "#ffffff",
    border: "1px solid #cad1d8",
    color: "#070e46",
    boxShadow: "0 12px 30px -18px rgba(7,14,70,0.35)",
  };

  return (
    <div className="app-bg-light mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar
        role="owner"
        onSwitch={onSwitchRole}
        trailing={
          <OwnerDrawer
            view={view}
            onNavigate={setView}
            onSwitchRole={onSwitchRole}
          />
        }
      />

      {view === "banks" ? <BankTransactions data={data} /> : null}
      {view === "reports" ? <FinancialReports data={data} /> : null}
      {view === "analysis" ? <AnalysisPage data={data} /> : null}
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
              if (next) setPickedDay(next);
            }}
            className="border-white/20 bg-white/10 text-white"
          />
          <p className="text-sm text-[#85c8ff]">
            {formatDayLabel(selectedDay, locale)}
            {selectedDay === today ? ` · ${t("today")}` : ""}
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

      <MonthSummary
        title={`${t("monthSummary")} ${formatMonthLabel(month, locale)}`}
        canOlder={canOlder}
        canNewer={canNewer}
        previousLabel={t("previousMonth")}
        nextLabel={t("nextMonth")}
        hint={canOlder ? t("swipeMonthHint") : ""}
        onOlder={() => setPickedMonth(months[monthIndex - 1])}
        onNewer={() => {
          const next = months[monthIndex + 1];
          setPickedMonth(next === currentMonth ? null : next);
        }}
      >
        <div className="rounded-2xl border border-[#85c8ff]/50 bg-[#eaf4ff] px-4 py-4">
          <p className="text-sm text-[#46536d]">{t("finalNetProfit")}</p>
          <p className="font-num mt-1 text-3xl font-semibold text-[#001391]">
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
      </MonthSummary>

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

function MonthSummary({
  title,
  canOlder,
  canNewer,
  previousLabel,
  nextLabel,
  hint,
  onOlder,
  onNewer,
  children,
}: {
  title: string;
  canOlder: boolean;
  canNewer: boolean;
  previousLabel: string;
  nextLabel: string;
  hint: string;
  onOlder: () => void;
  onNewer: () => void;
  children: ReactNode;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [dragX, setDragX] = useState(0);

  function begin(x: number, y: number) {
    start.current = { x, y };
    setDragX(0);
    const move = (event: PointerEvent) => {
      if (!start.current) return;
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      if (Math.abs(dx) <= Math.abs(dy)) return;
      const atEdge = (dx < 0 && !canOlder) || (dx > 0 && !canNewer);
      setDragX(atEdge ? dx * 0.25 : dx);
    };
    const detach = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
    };
    const cancel = () => {
      start.current = null;
      setDragX(0);
      detach();
    };
    const finish = (event: PointerEvent) => {
      const origin = start.current;
      start.current = null;
      setDragX(0);
      detach();
      if (!origin) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) onOlder();
      else onNewer();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
  }

  return (
    <section
      className="animate-fade-up-delay space-y-3 glass-card touch-pan-y overflow-hidden rounded-[1.5rem] p-4"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if ((event.target as HTMLElement).closest("button")) return;
        begin(event.clientX, event.clientY);
      }}
    >
      <div
        className="space-y-3"
        style={{
          transform: dragX === 0 ? undefined : `translateX(${dragX}px)`,
          transition: dragX === 0 ? "transform 180ms ease" : undefined,
        }}
      >
        <div className="flex items-center gap-2" dir="ltr">
          <button
            type="button"
            aria-label={previousLabel}
            disabled={!canOlder}
            onClick={onOlder}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#001391] disabled:text-[#adb8c2]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="min-w-0 flex-1 text-center font-heading text-lg font-semibold text-[#070e46]">
            {title}
          </h2>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={!canNewer}
            onClick={onNewer}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#001391] disabled:text-[#adb8c2]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        {hint ? (
          <p className="text-center text-xs text-[#46536d]">{hint}</p>
        ) : null}
        {children}
      </div>
    </section>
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
