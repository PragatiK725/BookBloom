import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FDFBF7",
          100: "#FAF5EC",
          200: "#F4E9D6",
          300: "#EBD9B8",
        },
        rose: {
          50: "#FDF2F2",
          100: "#FCE4E4",
          200: "#FAC8C8",
          300: "#F5A2A2",
          400: "#EC7676",
          500: "#D85555",
          600: "#B83D3D",
        },
        sage: {
          50: "#F2F6F0",
          100: "#E1EAD9",
          200: "#C2D4B4",
          300: "#9DBA8B",
          400: "#7DA068",
          500: "#5F8350",
          600: "#476540",
        },
        ink: {
          900: "#1F1B16",
          800: "#2D2823",
          700: "#3F3933",
          600: "#5A5147",
          500: "#7A6F62",
          400: "#9C9185",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(31, 27, 22, 0.06), 0 4px 24px -4px rgba(31, 27, 22, 0.04)",
        bloom: "0 8px 30px -8px rgba(216, 85, 85, 0.18)",
      },
      borderRadius: {
        bloom: "1.25rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "bloom-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.7" },
          "50%": { transform: "scale(1.05)", opacity: "1" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out forwards",
        "slide-up": "slide-up 0.5s ease-out forwards",
        "bloom-pulse": "bloom-pulse 2.5s ease-in-out infinite",
        "float-slow": "float-slow 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
