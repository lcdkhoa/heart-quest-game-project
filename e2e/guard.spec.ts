import { expect, test, type Page } from "@playwright/test";
import { seedProgress, completedProgress, playerOnly } from "./helpers/progress";

async function noHorizontalScroll(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(360);
}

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

  test("no horizontal scroll on the map, a level and the certificate", async ({ page }) => {
    await seedProgress(page, completedProgress());
    await noHorizontalScroll(page, "/ban-do");
    await noHorizontalScroll(page, "/vuong-quoc-mau/nhiem-vu-1");
    await noHorizontalScroll(page, "/giay-chung-nhan");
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
