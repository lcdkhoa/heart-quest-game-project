import { expect, test } from "@playwright/test";
import { playerOnly, seedProgress } from "./helpers/progress";

const playerWatchedChapter1 = {
  player: { name: "An", className: "8A1" },
  chapters: {
    "vuong-quoc-mau": {
      videoWatchedAt: "2026-10-20T08:00:00.000Z",
      levels: {},
      clearedAt: null,
      pendingMs: {},
    },
    "phao-dai-mien-dich": { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} },
    "me-cung-trai-tim": { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} },
  },
  gateSolvedAt: null,
  certificateIssuedAt: null,
  gateElapsedMs: 0,
  gatePendingMs: 0,
  clockCoveredUntil: 0,
};

const progressWithLevel1Done = {
  player: { name: "An", className: "8A1" },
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
    "phao-dai-mien-dich": { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} },
    "me-cung-trai-tim": { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} },
  },
  gateSolvedAt: null,
  certificateIssuedAt: null,
  gateElapsedMs: 0,
  gatePendingMs: 0,
  clockCoveredUntil: 0,
};

function parseClockSeconds(text: string): number {
  const parts = text
    .trim()
    .split(":")
    .map((p) => parseInt(p, 10));
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

test.describe("Race Clock and Video E2E", () => {
  test("a) AC-A8: reload during mission preserves accumulated time", async ({ page }) => {
    await page.clock.install();
    await seedProgress(page, playerWatchedChapter1);
    await page.goto("/vuong-quoc-mau/nhiem-vu-1");
    // Only advance the fake clock once the page has hydrated and the stage timer is live;
    // time run before that is never counted.
    await expect(page.getByRole("timer", { name: "Đồng hồ thi đua" })).toContainText("Đang chạy");
    const clockStart = await page.evaluate(() => Date.now());
    await page.clock.runFor(13_000);
    const clockValue = page.getByTestId("race-clock-value");
    await expect
      .poll(async () => parseClockSeconds((await clockValue.textContent()) ?? ""))
      .toBeGreaterThanOrEqual(12);
    const totalBefore = parseClockSeconds((await clockValue.textContent())!);

    await page.reload();
    await expect(page.getByTestId("race-clock-value")).toBeVisible();
    const clockAfter = await page.evaluate(() => Date.now());
    const hudAfter = await page.getByTestId("race-clock-value").textContent();
    const totalAfter = parseClockSeconds(hudAfter!);
    const elapsedRealSeconds = Math.ceil((clockAfter - clockStart) / 1000);

    expect(totalAfter).toBeGreaterThanOrEqual(totalBefore - 5);
    expect(totalAfter).toBeLessThanOrEqual(elapsedRealSeconds);
  });

  test("b) U3: replay completed mission does not accumulate time", async ({ page }) => {
    await page.clock.install();
    await seedProgress(page, progressWithLevel1Done);
    await page.goto("/vuong-quoc-mau/nhiem-vu-1");
    await expect(page.getByTestId("race-clock-value")).toHaveText("00:15");

    await page.clock.fastForward(60_000);

    // HUD remains unchanged
    await expect(page.getByTestId("race-clock-value")).toHaveText("00:15");

    // Stored elapsedMs for level 1 remains unchanged in localStorage
    const stored = await page.evaluate(() => {
      const raw = window.localStorage.getItem("heart_quest_progress");
      return raw ? JSON.parse(raw) : null;
    });
    expect(stored.chapters["vuong-quoc-mau"].levels["1"].elapsedMs).toBe(15000);
  });

  test("c) Video: ends -> end-card with focused CTA -> navigate to mission", async ({ page }) => {
    await seedProgress(page, playerOnly());
    await page.goto("/vuong-quoc-mau");
    await expect(page.locator("video")).toBeVisible();

    await page.evaluate(() => {
      const v = document.querySelector("video")!;
      if (Number.isFinite(v.duration)) {
        v.currentTime = v.duration;
      }
      v.dispatchEvent(new Event("timeupdate"));
      v.dispatchEvent(new Event("ended"));
    });

    // End-card visible
    const endcard = page.getByTestId("video-endcard");
    await expect(endcard).toBeVisible();

    // Exactly 1 CTA button named "BƯỚC VÀO NHIỆM VỤ" in DOM, and it is focused
    const ctaButton = page.getByRole("button", { name: "BƯỚC VÀO NHIỆM VỤ" });
    await expect(ctaButton).toHaveCount(1);
    await expect(ctaButton).toBeFocused();

    // Click CTA -> URL is /vuong-quoc-mau/nhiem-vu
    await ctaButton.click();
    await expect(page).toHaveURL(/\/vuong-quoc-mau\/nhiem-vu$/);
  });

  test("d) Video: replay on end-card -> time and progress match, end-card hidden, bottom CTA visible", async ({
    page,
  }) => {
    await seedProgress(page, playerOnly());
    await page.goto("/vuong-quoc-mau");
    await expect(page.locator("video")).toBeVisible();

    await page.evaluate(() => {
      const v = document.querySelector("video")!;
      if (Number.isFinite(v.duration)) {
        v.currentTime = v.duration;
      }
      v.dispatchEvent(new Event("timeupdate"));
      v.dispatchEvent(new Event("ended"));
    });

    const endcard = page.getByTestId("video-endcard");
    await expect(endcard).toBeVisible();

    // Click "Xem lại video" on end-card
    await page.getByRole("button", { name: "Xem lại video" }).click();

    // Wait 1 second
    await page.waitForTimeout(1000);

    // Assert: end-card is hidden
    await expect(endcard).toBeHidden();

    // Assert: bottom slot CTA button is visible and exactly 1 in DOM
    const ctaButton = page.getByRole("button", { name: "BƯỚC VÀO NHIỆM VỤ" });
    await expect(ctaButton).toBeVisible();
    await expect(ctaButton).toHaveCount(1);

    // Assert: time label and progress bar match (time displays 00:0x when aria-valuenow of progress < 10)
    const progressBar = page.getByLabel("Tiến độ video");
    await expect(progressBar).toBeVisible();
    const valuenowStr = await progressBar.getAttribute("aria-valuenow");
    const valuenow = parseFloat(valuenowStr ?? "0");

    const timeLabel = page.getByText(/^\d{2}:\d{2} \/ /);
    await expect(timeLabel).toBeVisible();
    const timeText = (await timeLabel.textContent()) ?? "";

    if (valuenow < 10) {
      expect(timeText).toMatch(/^00:0\d \/ /);
    }
  });
});
