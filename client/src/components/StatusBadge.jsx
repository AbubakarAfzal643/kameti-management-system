import { statusLabel } from "../utils/format.js";

const STYLES = {
  paid: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)] backdrop-blur-md",
    dot: "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]",
    pulse: false,
  },
  completed: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)] backdrop-blur-md",
    dot: "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]",
    pulse: false,
  },
  active: {
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_16px_rgba(16,185,129,0.25)] backdrop-blur-md",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]",
    pulse: true,
  },
  pending: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)] backdrop-blur-md",
    dot: "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]",
    pulse: false,
  },
  scheduled: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30 shadow-[0_0_12px_rgba(56,189,248,0.15)] backdrop-blur-md",
    dot: "bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]",
    pulse: false,
  },
  draft: {
    badge: "bg-slate-700/30 text-slate-300 border-slate-600/35 backdrop-blur-md",
    dot: "bg-slate-400",
    pulse: false,
  },
  overdue: {
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/35 shadow-[0_0_14px_rgba(244,63,94,0.2)] backdrop-blur-md",
    dot: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,1)]",
    pulse: true,
  },
  partially_paid: {
    badge: "bg-orange-500/15 text-orange-300 border-orange-500/30 shadow-[0_0_12px_rgba(249,115,22,0.15)] backdrop-blur-md",
    dot: "bg-orange-400 shadow-[0_0_6px_rgba(249,115,22,0.8)]",
    pulse: false,
  },
};

export default function StatusBadge({ status }) {
  const conf = STYLES[status] || STYLES.draft;

  return (
    <span
      data-status={status}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-all duration-150 ${conf.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${conf.dot} ${conf.pulse ? "status-dot-pulse" : ""}`} />
      {statusLabel(status)}
    </span>
  );
}
