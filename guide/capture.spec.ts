import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/fixtures";
import {
  openTreasure,
  playChapter1,
  playChapter2,
  playChapter3,
  type Shot,
} from "../e2e/helpers/chapters";

const OUT = path.join(__dirname, "../docs/huong-dan/img");

/** Lets entrance animations and web fonts settle, then saves `<name>.jpg` (viewport only). */
async function snap(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: "jpeg", quality: 82 });
}

/**
 * The guide only shows each screen as it opens, so solved states (they give answers away) are skipped.
 * Also skipped: video screens after chapter 1 (same flow), the rescue level's first screen (its Chặng 1
 * explainer is shot right after) and the later Chặng play areas (their explainers say enough).
 */
const SKIP = /-done$|^c[23]-video|^c3-level-3$|^c3-rescue-[23]$/;

/** Shot hook for one chapter: names files `c<N>-<moment>` and picks a real frame for the video. */
const chapterShot =
  (page: Page, n: number): Shot =>
  async (name) => {
    if (SKIP.test(`c${n}-${name}`)) return;
    if (name === "video") {
      // Show a frame from the clip rather than its black first frame.
      await page.evaluate(async () => {
        const v = document.querySelector("video")!;
        if (v.readyState < 1) await new Promise((r) => v.addEventListener("loadedmetadata", r));
        v.pause();
        v.currentTime = v.duration * 0.3;
        await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
      });
    }
    if (/^rescue-\d-intro$/.test(name)) {
      // A finished Chặng lingers on screen for a moment before the next explainer opens.
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10_000 });
    }
    if (/^rescue-\d$/.test(name)) {
      // The play area sits below the fold; scroll so the Chặng card and its stage fill the shot.
      await page
        .getByText(/^Chặng \d · /)
        .first()
        .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 110));
    }
    await snap(page, `c${n}-${name}`);
  };

test("capture how-to-play screenshots", async ({ page }) => {
  test.setTimeout(300_000);

  await page.goto("/");
  await page.getByLabel(/Tên nhà thám hiểm/).fill("Nguyễn Văn A");
  await page.getByLabel(/Lớp/).fill("8B");
  await snap(page, "01-welcome-filled");
  await page.getByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ }).click();
  await expect(page).toHaveURL(/\/ban-do$/);
  await snap(page, "02-map");

  await playChapter1(page, chapterShot(page, 1));
  await snap(page, "c1-map-after");
  await playChapter2(page, chapterShot(page, 2));
  await snap(page, "c2-map-after");
  await playChapter3(page, chapterShot(page, 3));
  await snap(page, "c3-map-after");

  await openTreasure(page, (name) => snap(page, `90-${name}`));
  await snap(page, "99-certificate");
});
