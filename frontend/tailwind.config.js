/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17243a",
        muted: "#6d7b91",
        canvas: "#f5f7fb",
        brand: "#3265d7"
      }
    }
  },
  plugins: []
};

