import { statusLabel } from "../utils/format.js";

const STYLES = {
  paid: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    pulse: false,
  },
  completed: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    pulse: false,
  },
  active: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    pulse: true,
  },
  pending: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/80",
    dot: "bg-amber-500",
    pulse: false,
  },
  scheduled: {
    badge: "bg-sky-50 text-sky-700 border-sky-200/80",
    dot: "bg-sky-500",
    pulse: false,
  },
  draft: {
    badge: "bg-slate-50 text-slate-600 border-slate-200/80",
    dot: "bg-slate-400",
    pulse: false,
  },
  overdue: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
    pulse: true,
  },
  partially_paid: {
    badge: "bg-orange-50 text-orange-700 border-orange-200/80",
    dot: "bg-orange-500",
    pulse: false,
  },
};

export default function StatusBadge({ status }) {
  const conf = STYLES[status] || STYLES.draft;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-all duration-150 ${conf.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${conf.dot} ${conf.pulse ? "status-dot-pulse" : ""}`} />
      {statusLabel(status)}
    </span>
  );
}
