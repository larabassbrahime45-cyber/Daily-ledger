import { BUSINESS_TIMEZONE, shiftMonth, todayISO } from "./format";
import { COMMON_BANKS, type LedgerData } from "./types";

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

/** Months from the earliest ledger entry through `latest`, including empty months in between. */
export function ledgerMonths(data: LedgerData, latest: string) {
  const found: string[] = [];
  const push = (value?: string) => {
    if (value && /^\d{4}-\d{2}$/.test(value)) found.push(value);
  };
  for (const item of data.incomes) push(item.date.slice(0, 7));
  for (const item of data.dailyExpenses) push(item.date.slice(0, 7));
  for (const item of data.monthlyExpenses) {
    push(item.date?.slice(0, 7));
    push(item.month);
  }
  for (const item of data.aliExpenses) push(item.date.slice(0, 7));

  const earliest = found.length > 0 ? found.sort()[0] : latest;
  const start = earliest < latest ? earliest : latest;
  const months: string[] = [];
  let cursor = start;
  for (let i = 0; i < 240 && cursor <= latest; i += 1) {
    months.push(cursor);
    cursor = shiftMonth(cursor, 1);
  }
  if (!months.includes(latest)) months.push(latest);
  return months;
}

export function filterByMonth<T extends { date?: string; month?: string }>(
  items: T[],
  month: string,
) {
  return items.filter((item) => {
    if (item.date?.startsWith(month)) return true;
    if (!item.month) return false;
    return item.month === month || item.month.startsWith(`${month}-`);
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
  const monthlyExpenses = data.monthlyExpenses.filter((e) =>
    (e.date ?? e.month).startsWith(month),
  );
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

/** All recorded wallet totals. Spending leaves cash only. */
export function getWalletBalances(data: LedgerData) {
  const banks = new Map<string, number>();
  for (const name of COMMON_BANKS) banks.set(name, 0);

  let cashIn = 0;
  for (const row of data.incomes) {
    if (row.kind === "cash") {
      cashIn += row.amount;
      continue;
    }
    const name = row.bankName.trim() || "Bank";
    banks.set(name, (banks.get(name) ?? 0) + row.amount);
  }

  const dailyExpenses = sum(data.dailyExpenses.map((e) => e.amount));
  return {
    banks: [...banks.entries()].map(([name, total]) => ({ name, total })),
    cashIn,
    dailyExpenses,
    cashRemaining: cashIn - dailyExpenses,
  };
}

/** A dated monthly expense matches the exact days. Older month-only rows match any range that touches that month. */
export function monthlyExpenseInRange(
  item: { month: string; date?: string },
  start: string,
  end: string,
) {
  if (item.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
    return item.date >= start && item.date <= end;
  }
  const startMonth = start.slice(0, 7);
  const endMonth = end.slice(0, 7);
  return item.month >= startMonth && item.month <= endMonth;
}

/** Totals between two calendar dates, inclusive. */
export function getRangeTotals(data: LedgerData, from: string, to: string) {
  const start = from <= to ? from : to;
  const end = from <= to ? to : from;
  const inRange = (date: string) => date >= start && date <= end;

  const incomes = data.incomes.filter((i) => inRange(i.date));
  const dailyExpenses = data.dailyExpenses.filter((e) => inRange(e.date));
  const aliExpenses = data.aliExpenses.filter((e) => inRange(e.date));
  const monthlyExpenses = data.monthlyExpenses.filter((e) =>
    monthlyExpenseInRange(e, start, end),
  );

  const income = sum(incomes.map((i) => i.amount));
  const daily = sum(dailyExpenses.map((e) => e.amount));
  const monthly = sum(monthlyExpenses.map((e) => e.amount));
  const ali = sum(aliExpenses.map((e) => e.amount));
  const cashIn = sum(
    incomes.filter((i) => i.kind === "cash").map((i) => i.amount),
  );

  return {
    start,
    end,
    income,
    dailyExpenses: daily,
    monthlyExpenses: monthly,
    aliExpenses: ali,
    dailyNetProfit: income - daily,
    finalNetProfit: income - daily - monthly - ali,
    cashIn,
    cashRemaining: cashIn - daily,
  };
}
