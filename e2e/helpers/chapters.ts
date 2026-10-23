import { expect, type Page } from "@playwright/test";
import { CHAPTERS } from "../../src/content/chapters";
import { clot, clues, parts, answers } from "../../src/games/vuong-quoc-mau/content";
import { MEMORY_QUESTIONS, VACCINE_CASE } from "../../src/games/phao-dai-mien-dich/content";
import {
  HEART_CYCLE_S,
  HEART_LEAD_S,
  STATIONS,
  heartPhaseOffset,
} from "../../src/games/me-cung-trai-tim/content";

const NEXT = "Tiếp tục";

/**
 * Optional hook called at each guide-worthy moment (screen entered, level solved). The how-to-play
 * guide (`guide/`) passes one that takes screenshots; e2e tests leave it out.
 */
export type Shot = (name: string) => Promise<void>;
const noShot: Shot = async () => {};

/** Click a button by its accessible name (strings match exactly). */
const press = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).click();

/** Shared by the three chapters: map -> video (ended) -> briefing -> first level. */
async function enterChapter(page: Page, ch: (typeof CHAPTERS)[number], shot: Shot) {
  await page
    .getByRole("button", {
      name: new RegExp(`^Chương ${ch.order}: ${ch.mapName}`),
    })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: ch.name })).toBeVisible();
  await expect(page.locator("video")).toBeVisible();
  await shot("video");
  await page.evaluate(() => {
    const v = document.querySelector("video")!;
    if (Number.isFinite(v.duration)) {
      v.currentTime = v.duration;
    }
    v.dispatchEvent(new Event("ended"));
  });
  await shot("video-ended");
  await press(page, /BƯỚC VÀO NHIỆM VỤ/);
  await shot("brief");
  await press(page, /VƯỢT THỬ THÁCH/);
  await expect(page).toHaveURL(/nhiem-vu-1$/);
  await shot("level-1");
}

/** After the last level: the reward page, then back to the map. */
async function collectReward(page: Page, relicName: string, shot: Shot) {
  await expect(page).toHaveURL(/\/phan-thuong$/);
  await expect(page.getByRole("heading", { level: 1, name: relicName })).toBeVisible();
  await shot("reward");
  await press(page, /TRỞ VỀ BẢN ĐỒ/);
  await expect(page).toHaveURL(/\/ban-do$/);
}

async function levelDone(page: Page, next: RegExp, shot: Shot, level: number) {
  await shot(`level-${level}-done`);
  await press(page, NEXT);
  await expect(page).toHaveURL(next);
  if (!next.source.includes("phan-thuong")) await shot(`level-${level + 1}`);
}

export async function playChapter1(page: Page, shot: Shot = noShot) {
  const ch = CHAPTERS[0];
  await enterChapter(page, ch, shot);

  // 1. Giải mã tế bào
  await expect(page).toHaveURL(/nhiem-vu-1$/);
  for (const [i, c] of clues.entries()) {
    await page.getByRole("button", { name: new RegExp(parts[c.a].name) }).click();
    await press(page, "Kiểm tra");
    if (i < clues.length - 1) await press(page, "Tiếp tục");
  }
  await levelDone(page, /nhiem-vu-2$/, shot, 1);

  // 2. Nối mạch kiến thức
  for (const [target, part] of answers.entries()) {
    await press(page, new RegExp(`^${parts[part].name}`));
    await press(page, new RegExp(`^Vị trí ${target + 1}\\b`));
  }
  await press(page, "Kiểm tra");
  await levelDone(page, /nhiem-vu-3$/, shot, 2);

  // 3. Vá thành mạch: pick the platelet once, tap the wound 4 times, then sort the clotting steps.
  await press(page, /^Tiểu cầu/);
  for (let i = 0; i < 4; i++) await press(page, /^Vết thương/);
  await press(page, `Đưa lên: ${clot[0]}`);
  await press(page, `Đưa lên: ${clot[1]}`);
  await press(page, `Đưa lên: ${clot[1]}`);
  await press(page, "Kiểm tra");
  await levelDone(page, /phan-thuong$/, shot, 3);

  await collectReward(page, ch.relicName, shot);
}

