import { BUSINESS_TIMEZONE, todayISO } from "./format";
import type { LedgerData } from "./types";

export interface DaySummary {
  date: string;
  income: number;
  dailyExpenses: number;
  aliExpenses: number;
  /** Net profit = income − daily expenses only (monthly + Ali excluded) */
  netProfit: number;
}

export function sum(values: number[]) {
  return values.reduce((acc, n) => acc + n, 0);
}

export function filterByDate<T extends { date: string }>(items: T[], date: string) {
  return items.filter((item) => item.date === date);
}

export function filterByMonth<T extends { date?: string; month?: string }>(
  items: T[],
  month: string,
) {
  return items.filter((item) => {
    if (item.month) return item.month === month;
    if (item.date) return item.date.startsWith(month);
    return false;
  });
}

export function getDaySummary(data: LedgerData, date: string): DaySummary {
  const income = sum(filterByDate(data.incomes, date).map((i) => i.amount));
  const dailyExpenses = sum(
    filterByDate(data.dailyExpenses, date).map((e) => e.amount),
  );
  const aliExpenses = sum(
    filterByDate(data.aliExpenses, date).map((e) => e.amount),
  );
  return {
    date,
    income,
    dailyExpenses,
    aliExpenses,
    netProfit: income - dailyExpenses,
  };
}

/** Remaining cash for a day = cash income − daily expenses. */
export function getDayCashRemaining(data: LedgerData, date: string) {
  const cashIncome = sum(
    filterByDate(data.incomes, date)
      .filter((i) => i.kind === "cash")
      .map((i) => i.amount),
  );
  const dailyExpenses = sum(
    filterByDate(data.dailyExpenses, date).map((e) => e.amount),
  );
  return {
    cashIncome,
    dailyExpenses,
    remaining: cashIncome - dailyExpenses,
  };
}

/** Remaining cash for a month = cash income − daily expenses. */
export function getMonthCashRemaining(data: LedgerData, month: string) {
  const cashIncome = sum(
    filterByMonth(data.incomes, month)
      .filter((i) => i.kind === "cash")
      .map((i) => i.amount),
  );
  const dailyExpenses = sum(
    filterByMonth(data.dailyExpenses, month).map((e) => e.amount),
  );
  return {
    cashIncome,
    dailyExpenses,
    remaining: cashIncome - dailyExpenses,
  };
}

export function getRecentDaySummaries(data: LedgerData, days = 14): DaySummary[] {
  const dates = new Set<string>();
  for (const item of [
    ...data.incomes,
    ...data.dailyExpenses,
    ...data.aliExpenses,
  ]) {
    dates.add(item.date);
  }

  // Walk back from Mauritania "today" so the chart axis matches the business calendar.
  const today = todayISO();
  const [y, m, d] = today.split("-").map(Number);
  for (let i = 0; i < days; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const label = new Intl.DateTimeFormat("en-CA", {
      timeZone: BUSINESS_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dt);
    dates.add(label);
  }

  return [...dates]
    .sort()
    .slice(-days)
    .map((date) => getDaySummary(data, date));
}

export function getIncomeBySource(
  data: LedgerData,
  month?: string,
  labels: { cash: string; bank: string } = { cash: "كاش", bank: "بنك" },
) {
  const rows = month
    ? data.incomes.filter((i) => i.date.startsWith(month))
    : data.incomes;

  const map = new Map<string, number>();
  for (const row of rows) {
    const key = row.kind === "cash" ? labels.cash : row.bankName || labels.bank;
    map.set(key, (map.get(key) ?? 0) + row.amount);
  }

  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getMonthTotals(data: LedgerData, month: string) {
  const incomes = filterByMonth(data.incomes, month);
  const dailyExpenses = filterByMonth(data.dailyExpenses, month);
  const monthlyExpenses = data.monthlyExpenses.filter((e) => e.month === month);
  const aliExpenses = filterByMonth(data.aliExpenses, month);

  const income = sum(incomes.map((i) => i.amount));
  const daily = sum(dailyExpenses.map((e) => e.amount));
  const monthly = sum(monthlyExpenses.map((e) => e.amount));
  const ali = sum(aliExpenses.map((e) => e.amount));

  // Daily net = income − daily expenses (summed across the month).
  const dailyNetProfit = income - daily;
  // Final net = daily net − monthly expenses − Professor Ali expenses.
  const finalNetProfit = dailyNetProfit - monthly - ali;

  return {
    income,
    dailyExpenses: daily,
    monthlyExpenses: monthly,
    aliExpenses: ali,
    dailyNetProfit,
    /** @deprecated use dailyNetProfit — kept for older call sites */
    netProfit: dailyNetProfit,
    finalNetProfit,
  };
}
