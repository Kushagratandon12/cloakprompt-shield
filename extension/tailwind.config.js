import path from "node:path";
import { fileURLToPath } from "node:url";

const extensionDir = path.dirname(fileURLToPath(import.meta.url));

/** Theme tokens are RGB triplets in `ui/styles.css`, swapped by `[data-theme]`. */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    path.join(extensionDir, "popup/**/*.{tsx,ts,html}"),
    path.join(extensionDir, "options/**/*.{tsx,ts,html}"),
    path.join(extensionDir, "sidepanel/**/*.{tsx,ts,html}"),
    path.join(extensionDir, "ui/**/*.{tsx,ts,html,css}"),
  ],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        sidebar: token("sidebar"),
        surface: token("surface"),
        raised: token("raised"),
        sunken: token("sunken"),
        line: token("line"),
        "line-strong": token("line-strong"),
        fg: {
          DEFAULT: token("fg"),
          2: token("fg-2"),
          muted: token("fg-muted"),
          subtle: token("fg-subtle"),
        },
        accent: {
          DEFAULT: token("accent"),
          hover: token("accent-hover"),
          text: token("accent-text"),
        },
        warn: { DEFAULT: token("warn"), text: token("warn-text") },
        danger: { DEFAULT: token("danger"), text: token("danger-text") },
        success: { DEFAULT: token("success"), text: token("success-text") },
        app: {
          bg: token("canvas"),
          sidebar: token("sidebar"),
          navActive: token("nav-active"),
          card: token("surface"),
          cardBorder: token("line"),
          input: token("sunken"),
          inputBorder: token("line-strong"),
        },
        semantic: {
          emerald: "#10B981",
          blue: token("accent"),
          amber: token("warn"),
          indigo: "#6366F1",
          slate: "#475569",
          muted: token("fg-muted"),
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        card: "var(--shadow-card)",
        pop: "var(--shadow-pop)",
        shield: "0 0 20px rgba(59, 130, 246, 0.25)",
      },
    },
  },
  plugins: [],
};
