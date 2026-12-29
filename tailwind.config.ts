import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      // The page is a quality-control tag: yellow while it is on hold, green once it is released.
      tag: "rgb(var(--tag) / <alpha-value>)",
      ink: "#1d190d",
      sheet: "#fffaf0",
      rule: "#cfc4a4",
      edge: "#6b5a1e",
      fail: "#a3201a",
    },
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Arial Narrow", "sans-serif"],
        body: ["var(--font-body)", "Arial", "sans-serif"],
      },
      fontSize: {
        poster: ["clamp(4.6rem, 15.5vw, 13.5rem)", { lineHeight: "0.8", letterSpacing: "-0.01em" }],
        call: ["clamp(5rem, 11vw, 10rem)", { lineHeight: "0.78", letterSpacing: "-0.01em" }],
        section: ["clamp(3.2rem, 7.4vw, 7rem)", { lineHeight: "0.88", letterSpacing: "-0.01em" }],
        title: ["2.125rem", { lineHeight: "1", letterSpacing: "-0.01em" }],
        lead: ["clamp(1.1875rem, 1.6vw, 1.3125rem)", { lineHeight: "1.45" }],
        base: ["1.125rem", { lineHeight: "1.5" }],
        small: ["1rem", { lineHeight: "1.4" }],
      },
      maxWidth: { page: "85rem", prose: "60ch" },
      // Rock-log patterns, one per layer, drawn in ink.
      backgroundImage: {
        dots: "radial-gradient(#1d190d 0.8px, transparent 1.2px)",
        lines: "repeating-linear-gradient(0deg, transparent 0 7px, #1d190d 7px 8px)",
        slant: "repeating-linear-gradient(60deg, transparent 0 10px, #1d190d 10px 11px)",
        dense: "repeating-linear-gradient(0deg, transparent 0 3px, #1d190d 3px 4px)",
      },
      backgroundSize: { dots: "9px 9px" },
    },
  },
  plugins: [],
};

export default config;
