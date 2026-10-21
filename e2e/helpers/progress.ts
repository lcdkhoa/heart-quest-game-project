import type { Page } from "@playwright/test";

const STORAGE_KEY = "heart_quest_progress";
const T = "2026-10-20T08:00:00.000Z";

interface Level {
  raw: number;
  max: number;
  errors: number;
  hints: number;
  completedAt: string;
}

const chapter = (maxes: number[]) => ({
  videoWatchedAt: T,
  levels: Object.fromEntries(
    maxes.map((max, i): [string, Level] => [
      String(i + 1),
      { raw: max, max, errors: 0, hints: 0, completedAt: T },
    ]),
  ),
  clearedAt: T,
});

const emptyChapter = { videoWatchedAt: null, levels: {}, clearedAt: null };

/** A named player who has not played anything yet. */
export const playerOnly = () => ({
  player: { name: "Lan", className: "8A1" },
  chapters: {
    "vuong-quoc-mau": emptyChapter,
    "phao-dai-mien-dich": emptyChapter,
    "me-cung-trai-tim": emptyChapter,
  },
  gateSolvedAt: null,
  certificateIssuedAt: null,
});

/** Everything cleared with full marks and the certificate issued (matches progressSchema). */
export const completedProgress = () => ({
  player: { name: "Nguyễn Văn An", className: "8A1" },
  chapters: {
    "vuong-quoc-mau": chapter([40, 15, 20]),
    "phao-dai-mien-dich": chapter([100, 100, 100, 100, 100]),
    "me-cung-trai-tim": chapter([20, 50, 30]),
  },
  gateSolvedAt: T,
  certificateIssuedAt: T,
});

/** Writes progress before any page script runs (only when nothing is stored yet). */
export async function seedProgress(page: Page, progress: unknown) {
  await page.addInitScript(
    ([key, value]) => {
      if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(progress)] as const,
  );
}
