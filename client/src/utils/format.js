export function formatPkrFromPaisa(paisa = 0) {
  const rupees = Math.trunc(Number(paisa) / 100);
  return `Rs. ${rupees.toLocaleString("en-US")}`;
}

export function formatDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonthYear(iso) {
  if (!iso) return "—";
  const [year, month] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Karachi",
  });
}

export function todayISO() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

export function statusLabel(status) {
  const map = {
    pending: "Pending",
    paid: "Paid",
    overdue: "Overdue",
    partially_paid: "Partially paid",
    scheduled: "Scheduled",
    completed: "Completed",
    draft: "Draft",
    active: "Active",
    removed: "Removed",
  };
  return map[status] || status;
}

export function getPayoutDateForTurn(turnNumber) {
  const turn = Number(turnNumber);
  if (!turn || turn < 1) return null;
  // Turn 1 is 10/Nov/26; subsequent turns advance by 1 month on the 10th
  const baseYear = 2026;
  const baseMonthIndex = 10; // 0-indexed: 10 is November
  const totalMonths = baseMonthIndex + (turn - 1);
  const year = baseYear + Math.floor(totalMonths / 12);
  const monthIndex = totalMonths % 12;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const shortYear = String(year).slice(-2);
  return `10/${months[monthIndex]}/${shortYear}`;
}
