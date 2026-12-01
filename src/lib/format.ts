import type { Locale } from "./i18n";

/** Business calendar timezone for Mauritania — all devices share the same "today". */
export const BUSINESS_TIMEZONE = "Africa/Nouakchott";

function intlLocale(locale: Locale) {
  return locale === "ar" ? "ar-MR" : "en-MR";
}

/** Banking-style amount (tabular digits) in Mauritanian ouguiya. */
export function formatIQD(amount: number, locale: Locale = "en") {
  const formatted = new Intl.NumberFormat(
    locale === "ar" ? "ar-MR" : "es-ES",
    {
      style: "decimal",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    },
  ).format(amount);
  return locale === "ar" ? `${formatted} أوقية` : `${formatted} MRU`;
}

/** Large display amount without currency suffix (currency shown separately). */
export function formatAmountOnly(amount: number, locale: Locale = "en") {
  return new Intl.NumberFormat(locale === "ar" ? "ar-MR" : "es-ES", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Calendar date YYYY-MM-DD in Africa/Nouakchott (not the device's local zone). */
export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Previous calendar day for a YYYY-MM-DD business date. */
export function previousDayISO(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day - 1));
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function currentMonthISO() {
  return todayISO().slice(0, 7);
}

/** Move a YYYY-MM value by a number of calendar months. */
export function shiftMonth(month: string, delta: number) {
  const [year, monthIndex] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${yyyy}-${mm}`;
}

/** Normalize a date-input value to YYYY-MM-DD (reject empty/invalid). */
export function normalizeDateInput(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return trimmed;
}

export function formatDayLabel(date: string, locale: Locale = "en") {
  const d = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function formatMonthLabel(month: string, locale: Locale = "en") {
  const d = new Date(`${month}-01T12:00:00`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
  }).format(d);
}
