import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Arial", "sans-serif"]
      },
      colors: {
        trust: {
          50: "#eefdf7",
          100: "#d6f7ea",
          500: "#12a66d",
          600: "#0f8a5f",
          700: "#0b6e4e"
        },
        ink: "#13231f",
        mist: "#f5f8f7",
        line: "#dfe8e4",
        warn: "#d43f3a",
        blue: "#2176d2"
      },
      boxShadow: {
        soft: "0 16px 45px rgba(19, 35, 31, 0.10)"
      }
    }
  },
  plugins: []
} satisfies Config;
