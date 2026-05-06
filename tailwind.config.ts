import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark surfaces (GitHub-like)
        bg: "#07080B",
        surface: "#0B0D12",
        elev: "#10131A",
        elev2: "#151923",
        border: "#1C2130",
        borderStrong: "#2A3040",
        // Text
        fg: "#E9ECF2",
        fg2: "#C2C7D2",
        fg3: "#9096A6",
        fg4: "#70768A",
        // Accents
        violet: "#7C5CFF",
        violetDk: "#5A3FE0",
        violetSoft: "#2A1F5C",
        cyan: "#5BB8FF",
        teal: "#00D4AA",
        tealDk: "#00A488",
        lime: "#C6FF3D",
        rose: "#FF6B8A",
        amber: "#FFB443",
        // Aliases for components
        ink: "#E7EAF0",
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        byu: "14px",
        byuS: "10px",
        byuXS: "6px",
      },
      letterSpacing: {
        tightest2: "-0.045em",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,92,255,.3), 0 8px 32px -8px rgba(124,92,255,.45)",
        "glow-teal": "0 0 0 1px rgba(0,212,170,.3), 0 8px 32px -8px rgba(0,212,170,.45)",
        inner1: "inset 0 1px 0 rgba(255,255,255,.04)",
        softDark: "0 1px 0 rgba(255,255,255,.04), 0 8px 24px rgba(0,0,0,.3)",
      },
      backgroundImage: {
        "grid-dark":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "dots-dark":
          "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
        "brand-gradient":
          "linear-gradient(135deg, #7C5CFF 0%, #5B8CFF 50%, #00D4AA 100%)",
        "brand-gradient-strong":
          "linear-gradient(135deg, #9F82FF 0%, #5BB8FF 50%, #00F0C2 100%)",
      },
      animation: {
        "pulse-dot": "pulseDot 1.6s ease-in-out infinite",
        shimmer: "shimmer 2.6s linear infinite",
        ticker: "ticker 35s linear infinite",
        blink: "blink 1.1s steps(1) infinite",
        "gradient-move": "gradientMove 8s ease-in-out infinite",
        rise: "rise 600ms cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        pulseDot: {
          "0%,100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(1.35)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        blink: {
          "0%,50%": { opacity: "1" },
          "51%,100%": { opacity: "0" },
        },
        gradientMove: {
          "0%,100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
