import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Coins,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Calendar,
  CheckCircle2,
  Lock,
  Layers,
  ChevronRight,
} from "lucide-react";
import { fetchPublicSummary } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";

// Simple in-memory cache to prevent repeated fetching on navigation
let cachedSummary = null;

export default function Landing() {
  const { isAuthenticated, role } = useAuth();
  const [data, setData] = useState(cachedSummary);
  const [loading, setLoading] = useState(!cachedSummary);

  useEffect(() => {
    let isMounted = true;
    fetchPublicSummary()
      .then((res) => {
        if (isMounted && res.success) {
          cachedSummary = res.summary;
          setData(res.summary);
        }
      })
      .catch((err) => {
        console.warn("Public summary load note:", err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const dashboardPath = role === "admin" ? "/admin/dashboard" : "/member/dashboard";

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* ── Top Navigation Bar (Frosted Glass) ── */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080B12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/40">
              <Coins size={22} strokeWidth={2.2} />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">Kameti</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Ledger
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="btn-primary-clean text-xs sm:text-sm py-2 px-4 shadow-sm"
              >
                <span>Go to Dashboard</span>
                <ChevronRight size={16} />
              </Link>
            ) : (
              <Link
                to="/login"
                className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-emerald-950/60 border border-emerald-400/30 hover:from-emerald-400 hover:to-teal-500 transition-all duration-150 active:scale-98"
              >
                <span>Login / Enter System</span>
                <ArrowRight
                  size={14}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero Section with Futuristic Bioluminescent Aura ── */}
      <section className="relative overflow-hidden pt-14 pb-18 lg:pt-24 lg:pb-28 border-b border-white/10">
        {/* Subtle ambient light circles */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full pointer-events-none blur-3xl opacity-25 animate-pulseSlow"
          style={{ background: "radial-gradient(circle, #10B981 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-1/3 -left-32 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-15"
          style={{ background: "radial-gradient(circle, #06B6D4 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-4 py-1 text-xs font-semibold text-emerald-300 mb-6 backdrop-blur-xl shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <Sparkles size={13} className="text-emerald-400" />
            <span>Modern Community Savings Circle</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Transparent & Simple <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(16,185,129,0.35)]">
              Kameti Management
            </span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Eliminate ledger disputes, track monthly contributions, and monitor payout turns with
            fairness and complete transparency for your 10–15 member circle.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/login"
              className="w-full sm:w-auto btn-primary-clean px-7 py-3 text-sm font-semibold shadow-lg shadow-emerald-900/40"
            >
              <span>Login / Enter System</span>
              <ArrowRight size={16} />
            </Link>
            <a
              href="#circle-metrics"
              className="w-full sm:w-auto btn-secondary-clean text-sm py-3 px-6"
            >
              View Live Circle Status
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span>Two-Role Security</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock size={15} className="text-emerald-400" />
              <span>Private Access Codes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>Real-Time Balance</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Circle Status Metrics Section (Fetched from MongoDB) ── */}
      <section id="circle-metrics" className="py-12 sm:py-16 border-b border-white/10 relative">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 status-dot-pulse" />
                Public Overview
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
                {loading ? "Loading Circle Status..." : data?.kametiName || "Active Savings Circle"}
              </h2>
              <p className="text-xs text-muted mt-1">
                Synchronized live with the circle ledger backend.
              </p>
            </div>
            {!loading && data && (
              <div>
                <StatusBadge status={data.status} />
              </div>
            )}
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Participants */}
            <div className="card-smooth p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Participants
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  <Users size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-24 bg-white/10 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-white tracking-tight">
                  {data?.activeMemberCount || 0}
                  <span className="text-sm font-normal text-muted ml-1.5">
                    / {data?.memberLimit || 12} Members
                  </span>
                </div>
              )}
              <p className="text-[11px] text-muted mt-2">
                {data?.status === "active"
                  ? "Circle is fully active & underway"
                  : "Members registered in draft"}
              </p>
            </div>

            {/* Card 2: Monthly Contribution */}
            <div className="card-smooth p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Contribution / Turn
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/25">
                  <Wallet size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-28 bg-white/10 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-white tracking-tight">
                  {data?.monthlyContributionLabel || "Rs. 0"}
                </div>
              )}
              <p className="text-[11px] text-muted mt-2">
                Due by day {data?.contributionDueDay || 5} of each month
              </p>
            </div>

            {/* Card 3: Total Monthly Pool */}
            <div className="card-smooth p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Monthly Pool Size
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 border border-teal-500/25">
                  <Coins size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-28 bg-white/10 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-white tracking-tight">
                  {data?.totalPoolLabel || "Rs. 0"}
                </div>
              )}
              <p className="text-[11px] text-muted mt-2">
                Distributed in full to one member every turn
              </p>
            </div>

            {/* Card 4: Next Payout Round */}
            <div className="card-smooth p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Upcoming Round
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/25">
                  <Calendar size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-24 bg-white/10 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-white tracking-tight">
                  {data?.nextPayoutDate ? formatDate(data.nextPayoutDate) : "Round Scheduled"}
                </div>
              )}
              <p className="text-[11px] text-muted mt-2">
                Turn method:{" "}
                <span className="capitalize font-medium text-slate-200">
                  {data?.payoutOrderMethod || "Manual"}
                </span>
              </p>
            </div>
          </div>

          {/* Progress bar banner */}
          {!loading && data && data.status === "active" && (
            <div className="card-smooth p-5 mt-4">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-200">Circle Overall Progress</span>
                <span className="text-emerald-400 font-bold">{data.cycleProgressPercent || 0}% Completed</span>
              </div>
              <div className="progress-track-clean">
                <div
                  className="progress-fill-clean"
                  style={{ width: `${Math.min(100, Math.max(0, data.cycleProgressPercent || 0))}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Key System Features ── */}
      <section className="py-16 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              Built for Complete Transparency
            </h3>
            <p className="text-sm text-muted mt-2">
              Everything you need for peace of mind in mutual savings circles.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-4">
                <ShieldCheck size={20} />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">Simple Access Codes</h4>
              <p className="text-xs text-muted leading-relaxed">
                No complex usernames or passwords. Enter your assigned circle code to access either
                the management dashboard or read-only member records.
              </p>
            </div>

            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 border border-teal-500/30 mb-4">
                <Layers size={20} />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">Live Contribution Ledger</h4>
              <p className="text-xs text-muted leading-relaxed">
                Every payment installment is marked with date, payment reference, and verified status
                so everyone knows exactly where the funds stand.
              </p>
            </div>

            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 mb-4">
                <Sparkles size={20} />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">Fair & Automated Draws</h4>
              <p className="text-xs text-muted leading-relaxed">
                Pre-agreed or cryptographically fair randomized payout turns ensure every member
                receives their lump-sum collection fairly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA Banner ── */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#082218]/90 via-[#051811]/90 to-[#0A101A]/90 p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <div
              className="absolute -top-24 right-0 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-25"
              style={{ background: "radial-gradient(circle, #10B981, transparent 70%)" }}
            />
            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Ready to Access Your Kameti Ledger?
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto mt-3">
                Use your assigned access code to verify contributions, inspect turns, and review
                payment receipts.
              </p>
              <div className="mt-7 flex justify-center">
                <Link
                  to="/login"
                  className="btn-primary-clean px-8 py-3.5 text-sm font-bold shadow-xl shadow-emerald-950/80"
                >
                  <span>Enter System</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="mt-auto border-t border-white/10 bg-[#080B12]/80 backdrop-blur-xl py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-emerald-400" />
            <span className="font-semibold text-white">Kameti Circle Ledger</span>
            <span>• Single-Circle Transparent Management</span>
          </div>
          <p>© {new Date().getFullYear()} Kameti System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
