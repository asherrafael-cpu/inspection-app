import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#1B3A6B",
          "blue-light": "#2D5BA3",
          gold: "#C9A84C",
          "gold-light": "#E8C76A",
        },
        urgency: {
          critical: "#DC2626",
          "critical-bg": "#FEF2F2",
          urgent: "#EA580C",
          "urgent-bg": "#FFF7ED",
          routine: "#2563EB",
          "routine-bg": "#EFF6FF",
        },
      },
      fontFamily: {
        heebo: ["Heebo", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};

export default config;
