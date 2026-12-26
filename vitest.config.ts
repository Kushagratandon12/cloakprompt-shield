import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "packages/**/*.test.ts"],
    globals: false,
  },
  resolve: {
    alias: {
      "@cloakprompt/detection-engine": path.resolve(
        __dirname,
        "packages/detection-engine/src/index.ts",
      ),
      "@cloakprompt/redaction-engine": path.resolve(
        __dirname,
        "packages/redaction-engine/src/index.ts",
      ),
      "@cloakprompt/restoration-engine": path.resolve(
        __dirname,
        "packages/restoration-engine/src/index.ts",
      ),
      "@cloakprompt/policy-engine": path.resolve(
        __dirname,
        "packages/policy-engine/src/index.ts",
      ),
      "@cloakprompt/shared": path.resolve(__dirname, "shared/src/index.ts"),
    },
  },
});