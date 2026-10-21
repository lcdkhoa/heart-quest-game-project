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

  test("preview card on desktop stays within map frame bounds", async ({ page }) => {
    await seedProgress(page, completedProgress());
    await seedMapSeen(page, 5);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    const frame = page.locator(".frame");
    const frameBox = await frame.boundingBox();
    expect(frameBox).not.toBeNull();

    const nodeButtons = [
      page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ }),
      page.getByRole("button", { name: /^Chương 2: Pháo đài Miễn dịch/ }),
      page.getByRole("button", { name: /^Chương 3: Mê cung Trái tim/ }),
      page.getByRole("button", { name: /^Cửa ải cuối/ }),
      page.getByRole("button", { name: /^Kho báu Sự sống/ }),
    ];

    for (const btn of nodeButtons) {
      await btn.hover();
      await page.waitForTimeout(200);
      const card = page.locator('.card:not([aria-hidden="true"])');
      await expect(card).toBeVisible();

      const currentFrameBox = await frame.boundingBox();
      expect(currentFrameBox).not.toBeNull();

      const cardBox = await card.boundingBox();
      expect(cardBox).not.toBeNull();

      expect(cardBox!.x).toBeGreaterThanOrEqual(currentFrameBox!.x - 4);
      expect(cardBox!.x + cardBox!.width).toBeLessThanOrEqual(
        currentFrameBox!.x + currentFrameBox!.width + 4,
      );
      expect(cardBox!.y).toBeGreaterThanOrEqual(currentFrameBox!.y - 10);
      expect(cardBox!.y + cardBox!.height).toBeLessThanOrEqual(
        currentFrameBox!.y + currentFrameBox!.height + 20,
      );
    }
  });

  test("milestone 5 has data-reveal idle and does not hang in running", async ({ page }) => {
    await seedProgress(page, completedProgress());
    await seedMapSeen(page, 4);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    const board = page.locator("[data-reveal]");
    await expect(board).toHaveAttribute("data-reveal", "idle");
    const hongHong = page.getByTestId("hong-hong-guide");
    await expect(hongHong).toHaveAttribute("data-pos", "17");
  });
});

test.describe("Mobile Touch Viewports (360, 375, 390)", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("tap on unlocked island opens bottom sheet first; tapping action enters route", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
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

  test("closing bottom sheet via close button or Escape restores focus to the node", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await seedProgress(page, playerOnly());
    await seedMapSeen(page, 0);

    await page.goto("/ban-do");
    await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

    const ch1Btn = page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ });
    await ch1Btn.tap();

    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();

    // Close via close button
    const closeBtn = sheet.getByRole("button", { name: "Đóng" });
    await closeBtn.tap();
    await expect(sheet).not.toBeVisible();
    await expect(ch1Btn).toBeFocused();

    // Open again and close via Escape
    await ch1Btn.tap();
    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).not.toBeVisible();
    await expect(ch1Btn).toBeFocused();
  });

  for (const width of [360, 375, 390]) {
    test(`no horizontal scroll on ${width}px viewport at milestones 0, 3, 5 and when bottom sheet is open`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });

      // 1. Milestone 0
      await seedProgress(page, playerOnly());
      await seedMapSeen(page, 0);
      await page.goto("/ban-do");
      await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

      let scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);

      // Open bottom sheet and verify no horizontal scroll
      const ch1Btn = page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ });
      await ch1Btn.tap();
      await expect(page.getByRole("dialog")).toBeVisible();

      scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);

      // Close bottom sheet
      await page.getByRole("button", { name: "Đóng" }).tap();
      await expect(page.getByRole("dialog")).not.toBeVisible();

      // 2. Milestone 3
      await page.evaluate(
        ([key, p, s]) => {
          localStorage.setItem(key, p);
          localStorage.setItem("heart_quest_map_seen", s);
        },
        ["heart_quest_progress", JSON.stringify(allChaptersClearedProgress()), "3"],
      );
      await page.reload();
      await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

      scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);

      // 3. Milestone 5
      await page.evaluate(
        ([key, p, s]) => {
          localStorage.setItem(key, p);
          localStorage.setItem("heart_quest_map_seen", s);
        },
        ["heart_quest_progress", JSON.stringify(completedProgress()), "5"],
      );
      await page.reload();
      await expect(page.getByRole("heading", { level: 1, name: "Bản đồ phiêu lưu" })).toBeVisible();

      scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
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
