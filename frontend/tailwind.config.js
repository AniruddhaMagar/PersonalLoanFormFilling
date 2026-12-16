/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#0D223B",
          navy: "#0D223B",
          navyHover: "#09192D",
          primary: "#C59B47",
          primaryHover: "#B38A3B",
          accent: "#C59B47",
          accentHover: "#B38A3B",
          surface: "#F4F7FA",
          goldTint: "#FAF3E3",
        },
        slate: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0D223B",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(13 34 59 / 0.06), 0 1px 2px -1px rgb(13 34 59 / 0.04)",
        "card-lg": "0 14px 36px -8px rgb(13 34 59 / 0.10), 0 4px 12px -4px rgb(13 34 59 / 0.05)",
      },
    },
  },
  plugins: [],
};
