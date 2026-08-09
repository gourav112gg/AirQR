/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: "#0A0A0B",
          900: "#111113",
          800: "#18181B",
          700: "#232326",
          600: "#2E2E32",
          500: "#71717A",
          400: "#A1A1AA",
          300: "#D4D4D8",
        },
        accent: {
          DEFAULT: "#22D3EE",
          dim: "#0E7490",
          glow: "rgba(34, 211, 238, 0.35)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px 0 rgba(34, 211, 238, 0.25)",
      },
    },
  },
  plugins: [],
};
