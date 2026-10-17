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
