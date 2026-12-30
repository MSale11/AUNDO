import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          950: "#143329",
          900: "#1d4938",
          800: "#286248",
          700: "#387a58",
          100: "#e4efe5",
          50: "#f0f5ed",
        },
        cream: "#f7f6f0",
        ink: "#20302a",
        muted: "#56635c",
        line: "#dfe5dc",
        honey: {
          DEFAULT: "#e8a54b",
          soft: "#fff3df",
        },
      },
      boxShadow: {
        soft: "0 16px 45px rgba(20, 51, 41, 0.08)",
        card: "0 8px 25px rgba(20, 51, 41, 0.045)",
      },
    },
  },
  plugins: [],
} satisfies Config;
