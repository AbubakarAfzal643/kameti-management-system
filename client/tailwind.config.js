/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#087F5B",
          dark: "#065F46",
          light: "#E6F4EA",
          hover: "#099268",
        },
        canvas: "#F8FAF9",
        ink: "#18212F",
        muted: "#667085",
        line: "#E5EAE7",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(16, 24, 40, 0.05), 0 1px 2px -1px rgba(16, 24, 40, 0.05)",
        cardHover: "0 12px 28px -4px rgba(16, 24, 40, 0.08), 0 4px 10px -2px rgba(16, 24, 40, 0.03)",
        glow: "0 0 20px -3px rgba(8, 127, 91, 0.25)",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "DM Sans", "Segoe UI", "system-ui", "sans-serif"],
      },
      animation: {
        fadeIn: "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        slideUp: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        pop: "pop 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        pulseSlow: "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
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
      },
    },
  },
  plugins: [],
};

