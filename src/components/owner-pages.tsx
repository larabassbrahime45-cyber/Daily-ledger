"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import {
  filterByDate,
  getDayCashRemaining,
  getDaySummary,
  getRangeTotals,
  getWalletBalances,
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
  normalizeDateInput,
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
    b.month.localeCompare(a.month),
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
                    {item.month}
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
  const startMonth = from.slice(0, 7);
  const endMonth = to.slice(0, 7);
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
      .filter((item) => item.month >= startMonth && item.month <= endMonth)
      .map((item) => ({
        date: item.month,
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
