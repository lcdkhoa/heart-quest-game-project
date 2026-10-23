import fs from "node:fs";
import path from "node:path";
import { expect, test } from "../fixtures";
import type { Page } from "@playwright/test";

test.skip(!process.env.CAPTURE, "Visual capture only runs when CAPTURE=1");

const outDir = path.resolve(
  __dirname,
  "../../docs/mockups/2026-10-21-race-clock-video-brief/actual",
);

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 375, height: 900 },
] as const;

async function setStorage(page: Page, progress: unknown, mapSeen = 1) {
  await page.addInitScript(
    ([prog, seen]) => {
      window.localStorage.setItem("heart_quest_progress", JSON.stringify(prog));
      window.localStorage.setItem("heart_quest_map_seen", String(seen));
    },
    [progress, mapSeen] as const,
  );
}

test.describe("Visual Capture", () => {
  test.beforeAll(() => {
    fs.mkdirSync(outDir, { recursive: true });
  });

  for (const vp of VIEWPORTS) {
    test.describe(`${vp.name} (${vp.width}x${vp.height})`, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
        colorScheme: "light",
      });

      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
      });

      test("1-hud-running", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": {
              videoWatchedAt: "2026-10-20T08:00:00.000Z",
              levels: {},
              clearedAt: null,
              pendingMs: { "1": 727000 },
            },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/vuong-quoc-mau/nhiem-vu-1");
        await expect(page.getByRole("timer")).toBeVisible();
        await page.waitForTimeout(600);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-1-hud-running.png`),
          fullPage: true,
        });
      });

      test("1-hud-paused", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": {
              videoWatchedAt: "2026-10-20T08:00:00.000Z",
              levels: {
                "1": {
                  raw: 40,
                  max: 40,
                  errors: 0,
                  hints: 0,
                  elapsedMs: 15000,
                  completedAt: "2026-10-20T08:05:00.000Z",
                },
              },
              clearedAt: null,
              pendingMs: {},
            },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/ban-do");
        await expect(page.getByRole("timer")).toBeVisible();
        await page.waitForTimeout(600);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-1-hud-paused.png`),
          fullPage: true,
        });
      });

      test("2-video-before-end, ended, and replay", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/vuong-quoc-mau");
        await expect(
          page.getByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
        ).toBeVisible();
        await page.waitForTimeout(500);

        // State 3: 2-video-before-end
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-2-video-before-end.png`),
          fullPage: true,
        });

        // Dispatch ended for State 4: 2-video-ended
        await page.evaluate(() => {
          const v = document.querySelector("video");
          if (v) {
            if (Number.isFinite(v.duration) && v.duration > 0) {
              v.currentTime = v.duration;
            }
            v.dispatchEvent(new Event("timeupdate"));
            v.dispatchEvent(new Event("ended"));
          }
        });
        await expect(page.getByTestId("video-endcard")).toBeVisible();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-2-video-ended.png`),
          fullPage: true,
        });

        // Click "Xem lại video" for State 5: 2-video-replay-after-end
        await page.getByRole("button", { name: "Xem lại video" }).click();
        await expect(page.getByTestId("video-endcard")).toBeHidden();
        await expect(page.getByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ })).toBeVisible();
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-2-video-replay-after-end.png`),
          fullPage: true,
        });
      });

      test("3-brief-new", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": {
              videoWatchedAt: "2026-10-20T08:00:00.000Z",
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/vuong-quoc-mau/nhiem-vu");
        await expect(page.getByRole("button", { name: /VƯỢT THỬ THÁCH 1/ })).toBeVisible();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-3-brief-new.png`),
          fullPage: true,
        });
      });

      test("3-brief-level1-done", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": {
              videoWatchedAt: "2026-10-20T08:00:00.000Z",
              levels: {
                "1": {
                  raw: 38,
                  max: 40,
                  errors: 0,
                  hints: 0,
                  elapsedMs: 15000,
                  completedAt: "2026-10-20T08:05:00.000Z",
                },
              },
              clearedAt: null,
              pendingMs: {},
            },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/vuong-quoc-mau/nhiem-vu");
        await expect(page.getByRole("button", { name: /TIẾP TỤC: THỬ THÁCH 2/ })).toBeVisible();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-3-brief-level1-done.png`),
          fullPage: true,
        });
      });

      test("3-brief-chapter-cleared", async ({ page }) => {
        const progress = {
          player: { name: "Khoa Lê Châu Đăng", className: "8A1" },
          chapters: {
            "vuong-quoc-mau": {
              videoWatchedAt: "2026-10-20T08:00:00.000Z",
              levels: {
                "1": {
                  raw: 38,
                  max: 40,
                  errors: 0,
                  hints: 0,
                  elapsedMs: 15000,
                  completedAt: "2026-10-20T08:05:00.000Z",
                },
                "2": {
                  raw: 15,
                  max: 15,
                  errors: 0,
                  hints: 0,
                  elapsedMs: 10000,
                  completedAt: "2026-10-20T08:10:00.000Z",
                },
                "3": {
                  raw: 19,
                  max: 20,
                  errors: 0,
                  hints: 0,
                  elapsedMs: 25000,
                  completedAt: "2026-10-20T08:15:00.000Z",
                },
              },
              clearedAt: "2026-10-20T08:15:00.000Z",
              pendingMs: {},
            },
            "phao-dai-mien-dich": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
            "me-cung-trai-tim": {
              videoWatchedAt: null,
              levels: {},
              clearedAt: null,
              pendingMs: {},
            },
          },
          gateSolvedAt: null,
          certificateIssuedAt: null,
          gateElapsedMs: 0,
          gatePendingMs: 0,
          clockCoveredUntil: 0,
        };
        await setStorage(page, progress);
        await page.goto("/vuong-quoc-mau/nhiem-vu");
        await expect(page.getByText(/Điểm chương:/)).toBeVisible();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: path.join(outDir, `${vp.name}-3-brief-chapter-cleared.png`),
          fullPage: true,
        });
      });
    });
  }
});