export async function playChapter2(page: Page, shot: Shot = noShot) {
  const ch = CHAPTERS[1];
  await enterChapter(page, ch, shot);

  // 1. Báo động xâm nhập: sample positions are random and every name is "Mẫu vật N", so the 3
  // bacteria are found by their green glyph (a decorative svg inside each sample button).
  await expect(page).toHaveURL(/nhiem-vu-1$/);
  const bacteria = page.locator('button[aria-label^="Mẫu vật"]').filter({
    has: page.locator('[fill="var(--lh-feedback-success)"], [stroke="var(--lh-feedback-success)"]'),
  });
  await expect(bacteria).toHaveCount(3);
  for (let i = 0; i < 3; i++) await bacteria.nth(i).click();
  await levelDone(page, /nhiem-vu-2$/, shot, 1);

  // 2. Điều động bạch cầu: start at cell 22, eat 18, 13 and 6; the white cell steps into each eaten cell.
  for (const c of [17, 18, 13, 12, 11, 6]) await press(page, `Ô ${c + 1}`);
  await levelDone(page, /nhiem-vu-3$/, shot, 2);

  // 3. Giải mã kháng nguyên: each round is timed (15 s); the clicks below take well under a second.
  await page.getByRole("button", { name: /vùng gắn lõm hình tam giác$/ }).click();
  await expect(page.getByText(/Mẫu 2\/2/)).toBeVisible();
  await page.getByRole("button", { name: /vùng gắn lõm hình tròn$/ }).click();
  await levelDone(page, /nhiem-vu-4$/, shot, 3);

  // 4. Trí nhớ miễn dịch
  for (const q of MEMORY_QUESTIONS) await press(page, q.options[q.answer]);
  await levelDone(page, /nhiem-vu-5$/, shot, 4);

  // 5. Lá chắn vaccine
  for (const i of [0, 2, 4]) {
    await page.getByRole("checkbox", { name: VACCINE_CASE.opts[i] }).check();
  }
  await press(page, /Trình bày kết luận hội đồng/);
  await levelDone(page, /phan-thuong$/, shot, 5);

  await collectReward(page, ch.relicName, shot);
}

export async function playChapter3(page: Page, shot: Shot = noShot) {
  const ch = CHAPTERS[2];
  await enterChapter(page, ch, shot);

  // 1. Bốn ngăn tim
  for (const n of ["Ngăn số 1", "Ngăn số 2", "Ngăn số 3", "Ngăn số 4"]) {
    await press(page, n);
  }
  await levelDone(page, /nhiem-vu-2$/, shot, 1);

  // 2. Hành trình vòng tuần hoàn
  for (const s of [...STATIONS.slice(1), STATIONS[0]]) await press(page, s.name);
  await levelDone(page, /nhiem-vu-3$/, shot, 2);

  // 3. Đại giải cứu. Reduced motion keeps the floating gas bubbles still so they can be clicked.
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Each Chặng opens with an explainer card; the guide shoots the card and the stage behind it.
  let stage = 0;
  const letsPlay = async () => {
    stage++;
    await shot(`rescue-${stage}-intro`);
    await press(page, "Mình hiểu rồi, chơi thôi!");
    await shot(`rescue-${stage}`);
  };
  const first = (name: string) => page.getByRole("button", { name, exact: true }).first();
  // Chặng 1: two red cells, each breathe in → CO₂ out, O₂ in → breathe out.
  await letsPlay();
  for (let round = 0; round < 2; round++) {
    await press(page, /Hít vào/);
    for (let i = 0; i < 4; i++) {
      const co2 = first("CO₂ trong hồng cầu");
      await ((await co2.count()) ? co2 : first("O₂ trong phế nang")).click();
    }
    await press(page, /Thở ra/);
  }
  // Chặng 2: O₂ into each tissue, then the CO₂ it gives off into the blood.
  await letsPlay();
  for (const cell of [/^Tế bào cơ/, /^Tế bào não/, /^Tế bào da/]) {
    await first("O₂ trong hồng cầu").click();
    await press(page, cell);
    await first("CO₂ tế bào thải ra").click();
    // The red cell sits in the middle of the vessel; drop near its left end.
    await page
      .getByRole("button", { name: "Mạch máu", exact: true })
      .click({ position: { x: 24, y: 24 } });
  }
  // Chặng 3: start the track and press F / J as each block reaches the line (3 cycles).
  await letsPlay();
  await press(page, "Bắt đầu");
  await page.evaluate(
    ({ lead, cycle, offs }) => {
      for (let k = 0; k < 3; k++)
        for (const [key, off] of [
          ["f", offs.nhi],
          ["j", offs.that],
        ] as const)
          setTimeout(
            () => document.dispatchEvent(new KeyboardEvent("keydown", { key })),
            (lead + k * cycle + off) * 1000,
          );
    },
    {
      lead: HEART_LEAD_S,
      cycle: HEART_CYCLE_S,
      offs: { nhi: heartPhaseOffset("nhi"), that: heartPhaseOffset("that") },
    },
  );
  await expect(page.getByRole("button", { name: "Tiếp tục" })).toBeVisible({ timeout: 20000 });
  await page.emulateMedia({ reducedMotion: null });
  await levelDone(page, /phan-thuong$/, shot, 3);

  await collectReward(page, ch.relicName, shot);
}

/** Map -> gate (match relics to roles, then press the door) -> certificate. */
export async function openTreasure(page: Page, shot: Shot = noShot) {
  await press(page, /^Cửa ải cuối/);
  await expect(page).toHaveURL(/\/cua-ai-cuoi$/);
  await shot("gate");
  for (const ch of CHAPTERS) {
    await press(page, new RegExp(ch.mapRelicName, "i"));
    await press(page, new RegExp(ch.relicRole));
  }
  await shot("gate-matched");
  // The door opens and the certificate scroll spins out, then the page moves on by itself.
  await press(page, "Mở cánh cổng kho báu");
  await expect(page).toHaveURL(/\/giay-chung-nhan$/, { timeout: 10000 });
}
