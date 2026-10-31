/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#10B981",
          dark: "#059669",
          light: "rgba(16, 185, 129, 0.15)",
          hover: "#34D399",
          glow: "rgba(16, 185, 129, 0.35)",
        },
        canvas: "#08090D",
        "canvas-subtle": "#0F121A",
        ink: "#F8FAFC",
        "ink-dim": "#CBD5E1",
        muted: "#94A3B8",
        line: "rgba(255, 255, 255, 0.09)",
        "line-bright": "rgba(255, 255, 255, 0.18)",
        glass: {
          surface: "rgba(16, 21, 32, 0.65)",
          hover: "rgba(22, 29, 45, 0.75)",
          border: "rgba(255, 255, 255, 0.1)",
          highlight: "rgba(255, 255, 255, 0.05)",
        },
      },
      boxShadow: {
        card: "0 8px 32px 0 rgba(0, 0, 0, 0.45), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
        cardHover: "0 16px 48px -4px rgba(0, 0, 0, 0.7), 0 0 24px -2px rgba(16, 185, 129, 0.2), inset 0 1px 0 0 rgba(255, 255, 255, 0.16)",
        glow: "0 0 25px -2px rgba(16, 185, 129, 0.3)",
        glowBlue: "0 0 25px -2px rgba(56, 189, 248, 0.25)",
        glowPurple: "0 0 25px -2px rgba(168, 85, 247, 0.25)",
        glassInner: "inset 0 1px 0 0 rgba(255, 255, 255, 0.12)",
      },
      backdropBlur: {
        xs: "2px",
        glass: "16px",
        "glass-lg": "24px",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "DM Sans", "Segoe UI", "system-ui", "sans-serif"],
      },
      animation: {
        fadeIn: "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        slideUp: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        pop: "pop 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        pulseSlow: "pulseSlow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        glowPulse: "glowPulse 3s ease-in-out infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.25", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(1.06)" },
        },
        glowPulse: {
          "0%, 100%": { filter: "drop-shadow(0 0 10px rgba(16, 185, 129, 0.4))" },
          "50%": { filter: "drop-shadow(0 0 22px rgba(16, 185, 129, 0.75))" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
