import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, type = "success") => {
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
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-3 text-sm font-semibold shadow-xl backdrop-blur-md transition-all duration-300 animate-slideUp w-full text-center ${
              toast.type === "error"
                ? "border-rose-200/90 bg-white/95 text-rose-800 shadow-rose-950/10"
                : "border-emerald-200/90 bg-white/95 text-emerald-900 shadow-emerald-950/10"
            }`}
          >
            <div className="flex items-center justify-center shrink-0">
              {toast.type === "error" ? (
                <AlertCircle size={18} className="text-rose-500" />
              ) : (
                <CheckCircle2 size={18} className="text-emerald-600" />
              )}
            </div>
            <span className="leading-snug">{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
