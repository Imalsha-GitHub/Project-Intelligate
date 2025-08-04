/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ChatGPT-inspired color palette
        chatgpt: {
          // Light mode colors
          "light-bg": "#ffffff", // Clean white background
          "light-text": "#1a1a1a", // Dark gray/black text
          "light-text-secondary": "#4e4f55", // Secondary text
          "light-surface": "#f0f0f0", // Buttons/surfaces
          "light-surface-hover": "#e5e5e5", // Hover states
          "light-border": "#e5e5e5", // Light gray borders and dividers
          "light-user-bubble": "#f7f7f8", // Light gray for user message bubbles

          // Dark mode colors
          "dark-bg": "#212121", // Dark charcoal gray background
          "dark-text": "#eeeeee", // Light gray/white text
          "dark-text-secondary": "#b3b3c0", // Secondary text
          "dark-surface": "#40414f", // Buttons/surfaces
          "dark-surface-hover": "#555770", // Hover states
          "dark-surface-alt": "#3e3f4b", // Alternative surfaces
          "dark-border": "#404040", // Subtle dark gray borders and dividers
          "dark-user-bubble": "#2f2f2f", // Dark gray for user message bubbles

          // Neutral accent (use very sparingly)
          accent: "#10a37f", // Only for essential highlights
          "accent-hover": "#0d8a6b", // Hover state for accent
        },
        // Neutral grays for general use
        neutral: {
          50: "#fafafa",
          100: "#f5f5f5",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#a3a3a3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
          950: "#0a0a0a",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-in": "slideIn 0.3s ease-out",
        "pulse-slow": "pulse 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
