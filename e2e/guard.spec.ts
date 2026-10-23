import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";
import { seedProgress, completedProgress, playerOnly } from "./helpers/progress";

async function noHorizontalScroll(page: Page, path: string, maxWidth = 360) {
  await page.goto(path);
  const heading = page.getByRole("heading", { level: 1 });
  // Đại giải cứu opens its "Cách chơi" dialog on entry; close it to measure the stage itself.
  const letsPlay = page.getByRole("button", { name: "Mình hiểu rồi, chơi thôi!" });
  await expect(heading.or(letsPlay)).toBeVisible();
  if (await letsPlay.isVisible()) await letsPlay.click();
  await expect(heading).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(maxWidth);
}

const keyRoutes = [
  "/ban-do",
  "/vuong-quoc-mau/nhiem-vu-1",
  "/vuong-quoc-mau/nhiem-vu-2",
  "/vuong-quoc-mau/nhiem-vu-3",
  "/phao-dai-mien-dich/nhiem-vu-2",
  "/phao-dai-mien-dich/nhiem-vu-3",
  "/me-cung-trai-tim/nhiem-vu-3",
  "/giay-chung-nhan",
];

test.describe("route guard", () => {
  test("empty storage: a locked level redirects to the welcome page", async ({ page }) => {
    await page.goto("/me-cung-trai-tim/nhiem-vu-2");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ })).toBeVisible();
  });

  test("a player without progress typing /kho-bau lands on the map", async ({ page }) => {
    await seedProgress(page, playerOnly());
    await page.goto("/kho-bau");
    await expect(page).toHaveURL(/\/ban-do$/);
    await expect(page.getByText(/Xin chào Lan!/)).toBeVisible();
  });

  test("unknown route shows the not-found page", async ({ page }) => {
    await page.goto("/abc");
    await expect(page.getByText("Không tìm thấy trang")).toBeVisible();
  });

  test("Back after a redirect does not get stuck in a loop", async ({ page }) => {
    await page.goto("/");
    await page.goto("/me-cung-trai-tim/nhiem-vu-2");
    await expect(page).toHaveURL(/\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ })).toBeVisible();
  });
});

test.describe("360 x 640 touch viewport", () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  test("no horizontal scroll on key routes", async ({ page }) => {
    await seedProgress(page, completedProgress());
    for (const route of keyRoutes) {
      await noHorizontalScroll(page, route, 360);
    }
  });
});

test.describe("390 x 844 touch viewport", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("no horizontal scroll on key routes", async ({ page }) => {
    await seedProgress(page, completedProgress());
    for (const route of keyRoutes) {
      await noHorizontalScroll(page, route, 390);
    }
  });
});

test.describe("certificate print", () => {
  test("print media shows the certificate and hides the HUD and actions", async ({ page }) => {
    await seedProgress(page, completedProgress());
    await page.goto("/giay-chung-nhan");
    await expect(page.locator("#certificate")).toBeVisible();
    expect(await page.locator(".no-print").count()).toBeGreaterThan(0);

    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#certificate")).toBeVisible();
    await expect(page.locator("#certificate").getByText("NGUYỄN VĂN AN")).toBeVisible();
    const visibleNoPrint = await page
      .locator(".no-print")
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length);
    expect(visibleNoPrint).toBe(0);
  });
});
