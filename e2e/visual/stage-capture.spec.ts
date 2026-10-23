import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { completedProgress, seedMapSeen, seedProgress } from "../helpers/progress";

test.skip(!process.env.CAPTURE, "Visual capture only runs when CAPTURE=1");

// Screenshots for the quest-stage review (docs/specs/2026-10-23-quest-stage-design.md).
// CAPTURE=1 npx playwright test e2e/visual/stage-capture.spec.ts   (CAPTURE_TAG=after-m2 by default)
const tag = process.env.CAPTURE_TAG ?? "after-m2";
const outDir = path.resolve(__dirname, "../../docs/mockups/2026-10-23-quest-stage/actual");

const VIEWPORTS = [
  { name: "laptop", width: 1366, height: 600 },
  { name: "mobile", width: 375, height: 812 },
] as const;

const ROUTES = [
  ["ban-do", "/ban-do"],
  ["cua-ai-cuoi", "/cua-ai-cuoi"],
  ["kho-bau", "/kho-bau"],
  ["nhiem-vu-1", "/vuong-quoc-mau/nhiem-vu-1"],
  ["nhiem-vu", "/vuong-quoc-mau/nhiem-vu"],
  ["phan-thuong", "/vuong-quoc-mau/phan-thuong"],
  ["vuong-quoc-mau", "/vuong-quoc-mau"],
  ["phao-dai-mien-dich-nhiem-vu-1", "/phao-dai-mien-dich/nhiem-vu-1"],
  ["me-cung-trai-tim-nhiem-vu", "/me-cung-trai-tim/nhiem-vu"],
] as const;

test.describe("stage capture", () => {
  test.beforeAll(() => fs.mkdirSync(outDir, { recursive: true }));

  for (const vp of VIEWPORTS) {
    test.describe(vp.name, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.name === "mobile",
        isMobile: vp.name === "mobile",
        colorScheme: "light",
      });

      for (const [name, route] of ROUTES) {
        test(name, async ({ page }) => {
          await page.emulateMedia({ reducedMotion: "reduce" });
          await seedProgress(page, {
            ...completedProgress(),
            player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          });
          await seedMapSeen(page, 3);
          await page.goto(route);
          await expect(page.locator("[data-tier]").first()).toBeVisible();
          await expect(page.getByTestId("scene-backdrop")).not.toHaveAttribute(
            "data-scene",
            "none",
          );
          await page.waitForFunction(() =>
            [...document.querySelectorAll("[data-scene-layer] img")].every(
              (i) => (i as HTMLImageElement).complete,
            ),
          );
          await page.waitForTimeout(500);
          // The first screen as the player sees it, then the whole page. In a full-page capture the
          // fixed scene only paints the first viewport height, so the lower part looks bare.
          await page.screenshot({ path: path.join(outDir, `${tag}-${vp.name}-${name}-fold.png`) });
          await page.screenshot({
            path: path.join(outDir, `${tag}-${vp.name}-${name}.png`),
            fullPage: true,
          });
        });
      }
    });
  }
});
