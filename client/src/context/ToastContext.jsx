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

  const push = useCallback((message, type = "success", options = {}) => {
    const key = `${type}:${message}`;
    const now = Date.now();
    if (now - (recentToasts.current.get(key) || 0) < 300) return;
    recentToasts.current.set(key, now);
    setTimeout(() => {
      if (recentToasts.current.get(key) === now) recentToasts.current.delete(key);
    }, 300);

    const id = crypto.randomUUID();
    const duration = options.duration ?? 3800;
    const exitDuration = options.exitDuration ?? 0;
    setToasts((prev) => [
      ...prev,
      { id, message, type, position: options.position ?? "top", exiting: false },
    ]);
    setTimeout(() => {
      if (exitDuration > 0) {
        setToasts((prev) =>
          prev.map((toast) => (toast.id === id ? { ...toast, exiting: true } : toast))
        );
      }
    }, duration);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration + exitDuration);
  }, []);
  const centeredToasts = toasts.filter((toast) => toast.position === "center");

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-[100]">
        {centeredToasts.length > 0 && (
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 ${
              centeredToasts.every((toast) => toast.exiting)
                ? "animate-toastBackdropOut"
                : "animate-toastBackdropIn"
            }`}
          />
        )}
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-wrap absolute z-10 w-[min(92vw,420px)] ${
              toast.position === "center"
                ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                : "left-1/2 top-6 -translate-x-1/2"
            }`}
          >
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
              className={`pointer-events-auto relative z-10 flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-3 text-sm font-semibold shadow-2xl backdrop-blur-2xl w-full text-center ${
                toast.exiting
                  ? "animate-toastPopOut"
                  : toast.position === "center"
                    ? "animate-toastPopIn"
                    : "animate-slideUp"
              } ${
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
