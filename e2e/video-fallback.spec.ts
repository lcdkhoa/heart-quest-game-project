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
});
