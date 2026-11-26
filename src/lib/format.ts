import type { Locale } from "./i18n";

function intlLocale(locale: Locale) {
  return locale === "ar" ? "ar-IQ" : "en-US";
}

export function formatIQD(amount: number, locale: Locale = "ar") {
  const formatted = new Intl.NumberFormat(intlLocale(locale), {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(amount);
  return locale === "ar" ? `${formatted} د.ع` : `${formatted} IQD`;
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

export function currentMonthISO() {
  return todayISO().slice(0, 7);
}

export function formatDayLabel(date: string, locale: Locale = "ar") {
  const d = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function formatMonthLabel(month: string, locale: Locale = "ar") {
  const d = new Date(`${month}-01T12:00:00`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
  }).format(d);
}
