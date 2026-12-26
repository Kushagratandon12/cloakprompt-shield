import path from "node:path";
import { fileURLToPath } from "node:url";

const extensionDir = path.dirname(fileURLToPath(import.meta.url));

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
        app: {
          bg: "#0B0F19",
          sidebar: "#0D121F",
          navActive: "#1E293B",
          card: "#111827",
          cardBorder: "#1F2937",
          input: "#0F172A",
          inputBorder: "#334155",
        },
        semantic: {
          emerald: "#10B981",
          blue: "#3B82F6",
          amber: "#F59E0B",
          indigo: "#6366F1",
          slate: "#475569",
          muted: "#94A3B8",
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
        shield: "0 0 20px rgba(59, 130, 246, 0.25)",
      },
    },
  },
  plugins: [],
};