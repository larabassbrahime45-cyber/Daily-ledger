export function formatIQD(amount: number) {
  return new Intl.NumberFormat("ar-IQ", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(amount) + " د.ع";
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

export function formatDayLabel(date: string) {
  const d = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat("ar-IQ", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function formatMonthLabel(month: string) {
  const d = new Date(`${month}-01T12:00:00`);
  return new Intl.DateTimeFormat("ar-IQ", {
    month: "long",
    year: "numeric",
  }).format(d);
}
