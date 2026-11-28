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

export interface StatementLine {
  date?: string;
  description: string;
  amount: number;
  direction: "in" | "out";
}

function esc(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Bank-style Adalya account statement as a standalone HTML file. */
export function buildStatementHtml(input: {
  locale: Locale;
  period: string;
  showDate: boolean;
  lines: StatementLine[];
  labels: {
    title: string;
    date: string;
    operation: string;
    amount: string;
    totalIn: string;
    totalOut: string;
    total: string;
    empty: string;
    phone: string;
  };
}) {
  const dir = input.locale === "ar" ? "rtl" : "ltr";
  const totalIn = input.lines
    .filter((line) => line.direction === "in")
    .reduce((sum, line) => sum + line.amount, 0);
  const totalOut = input.lines
    .filter((line) => line.direction === "out")
    .reduce((sum, line) => sum + line.amount, 0);
  const net = totalIn - totalOut;

  const rows =
    input.lines.length === 0
      ? `<tr><td colspan="${input.showDate ? 3 : 2}" class="empty">${esc(input.labels.empty)}</td></tr>`
      : input.lines
          .map((line) => {
            const signed =
              line.direction === "in"
                ? formatIQD(line.amount, input.locale)
                : `− ${formatIQD(line.amount, input.locale)}`;
            const dateCell = input.showDate
              ? `<td class="date">${esc(line.date ?? "")}</td>`
              : "";
            return `<tr class="${line.direction}">
              ${dateCell}
              <td>${esc(line.description)}</td>
              <td class="amt ${line.direction}">${esc(signed)}</td>
            </tr>`;
          })
          .join("");

  const dateHead = input.showDate ? `<th>${esc(input.labels.date)}</th>` : "";

  return `<!DOCTYPE html>
<html lang="${input.locale}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>Adalya</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #e8eef8; color: #070e46; font-family: "Segoe UI", Tahoma, sans-serif; }
    .sheet { max-width: 820px; margin: 28px auto; background: #fff; border-radius: 18px; overflow: hidden; box-shadow: 0 24px 60px -36px rgba(0,19,145,.55); }
    header { display: flex; justify-content: space-between; gap: 20px; padding: 28px 32px; background: linear-gradient(135deg, #001391 0%, #0a2499 58%, #07185f 100%); color: #fff; }
    .brand { display: flex; gap: 14px; align-items: center; }
    .logo { width: 64px; height: 64px; border-radius: 18px; background: #8be1e9; color: #001391; display: grid; place-items: center; font-weight: 800; font-size: 22px; letter-spacing: -0.04em; }
    h1 { margin: 0; font-size: 32px; letter-spacing: -0.03em; }
    .phone { margin: 4px 0 0; color: #8be1e9; font-size: 15px; }
    .meta { text-align: ${dir === "rtl" ? "left" : "right"}; }
    .meta p { margin: 0; }
    .kicker { color: #85c8ff; font-size: 13px; letter-spacing: .12em; text-transform: uppercase; }
    .period { margin-top: 8px; font-size: 18px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: start; font-size: 12px; letter-spacing: .04em; color: #46536d; background: #f7f8f8; padding: 12px 18px; border-bottom: 1px solid #e2e6ea; }
    td { padding: 12px 18px; border-bottom: 1px solid #eef1f4; font-size: 14px; }
    td.amt, th.amt { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
    td.date { color: #46536d; white-space: nowrap; }
    .in { color: #0b7a3b; }
    .out { color: #9f1239; }
    .empty { text-align: center; color: #46536d; padding: 28px; }
    tfoot td { background: #f7f8f8; font-weight: 700; }
    .net td { background: #001391; color: #fff; font-size: 16px; }
    .foot { padding: 16px 32px 28px; color: #46536d; font-size: 12px; }
  </style>
</head>
<body>
  <article class="sheet">
    <header>
      <div class="brand">
        <div class="logo">AD</div>
        <div>
          <h1>Adalya</h1>
          <p class="phone">${esc(input.labels.phone)}</p>
        </div>
      </div>
      <div class="meta">
        <p class="kicker">${esc(input.labels.title)}</p>
        <p class="period">${esc(input.period)}</p>
      </div>
    </header>
    <table>
      <thead>
        <tr>
          ${dateHead}
          <th>${esc(input.labels.operation)}</th>
          <th class="amt">${esc(input.labels.amount)}</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr>
          <td colspan="${input.showDate ? 2 : 1}">${esc(input.labels.totalIn)}</td>
          <td class="amt in">${esc(formatIQD(totalIn, input.locale))}</td>
        </tr>
        <tr>
          <td colspan="${input.showDate ? 2 : 1}">${esc(input.labels.totalOut)}</td>
          <td class="amt out">${esc(formatIQD(totalOut, input.locale))}</td>
        </tr>
        <tr class="net">
          <td colspan="${input.showDate ? 2 : 1}">${esc(input.labels.total)}</td>
          <td class="amt">${esc(formatIQD(net, input.locale))}</td>
        </tr>
      </tfoot>
    </table>
    <p class="foot">Adalya · ${esc(input.labels.phone)}</p>
  </article>
</body>
</html>`;
}

export function downloadHtmlFile(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
