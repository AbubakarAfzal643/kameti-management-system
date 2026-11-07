import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { fetchPublicSummary } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Snowfall from "../components/Snowfall.jsx";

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
  const accessPath = isAuthenticated ? dashboardPath : "/login";
  const accessLabel = isAuthenticated ? "Go to Dashboard" : "Login / Enter System";

  return (
    <div className="landing-page min-h-screen bg-canvas text-ink selection:bg-teal-500 selection:text-white">
      <header className="landing-header fixed left-1/2 top-3 z-10 -translate-x-1/2 border border-white/15">
        <div className="landing-header-inner flex h-full items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6">
          <Link to="/" className="flex items-center gap-3" aria-label="Kameti home">
            <img
              src="/kameti-manager-logo.png"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 object-contain drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]"
            />
            <span>
              <span className="block text-base font-semibold tracking-tight text-white">Kameti</span>
              <span className="hidden text-[10px] font-medium tracking-wide text-slate-400 sm:block">
                CIRCLE LEDGER
              </span>
            </span>
          </Link>
          <Link to={accessPath} className="btn-primary-clean landing-access-link px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm">
            <span>{accessLabel}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main id="home" className="landing-hero relative overflow-hidden">
        <Snowfall className="snowfall--landing" />
        <div className="landing-hero-content relative mx-auto flex w-full max-w-6xl items-center justify-between gap-10 px-5 py-8 sm:px-8 lg:px-6">
          <section className="landing-hero-copy min-w-0 max-w-[52rem] flex-1">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#102D32]/70 px-3.5 py-1.5 text-[11px] font-medium text-[#A7C7C1] backdrop-blur-lg sm:mb-6 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6CA6A4]" />
              Community savings, managed transparently
            </div>

            <h1 className="font-display text-[clamp(2.2rem,4.1vw,3.25rem)] font-light leading-[1.04] tracking-[-0.05em] text-white">
              Building long-term value
              {" "}
              <br className="hidden sm:block" />
              <span className="text-[#A7C7C1]">with a transparent Kameti</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-base">
              Track monthly contributions, follow payout turns, and keep every member informed
              with one clear, reliable circle ledger.
            </p>

            <Link to={accessPath} className="btn-primary-clean mt-6 px-5 py-3 text-sm font-semibold sm:mt-8 sm:px-6">
              <span>{accessLabel}</span>
              <ArrowRight size={16} />
            </Link>

            <div className="landing-trust-row mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11px] text-slate-300 sm:mt-9 sm:gap-x-6 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={15} />
                Two-role security
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock size={14} />
                Private access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                Live circle status
              </span>
            </div>
          </section>

          <aside className="landing-hero-stat w-full max-w-xs shrink-0 rounded-2xl border border-white/15 p-5 text-white sm:p-6" aria-label="Live circle summary">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A7C7C1] sm:text-[11px]">
              Public circle overview
            </p>
            <p className="mt-3 font-display text-3xl font-light tracking-tight sm:text-4xl">
              {loading ? "—" : data?.totalPoolLabel || "Rs. 0"}
            </p>
            <p className="mt-1 text-xs text-slate-300">Monthly pool value</p>
            <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-4 sm:mt-5">
              <div>
                <p className="font-display text-2xl font-light">
                  {loading ? "—" : data?.activeMemberCount || 0}
                </p>
                <p className="mt-1 text-xs text-slate-300">Circle members</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium capitalize text-[#A7C7C1]">
                {loading ? "Loading" : data?.status || "Unavailable"}
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
