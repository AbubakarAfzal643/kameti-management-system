/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6CA6A4",
          dark: "#4D8584",
          light: "rgba(108, 166, 164, 0.15)",
          hover: "#A7C7C1",
          glow: "rgba(108, 166, 164, 0.2)",
        },
        canvas: "#071C20",
        "canvas-subtle": "#0B252B",
        ink: "#F3F6F5",
        "ink-dim": "#D2DEDC",
        muted: "#A8B6B5",
        line: "rgba(255, 255, 255, 0.1)",
        "line-bright": "rgba(255, 255, 255, 0.18)",
        glass: {
          surface: "rgba(16, 45, 50, 0.72)",
          hover: "rgba(22, 58, 63, 0.82)",
          border: "rgba(255, 255, 255, 0.1)",
          highlight: "rgba(255, 255, 255, 0.05)",
        },
      },
      boxShadow: {
        card: "0 12px 32px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        cardHover: "0 18px 40px rgba(0, 0, 0, 0.3), 0 0 24px -2px rgba(108, 166, 164, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        glow: "0 0 25px -2px rgba(108, 166, 164, 0.18)",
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
      sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
      display: ["Manrope", "Inter", "Segoe UI", "system-ui", "sans-serif"],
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
