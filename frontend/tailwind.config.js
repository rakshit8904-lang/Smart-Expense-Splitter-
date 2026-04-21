/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        ink: {
          DEFAULT: "#0D0D0D",
          soft: "#1A1A1A",
          muted: "#2E2E2E",
        },
        sage: {
          DEFAULT: "#4CAF78",
          light: "#7BCFA0",
          dark: "#2E7A4F",
          pale: "#E8F5EE",
        },
        amber: {
          warm: "#F5A623",
          pale: "#FEF3DC",
        },
        coral: {
          DEFAULT: "#FF6B6B",
          pale: "#FFEEEE",
        },
        slate: {
          cool: "#F4F6F8",
          border: "#E2E8F0",
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)",
        "card-hover": "0 4px 12px rgba(0,0,0,0.08), 0 16px 32px rgba(0,0,0,0.1)",
        glow: "0 0 0 3px rgba(76,175,120,0.25)",
      },
    },
  },
  plugins: [],
};
