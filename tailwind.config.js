/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B0A09",
          soft: "#171513",
          line: "#2A2623",
        },
        paper: "#FAF7F2",
        bone: {
          DEFAULT: "#F1ECE4",
          deep: "#E6DFD4",
        },
        // Brand accent: a bolder take on the original TAC peach
        flame: {
          DEFAULT: "#FF5A1F",
          deep: "#D9420C",
        },
        peach: "#FED7AA",
        ember: "#A9441D", // accessible orange for small text on light backgrounds
        stone: "#6B635B",
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Condensed display caps
        "mega": ["clamp(4.4rem, 13vw, 13.5rem)", { lineHeight: "0.84" }],
        "display-xl": ["clamp(3.25rem, 8.4vw, 8.5rem)", { lineHeight: "0.86" }],
        "display-lg": ["clamp(2.75rem, 6vw, 6rem)", { lineHeight: "0.88" }],
        "display-md": ["clamp(2.1rem, 4.2vw, 4rem)", { lineHeight: "0.92" }],
        "display-sm": ["clamp(1.6rem, 2.6vw, 2.5rem)", { lineHeight: "0.98" }],
      },
      maxWidth: {
        site: "90rem",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
