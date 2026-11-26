import { filterByDate, getDaySummary, sum } from "./calculations";
import { formatDayLabel, formatIQD } from "./format";
import type { Locale } from "./i18n";
import type { LedgerData } from "./types";

export function buildTodaySummaryText(
  data: LedgerData,
  date: string,
  locale: Locale,
  labels: {
    title: string;
    income: string;
    dailyExpenses: string;
    netProfit: string;
    incomeLines: string;
    dailyLines: string;
    aliLines: string;
    cash: string;
    bank: string;
  },
) {
  const summary = getDaySummary(data, date);
  const incomes = filterByDate(data.incomes, date);
  const daily = filterByDate(data.dailyExpenses, date);
  const ali = filterByDate(data.aliExpenses, date);

  const lines: string[] = [
    labels.title,
    formatDayLabel(date, locale),
    date,
    "",
    `${labels.income}: ${formatIQD(summary.income, locale)}`,
    `${labels.dailyExpenses}: ${formatIQD(summary.dailyExpenses, locale)}`,
    `${labels.netProfit}: ${formatIQD(summary.netProfit, locale)}`,
    "",
    labels.incomeLines,
  ];

  if (incomes.length === 0) {
    lines.push("- —");
  } else {
    for (const item of incomes) {
      const method =
        item.kind === "cash"
          ? labels.cash
          : `${labels.bank}: ${item.bankName}`;
      const note = item.note ? ` (${item.note})` : "";
      lines.push(`- ${formatIQD(item.amount, locale)} | ${method}${note}`);
    }
  }

  lines.push("", labels.dailyLines);
  if (daily.length === 0) {
    lines.push("- —");
  } else {
    for (const item of daily) {
      lines.push(
        `- ${formatIQD(item.amount, locale)} | ${item.description} | ${item.location}`,
      );
    }
  }

  lines.push("", labels.aliLines);
  if (ali.length === 0) {
    lines.push("- —");
  } else {
    for (const item of ali) {
      lines.push(
        `- ${formatIQD(item.amount, locale)} | ${item.description} | ${item.location}`,
      );
    }
    lines.push(`Total: ${formatIQD(sum(ali.map((a) => a.amount)), locale)}`);
  }

  return lines.join("\n");
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
