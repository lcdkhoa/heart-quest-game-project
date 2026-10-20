import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

const alias = {
  "@": r("./src"),
  "server-only": r("./test/stubs/empty-module.ts"),
  "client-only": r("./test/stubs/empty-module.ts"),
};

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ["./test/setup.ts"],
    css: false,
    exclude: ["node_modules/**", "_baseline/**", "e2e/**", ".next/**"],
    // MUI ships ESM with directory imports of react-transition-group that Node's
    // resolver rejects; inlining lets Vitest transform them.
    server: {
      deps: {
        inline: [/@mui\//, "react-transition-group"],
      },
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.d.ts", "src/**/*.test.{ts,tsx}"],
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
        },
      },
    ],
  },
  resolve: { alias },
});
