import { expect, test } from "./fixtures";
import { playerOnly, seedProgress } from "./helpers/progress";

test.describe("Video source fallback (D-11)", () => {
  test("with youtube.com blocked the chapter 1 video falls back to the bundled mp4", async ({
    page,
  }) => {
    await seedProgress(page, playerOnly());
    await page.goto("/vuong-quoc-mau");
    // Bounded: the IFrame API script is aborted, so the failure is detected well before the 8s API timeout.
    await expect(page.locator("video")).toHaveAttribute("src", /video1\.mp4$/, { timeout: 10_000 });
    await expect(page.getByTestId("youtube-host")).toHaveCount(0);

    await page.evaluate(() => {
      const v = document.querySelector("video")!;
      v.dispatchEvent(new Event("ended"));
    });
    await expect(page.getByRole("button", { name: /BƯỚC VÀO NHIỆM VỤ/ }).first()).toBeVisible();
  });
  test("shows the loading state while the YouTube API is pending, then falls back to a working mp4", async ({
    page,
  }) => {
    await seedProgress(page, playerOnly());
    // A page route wins over the fixture's context-level abort: hold the API script, then fail it.
    let release!: () => void;
    const released = new Promise<void>((r) => (release = r));
    await page.route("https://www.youtube.com/iframe_api", async (route) => {
      await released;
      await route.abort();
    });
    await page.goto("/vuong-quoc-mau");

    const frame = page.getByTestId("youtube-host").locator("..");
    await expect(frame).toHaveAttribute("aria-busy", "true");
    await expect(page.getByTestId("youtube-loading")).toHaveText("Đang tải video…");
    await expect(page.getByTestId("youtube-poster")).toHaveCSS("opacity", "1");
    await expect(
      page.getByRole("button", { name: "Phát video câu chuyện của Hồng Hồng" }),
    ).toBeDisabled();
    await expect(page.getByRole("button", { name: "Phát video", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Lùi 10 giây" })).toBeDisabled();

    release();
    await expect(page.locator("video")).toHaveAttribute("src", /video1\.mp4$/, { timeout: 10_000 });
    await expect(page.locator("video")).toHaveAttribute("poster", /\.(webp|jpg|png)$/);
    await expect(page.getByTestId("youtube-loading")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Phát video", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Lùi 10 giây" })).toBeEnabled();
  });
});
