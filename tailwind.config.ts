import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#050507",
        surface: "#0A0B12",
        elevated: "#0E1020",
        border: "#1C2040",
        "border-strong": "#2A3060",
        fg: "#F0F2FF",
        "fg-2": "#A8B0D0",
        "fg-3": "#6070A0",
        "fg-4": "#3A4060",
        violet: "#7C5CFF",
        "violet-dk": "#5B3FDB",
        "violet-lt": "#9B82FF",
        "violet-soft": "#130F2A",
        teal: "#00D4AA",
        "teal-dk": "#00A882",
        amber: "#FFB940",
        cyan: "#00C8FF",
        rose: "#FF4D6A",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-syne)", "var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        byu: "12px",
        byuS: "8px",
        byuL: "20px",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulse_dot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.8)" },
        },
      },
      animation: {
        ticker: "ticker 30s linear infinite",
        "fade-up": "fadeUp 0.6s ease forwards",
        shimmer: "shimmer 2.5s linear infinite",
        pulse_dot: "pulse_dot 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
