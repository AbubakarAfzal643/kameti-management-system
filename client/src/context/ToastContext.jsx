import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

const ToastContext = createContext(null);
const CELEBRATION_PARTICLES = [
  { kind: "snow", x: "-54px", y: "-35px", rotate: "-35deg", delay: "0ms" },
  { kind: "ribbon", x: "-38px", y: "36px", rotate: "120deg", delay: "70ms" },
  { kind: "snow", x: "-18px", y: "-48px", rotate: "45deg", delay: "130ms" },
  { kind: "ribbon", x: "18px", y: "-42px", rotate: "-95deg", delay: "40ms" },
  { kind: "snow", x: "43px", y: "-30px", rotate: "80deg", delay: "190ms" },
  { kind: "ribbon", x: "54px", y: "31px", rotate: "155deg", delay: "110ms" },
  { kind: "snow", x: "5px", y: "48px", rotate: "-70deg", delay: "220ms" },
  { kind: "ribbon", x: "-8px", y: "-52px", rotate: "65deg", delay: "160ms" },
];

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const recentToasts = useRef(new Map());

  const push = useCallback((message, type = "success") => {
    const key = `${type}:${message}`;
    const now = Date.now();
    if (now - (recentToasts.current.get(key) || 0) < 300) return;
    recentToasts.current.set(key, now);
    setTimeout(() => {
      if (recentToasts.current.get(key) === now) recentToasts.current.delete(key);
    }, 300);

    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex w-[min(92vw,420px)] flex-col items-center gap-2.5">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-wrap relative w-full">
            {toast.type === "success" && (
              <div className="toast-celebration" aria-hidden="true">
                {CELEBRATION_PARTICLES.map((particle, index) => (
                  <span
                    key={index}
                    className={`toast-celebration__particle toast-celebration__particle--${particle.kind}`}
                    style={{
                      "--burst-x": particle.x,
                      "--burst-y": particle.y,
                      "--burst-rotate": particle.rotate,
                      "--burst-delay": particle.delay,
                    }}
                  >
                    {particle.kind === "snow" ? "❄" : ""}
                  </span>
                ))}
              </div>
            )}
            <div
              className={`pointer-events-auto relative z-10 flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-3 text-sm font-semibold shadow-2xl backdrop-blur-2xl transition-all duration-300 animate-slideUp w-full text-center ${
                toast.type === "error"
                  ? "border-rose-500/40 bg-[#160910]/90 text-rose-200 shadow-[0_12px_32px_rgba(244,63,94,0.25)]"
                  : toast.type === "info"
                  ? "border-sky-500/40 bg-[#08121C]/90 text-sky-200 shadow-[0_12px_32px_rgba(56,189,248,0.25)]"
                  : "border-emerald-500/40 bg-[#071610]/90 text-emerald-200 shadow-[0_12px_32px_rgba(16,185,129,0.25)]"
              }`}
            >
              <div className="flex items-center justify-center shrink-0">
                {toast.type === "error" ? (
                  <AlertCircle size={18} className="text-white stroke-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
                ) : toast.type === "info" ? (
                  <Info size={18} className="text-white stroke-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
                ) : (
                  <CheckCircle2 size={18} className="text-white stroke-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
                )}
              </div>
              <span className="leading-snug text-white font-medium">{toast.message}</span>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
