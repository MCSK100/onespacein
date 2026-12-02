/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "#5B5CE2",
        violet: "#8865E8",
        blue: "#4388F5",
        teal: "#21B8A6",
        coral: "#F47C72",
        amber: "#F2B84B"
      },
      boxShadow: {
        soft: "0 8px 24px rgba(32, 36, 58, 0.07)"
      }
    }
  },
  plugins: []
};
