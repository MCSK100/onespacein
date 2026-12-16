/** @type {import('tailwindcss').Config} */

// Semantic colors resolve through CSS variables (see src/styles.css) so the
// light/dark themes are driven by the `.dark` class on <html> without
// duplicating every utility with a `dark:` variant.
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"), // page background
        surface: token("surface"), // cards, panels
        raised: token("raised"), // hover / inset surfaces
        raised2: token("raised2"), // segmented tracks, chips
        ink: token("ink"), // primary text
        sub: token("sub"), // secondary text
        faint: token("faint"), // muted text, placeholders
        line: token("line"), // borders
        primary: {
          DEFAULT: token("primary"),
          hover: token("primary-hover"),
          soft: token("primary-soft"),
        },
        accent: token("accent"),
      },
      fontFamily: {
        // Adobe Fonts families. Delivered via Typekit when
        // VITE_ADOBE_FONTS_KIT_ID is set, otherwise via the Google Fonts
        // mirror of the same families (see index.html / main.tsx).
        sans: ["Source Sans 3", "Source Sans Pro", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Source Serif 4", "Source Serif Pro", "Georgia", "Cambria", "serif"],
        display: ["Source Serif 4", "Source Serif Pro", "Georgia", "Cambria", "serif"],
      },
      fontSize: {
        "display-lg": ["3rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-md": ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-sm": ["1.75rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "heading-lg": ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        "heading-md": ["1.25rem", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        "heading-sm": ["1.125rem", { lineHeight: "1.35" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
        body: ["1rem", { lineHeight: "1.6" }],
        "body-sm": ["0.875rem", { lineHeight: "1.55" }],
        caption: ["0.75rem", { lineHeight: "1.45", letterSpacing: "0.02em" }],
      },
      boxShadow: {
        soft: "0 1px 2px rgb(23 26 38 / 0.05), 0 4px 16px -4px rgb(23 26 38 / 0.08)",
        medium: "0 2px 4px rgb(23 26 38 / 0.06), 0 12px 24px -8px rgb(23 26 38 / 0.12)",
        large: "0 8px 16px rgb(23 26 38 / 0.08), 0 24px 48px -12px rgb(23 26 38 / 0.18)",
      },
      borderRadius: {
        sm: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        full: "9999px",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.3s ease-out forwards",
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
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
