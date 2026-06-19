/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18212f",
        campus: "#156c87",
        mint: "#24b38b",
        sun: "#f6b84b",
        rose: "#ef6f6c"
      },
      boxShadow: {
        soft: "0 18px 48px rgba(24, 33, 47, 0.08)"
      }
    }
  },
  plugins: []
};
