import { useEffect, useState } from "react";
import { Coins, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";

export default function SplashLanding({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Initializing Kameti ledger...");
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setProgress(35);
      setStatusText("Verifying member schedules & records...");
    }, 600);

    const timer2 = setTimeout(() => {
      setProgress(75);
      setStatusText("Syncing contributions & payout turns...");
    }, 1400);

    const timer3 = setTimeout(() => {
      setProgress(100);
      setStatusText("Welcome to your Kameti Circle");
    }, 2200);

    const timer4 = setTimeout(() => {
      handleEnter();
    }, 3200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, []);

  function handleEnter() {
    setIsExiting(true);
    setTimeout(() => {
      onFinish();
    }, 600); // 600ms smooth dissolve fade-out
  }

  return (
    <div
      className={`fixed inset-0 z-[999] flex flex-col items-center justify-center p-6 text-center select-none transition-all duration-700 ${
        isExiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
      style={{
        background: "radial-gradient(ellipse at 50% 20%, #0d281e 0%, #061912 55%, #030d09 100%)",
        color: "#E8F5EE",
      }}
    >
      {/* Ambient background light orbs */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none blur-3xl opacity-30 animate-pulseSlow"
        style={{ background: "radial-gradient(circle, #10B981, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, #087F5B, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-md w-full flex flex-col items-center">
        {/* Glowing Logo Icon */}
        <div className="relative mb-6">
          <div className="absolute -inset-2.5 rounded-3xl bg-emerald-500/30 blur-lg animate-pulse" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 via-[#087F5B] to-[#043d2c] text-white shadow-2xl border border-emerald-300/30">
            <Coins size={40} strokeWidth={2} className="drop-shadow-md" />
          </div>
        </div>

        {/* Brand Name & Tagline */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3.5 py-1 text-xs font-semibold text-emerald-300 mb-4 backdrop-blur-md">
          <Sparkles size={13} className="text-emerald-400" />
          <span>Digital Committee Ledger</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
          Kameti Manager
        </h1>
        <p className="text-sm text-emerald-100/70 max-w-xs mb-8">
          Simple, transparent, and modern management for your 10–15 member savings circle.
        </p>

        {/* Feature Highlights */}
        <div className="grid grid-cols-3 gap-2.5 w-full mb-8">
          <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-xs font-semibold text-emerald-400">100% Private</span>
            <span className="text-[10px] text-gray-400 mt-0.5">Zero Data Leaks</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-xs font-semibold text-emerald-400">Fair Draws</span>
            <span className="text-[10px] text-gray-400 mt-0.5">Automated Turns</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-xs font-semibold text-emerald-400">Live Status</span>
            <span className="text-[10px] text-gray-400 mt-0.5">Real-time Pool</span>
          </div>
        </div>

        {/* Progress Bar & Status */}
        <div className="w-full mb-6">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#10B981] transition-all duration-700 ease-out shadow-[0_0_12px_rgba(16,185,129,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs font-medium text-emerald-300/80 transition-all duration-300">
            {statusText}
          </p>
        </div>

        {/* Enter Button */}
        <button
          onClick={handleEnter}
          className="group flex items-center justify-center gap-2.5 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-[#087F5B] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/50 hover:from-emerald-400 hover:to-emerald-600 active:scale-98 transition-all duration-200"
        >
          <span>Enter Dashboard</span>
          <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
        </button>

        <div className="mt-6 flex items-center gap-1.5 text-[11px] text-gray-400">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span>Trusted Single Kameti Environment</span>
        </div>
      </div>
    </div>
  );
}
