const TZ = "Asia/Karachi";

export function todayISO() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ });
}

export function formatDisplayDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

export function addMonthsISO(isoDate, monthsToAdd) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const totalMonths = m - 1 + monthsToAdd;
  const year = y + Math.floor(totalMonths / 12);
  const monthIndex = ((totalMonths % 12) + 12) % 12;
  const dim = daysInMonth(year, monthIndex);
  const day = Math.min(d, dim);
  return toISO(year, monthIndex + 1, day);
}

export function dateWithDayISO(isoMonthAnchor, dayOfMonth) {
  const [y, m] = isoMonthAnchor.split("-").map(Number);
  const dim = daysInMonth(y, m - 1);
  const day = Math.min(Math.max(1, dayOfMonth), dim);
  return toISO(y, m, day);
}

export function toISO(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isBefore(a, b) {
  return a < b;
}

export function lastDayOfMonthISO(isoDate) {
  const [y, m] = isoDate.split("-").map(Number);
  const dim = daysInMonth(y, m - 1);
  return toISO(y, m, dim);
}
