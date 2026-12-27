import path from "node:path";
import { crx } from "@crxjs/vite-plugin";
import preact from "@preact/preset-vite";
import { defineConfig } from "vite";
import manifest from "./manifest.json";

export default defineConfig({
  root: __dirname,
  base: "./",
  plugins: [preact(), crx({ manifest: manifest as import("@crxjs/vite-plugin").ManifestV3Export })],
  resolve: {
    alias: {
      react: "preact/compat",
      "react-dom": "preact/compat",
      "@cloakprompt/detection-engine": path.resolve(
        __dirname,
        "../packages/detection-engine/src/index.ts",
      ),
      "@cloakprompt/redaction-engine": path.resolve(
        __dirname,
        "../packages/redaction-engine/src/index.ts",
      ),
      "@cloakprompt/restoration-engine": path.resolve(
        __dirname,
        "../packages/restoration-engine/src/index.ts",
      ),
      "@cloakprompt/policy-engine": path.resolve(
        __dirname,
        "../packages/policy-engine/src/index.ts",
      ),
      "@cloakprompt/shared": path.resolve(__dirname, "../shared/src/index.ts"),
    },
  },
  build: {
    outDir: path.resolve(__dirname, "../dist"),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, "popup/index.html"),
        options: path.resolve(__dirname, "options/index.html"),
        sidepanel: path.resolve(__dirname, "sidepanel/index.html"),
      },
    },
  },
});