import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Coins, KeyRound, ArrowRight, ShieldCheck, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";

export default function Login() {
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { login, isAuthenticated, role } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated, redirect to appropriate dashboard
  useEffect(() => {
    if (isAuthenticated && role) {
      const destination = role === "admin" ? "/admin/dashboard" : "/member/dashboard";
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanCode = code.trim();
    if (!cleanCode) {
      setErrorMessage("Please enter your assigned access code.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await login(cleanCode);
      push(`Welcome! Signed in as ${res.role === "admin" ? "Admin" : "Circle Member"}`, "success");

      // Check if there was a redirected location intended
      const destination =
        location.state?.from?.pathname ||
        (res.role === "admin" ? "/admin/dashboard" : "/member/dashboard");

      navigate(destination, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || "Invalid access code. Please verify and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden">
      {/* Ambient background glows */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none blur-3xl opacity-30 animate-pulseSlow"
        style={{ background: "radial-gradient(circle, #10B981, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, #06B6D4, transparent 70%)" }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-4">
            <div className="absolute -inset-2.5 rounded-3xl bg-emerald-500/35 blur-xl animate-pulse" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 text-white shadow-2xl border border-emerald-300/40 backdrop-blur-md">
              <Coins size={32} strokeWidth={2.2} className="drop-shadow" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Kameti Circle
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xs">
            Enter your assigned access code to access your savings ledger.
          </p>
        </div>

        {/* Login Card (Obsidian Glass) */}
        <div className="skeuo-login-panel rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 sm:p-8 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.15)]">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <KeyRound size={18} className="text-emerald-400" />
              <span>Access Verification</span>
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              One simple code determines your member or administrative dashboard.
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200 backdrop-blur-md shadow-md animate-fadeIn">
              <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="access-code"
                className="block text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-2"
              >
                Access Code
              </label>
              <div className="relative">
                <input
                  id="access-code"
                  type={showCode ? "text" : "password"}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  autoFocus
                  autoComplete="off"
                  spellCheck="false"
                  placeholder="Enter code (e.g. admin or member code)"
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 pr-11 text-sm text-white placeholder-slate-500 transition-all duration-200 focus:border-emerald-400 focus:bg-black/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                />
                <button
                  type="button"
                  onClick={() => setShowCode(!showCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-300 transition-colors p-1"
                  aria-label={showCode ? "Hide code" : "Show code"}
                >
                  {showCode ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-700 py-3 text-sm font-semibold text-white shadow-xl shadow-emerald-950/70 border border-emerald-400/30 hover:from-emerald-400 hover:to-emerald-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 mt-2"
            >
              {submitting ? (
                <>
                  <MorphingSpinner size="sm" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Enter Dashboard</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Quick Guidance / Hint */}
          <div className="mt-6 border-t border-white/10 pt-4 flex flex-col gap-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <span>Admin code grants full edit & management rights.</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-sky-400 shrink-0" />
              <span>Member code provides secure read-only schedule viewing.</span>
            </div>
          </div>
        </div>

        {/* Back to Public Landing Page Link */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
          >
            ← Back to Public Circle Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
