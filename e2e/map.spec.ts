import { expect, test } from "@playwright/test";
import {
  allChaptersClearedProgress,
  chapter1ClearedProgress,
  completedProgress,
  playerOnly,
  seedMapSeen,
  seedProgress,
} from "./helpers/progress";

test.describe("Adventure Map Desktop & Animation", () => {
  test("reveal animation plays on milestone increase, does not re-play on page reload", async ({
    page,
  }) => {
    await seedProgress(page, chapter1ClearedProgress());
    await seedMapSeen(page, 0);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    // Live region announces Chapter 2 unlock
    await expect(page.locator('[aria-live="polite"]')).toContainText(
      "Đã mở khóa Pháo đài Miễn dịch!",
      { timeout: 10_000 },
    );

    const hongHong = page.getByTestId("hong-hong-guide");
    await expect(hongHong).toHaveAttribute("data-pos", "4");

    // Board returns to idle
    const board = page.locator("[data-reveal]");
    await expect(board).toHaveAttribute("data-reveal", "idle");

    // Reload page
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    // On reload, it should remain idle with Hong Hong at pos 4
    await expect(page.locator("[data-reveal]")).toHaveAttribute("data-reveal", "idle");
    await expect(page.getByTestId("hong-hong-guide")).toHaveAttribute("data-pos", "4");
  });

  test("prefers-reduced-motion: reduce skips hop animation and immediately settles at destination", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seedProgress(page, chapter1ClearedProgress());
    await seedMapSeen(page, 0);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    // Immediately at waypoint 4
    const hongHong = page.getByTestId("hong-hong-guide");
    await expect(hongHong).toHaveAttribute("data-pos", "4");
    await expect(page.locator("[data-reveal]")).toHaveAttribute("data-reveal", "idle");

    // Live region still announces arrival
    await expect(page.locator('[aria-live="polite"]')).toContainText(
      "Đã mở khóa Pháo đài Miễn dịch!",
    );
  });

  test("treasure node navigates to certificate once certificate is issued", async ({ page }) => {
    await seedProgress(page, completedProgress());
    await seedMapSeen(page, 5);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    // Click Kho báu
    const treasureBtn = page.getByRole("button", { name: /^Kho báu Sự sống/ });
    await treasureBtn.click();

    // Navigates to certificate
    await expect(page).toHaveURL(/\/giay-chung-nhan$/);
  });
});

test.describe("360 x 640 Mobile Touch Viewport", () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  test("tap on unlocked island opens bottom sheet first; tapping action enters route", async ({
    page,
  }) => {
    await seedProgress(page, playerOnly());
    await seedMapSeen(page, 0);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    const ch1Btn = page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ });
    await ch1Btn.tap();

    // Bottom sheet dialog is displayed
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText("Vương quốc Máu")).toBeVisible();

    // Tap action button "Vào chương"
    const actionBtn = sheet.getByRole("button", { name: "Vào chương" });
    await actionBtn.tap();

    // Navigates to chapter 1
    await expect(page).toHaveURL(/\/vuong-quoc-mau$/);
  });

  test("no horizontal scroll on 360px viewport at milestones 0, 3, 5 and when bottom sheet is open", async ({
    page,
  }) => {
    // 1. Milestone 0
    await seedProgress(page, playerOnly());
    await seedMapSeen(page, 0);
    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    let scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);

    // Open bottom sheet and verify no horizontal scroll
    const ch1Btn = page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ });
    await ch1Btn.tap();
    await expect(page.getByRole("dialog")).toBeVisible();

    scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);

    // 2. Milestone 3
    await page.evaluate(() => localStorage.clear());
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);

    // 3. Milestone 5
    await page.evaluate(() => localStorage.clear());
    await seedProgress(page, completedProgress());
    await seedMapSeen(page, 5);
    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);
  });
});

test.describe("1024 x 768 Tablet Touch Viewport", () => {
  test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });

  test("tap on tablet touch opens bottom sheet, action enters route", async ({ page }) => {
    await seedProgress(page, playerOnly());
    await seedMapSeen(page, 0);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    const ch1Btn = page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ });
    await ch1Btn.tap();

    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText("Vương quốc Máu")).toBeVisible();

    await sheet.getByRole("button", { name: "Vào chương" }).tap();
    await expect(page).toHaveURL(/\/vuong-quoc-mau$/);
  });
});
