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
      {/* ── Top Navigation Bar ── */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-[#087F5B] text-white shadow-md shadow-emerald-600/20">
              <Coins size={22} strokeWidth={2} />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-ink">Kameti</span>
              <span className="hidden sm:inline-block ml-1.5 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#087F5B] border border-emerald-200/60">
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
                className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-[#087F5B] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:from-emerald-500 hover:to-emerald-700 transition-all duration-150"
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

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-line bg-white">
        {/* Subtle ambient light circles */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full pointer-events-none blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, #10B981 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3.5 py-1 text-xs font-semibold text-[#087F5B] mb-6 shadow-2xs">
            <Sparkles size={13} className="text-emerald-600" />
            <span>Modern Community Savings Circle</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-ink leading-[1.15]">
            Transparent & Simple <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-600 via-[#087F5B] to-teal-700 bg-clip-text text-transparent">
              Kameti Management
            </span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-muted max-w-2xl mx-auto leading-relaxed">
            Eliminate ledger disputes, track monthly contributions, and monitor payout turns with
            fairness and complete transparency for your 10–15 member circle.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-[#087F5B] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-800/20 hover:from-emerald-500 hover:to-emerald-700 transition-all duration-150 active:scale-[0.98]"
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

          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-[#087F5B]" />
              <span>Two-Role Security</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock size={15} className="text-[#087F5B]" />
              <span>Private Access Codes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-[#087F5B]" />
              <span>Real-Time Balance</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Circle Status Metrics Section (Fetched from MongoDB) ── */}
      <section id="circle-metrics" className="py-12 sm:py-16 bg-canvas border-b border-line">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B]">
                Public Overview
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-ink mt-1">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#087F5B]">
                  <Users size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-24 bg-gray-200 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-ink">
                  {data?.activeMemberCount || 0}
                  <span className="text-sm font-normal text-muted ml-1">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Wallet size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-28 bg-gray-200 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-ink">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <Coins size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-28 bg-gray-200 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-ink">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                  <Calendar size={16} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-24 bg-gray-200 animate-pulse rounded my-1" />
              ) : (
                <div className="text-2xl font-bold text-ink">
                  {data?.nextPayoutDate ? formatDate(data.nextPayoutDate) : "Round Scheduled"}
                </div>
              )}
              <p className="text-[11px] text-muted mt-2">
                Turn method:{" "}
                <span className="capitalize font-medium text-ink">
                  {data?.payoutOrderMethod || "Manual"}
                </span>
              </p>
            </div>
          </div>

          {/* Progress bar banner */}
          {!loading && data && data.status === "active" && (
            <div className="card-smooth p-5 mt-4">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-ink">Circle Overall Progress</span>
                <span className="text-[#087F5B]">{data.cycleProgressPercent || 0}% Completed</span>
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
      <section className="py-16 bg-white border-b border-line">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="text-2xl font-bold tracking-tight text-ink">
              Built for Complete Transparency
            </h3>
            <p className="text-sm text-muted mt-2">
              Everything you need for peace of mind in mutual savings circles.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#087F5B] mb-4">
                <ShieldCheck size={20} />
              </div>
              <h4 className="text-base font-bold text-ink mb-1">Simple Access Codes</h4>
              <p className="text-xs text-muted leading-relaxed">
                No complex usernames or passwords. Enter your assigned circle code to access either
                the management dashboard or read-only member records.
              </p>
            </div>

            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-4">
                <Layers size={20} />
              </div>
              <h4 className="text-base font-bold text-ink mb-1">Live Contribution Ledger</h4>
              <p className="text-xs text-muted leading-relaxed">
                Every payment installment is marked with date, payment reference, and verified status
                so everyone knows exactly where the funds stand.
              </p>
            </div>

            <div className="card-smooth p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-4">
                <Sparkles size={20} />
              </div>
              <h4 className="text-base font-bold text-ink mb-1">Fair & Automated Draws</h4>
              <p className="text-xs text-muted leading-relaxed">
                Pre-agreed or cryptographically fair randomized payout turns ensure every member
                receives their lump-sum collection fairly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA Banner ── */}
      <section className="py-16 bg-canvas">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-[#064e3b] to-[#043327] p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
            <div
              className="absolute -top-24 right-0 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-20"
              style={{ background: "radial-gradient(circle, #10B981, transparent 70%)" }}
            />
            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to Access Your Kameti Ledger?
              </h3>
              <p className="text-sm text-emerald-100/80 max-w-md mx-auto mt-3">
                Use your assigned access code to verify contributions, inspect turns, and review
                payment receipts.
              </p>
              <div className="mt-7 flex justify-center">
                <Link
                  to="/login"
                  className="group flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-emerald-950 shadow-lg hover:bg-emerald-50 active:scale-[0.98] transition-all duration-150"
                >
                  <span>Enter System</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-150 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="mt-auto border-t border-line bg-white py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-[#087F5B]" />
            <span className="font-semibold text-ink">Kameti Circle Ledger</span>
            <span>• Single-Circle Transparent Management</span>
          </div>
          <p>© {new Date().getFullYear()} Kameti System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
