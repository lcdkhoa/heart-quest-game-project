import { defineConfig, devices } from "@playwright/test";

/**
 * Screenshots for the how-to-play guide (`docs/huong-dan/`). Kept apart from `e2e/` so `npm run
 * test:e2e` never rewrites the images. Run: `npx playwright test -c guide`.
 */
export default defineConfig({
  testDir: ".",
  // capture.spec.ts must finish before export-pdf.spec.ts lays the screenshots out.
  workers: 1,
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1920, height: 1080 },
        deviceScaleFactor: 1,
        // Escape hatch for machines whose pre-installed Chromium differs from this Playwright's.
        launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
      },
    },
  ],
  webServer: {
    command: "npm run build && npm run start",
    port: 3000,
    reuseExistingServer: true,
    timeout: 240_000,
  },
});
