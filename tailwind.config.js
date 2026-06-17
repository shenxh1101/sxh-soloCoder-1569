/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        caramel: {
          50: "#FBF6EF",
          100: "#F5E9D6",
          200: "#EAD4AE",
          300: "#DEBC82",
          400: "#D3A458",
          500: "#C48B3D",
          600: "#A16E2F",
          700: "#8B5E3C",
          800: "#5E4028",
          900: "#3A2718",
        },
        cream: {
          50: "#FFFBF5",
          100: "#FFF8F0",
          200: "#FFF0DD",
          300: "#FFE5C4",
        },
        wheat: {
          400: "#F0CC88",
          500: "#E8B86D",
          600: "#D49A4A",
        },
        matcha: {
          400: "#9CCC65",
          500: "#7CB342",
          600: "#558B2F",
        },
        tomato: {
          400: "#EF9A9A",
          500: "#E57373",
          600: "#D32F2F",
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -4px rgba(139, 94, 60, 0.15)",
        card: "0 2px 12px -2px rgba(139, 94, 60, 0.1)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "bounce-soft": "bounceSoft 0.6s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bounceSoft: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
      },
    },
  },
  plugins: [],
};
