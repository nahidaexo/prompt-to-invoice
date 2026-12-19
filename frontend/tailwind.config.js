/** @type {import('tailwindcss').Config} */

// Every palette colour is a CSS variable (defined in app/globals.css for the
// light theme and the .dark class, and re-scoped to light inside the printed
// invoice paper). Channels are space separated RGB so Tailwind opacity
// modifiers (e.g. border-line/60, text-white/70) keep working.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  darkMode: "class",

  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
    "./assets/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],

  theme: {
    extend: {
      screens: {
        xs: "480px",
      },

      // "Ledger paper" palette — an invoice is a printed document, so the
      // product is built from ink, paper, hairlines and one seal green.
      colors: {
        ink: {
          DEFAULT: v("c-ink"),
          800: v("c-ink-800"),
          700: v("c-ink-700"),
          600: v("c-ink-600"),
        },
        brand: {
          DEFAULT: v("c-brand"),
          dark: v("c-brand-dark"),
          darker: v("c-brand-darker"),
          light: v("c-brand-light"),
          soft: v("c-brand-soft"),
          50: v("c-brand-50"),
        },
        accent: {
          DEFAULT: v("c-accent"),
          dark: v("c-accent-dark"),
          soft: v("c-accent-soft"),
        },
        line: v("c-line"),
        canvas: v("c-canvas"),
        muted: v("c-muted"),

        // Semantic surface tokens for theming:
        // surface = cards, inputs, popovers; solid = always-dark ink blocks
        // (sidebar, footer); onbrand = text placed on a brand fill.
        surface: v("c-surface"),
        solid: v("c-solid"),
        onbrand: v("c-onbrand"),

        // Pastel status / icon tints, dark-mode aware.
        rose: {
          50: v("c-rose-50"),
          100: v("c-rose-100"),
          200: v("c-rose-200"),
          300: v("c-rose-300"),
          400: v("c-rose-400"),
          500: v("c-rose-500"),
          600: v("c-rose-600"),
          700: v("c-rose-700"),
          800: v("c-rose-800"),
        },
        emerald: {
          50: v("c-emerald-50"),
          500: v("c-emerald-500"),
          600: v("c-emerald-600"),
        },
        amber: {
          50: v("c-amber-50"),
          600: v("c-amber-600"),
        },
        indigo: {
          50: v("c-indigo-50"),
          600: v("c-indigo-600"),
          700: v("c-indigo-700"),
        },
        gray: {
          400: v("c-gray-400"),
          500: v("c-gray-500"),
          600: v("c-gray-600"),
          700: v("c-gray-700"),
          800: v("c-gray-800"),
          900: v("c-gray-900"),
        },
      },

      // The font stacks come from next/font (app/layout.jsx), which self-hosts
      // the files and sets these CSS variables.
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },

      // Print-like corner radii: nearly square, never pillowy.
      borderRadius: {
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
        lg: "6px",
        xl: "8px",
        "2xl": "10px",
        "3xl": "14px",
        "4xl": "18px",
      },

      boxShadow: {
        card: "0 1px 2px rgb(var(--c-shadow) / 0.05)",
        "card-hover": "0 14px 34px -18px rgb(var(--c-shadow) / 0.24)",
        pop: "0 40px 80px -36px rgb(var(--c-shadow) / 0.32)",
        "3xl": "0 35px 60px -15px rgb(var(--c-shadow) / 0.3)",
      },

      maxWidth: {
        shell: "1180px",
      },

      zIndex: {
        60: "60",
        70: "70",
      },

      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
      },
    },
  },

  plugins: [],
};
