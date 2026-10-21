import { expect, type Page } from "@playwright/test";
import { CHAPTERS } from "../../src/content/chapters";
import { clot, clues, parts, answers } from "../../src/games/vuong-quoc-mau/content";
import {
  ANTIGEN_OPTIONS,
  DISPATCH_OPTIONS,
  INTRUSION_WHY,
  MEMORY_EVENTS,
  MEMORY_OPTIONS,
  VACCINE_CASE,
  VACCINE_REASON_OPTIONS,
} from "../../src/games/phao-dai-mien-dich/content";
import { FIXES, ROUTE } from "../../src/games/me-cung-trai-tim/content";

const NEXT = "Tiếp tục ➜";

/** Click a button by its accessible name (strings match exactly). */
const press = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).click();

/** Shared by the three chapters: map -> video (ended) -> briefing -> first level. */
async function enterChapter(page: Page, ch: (typeof CHAPTERS)[number]) {
  await page
    .getByRole("button", {
      name: new RegExp(`^Chương ${ch.order}: ${ch.mapName}`),
    })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: ch.name })).toBeVisible();
  await expect(page.locator("video")).toBeVisible();
  await page.evaluate(() => {
    const v = document.querySelector("video")!;
    if (Number.isFinite(v.duration)) {
      v.currentTime = v.duration;
    }
    v.dispatchEvent(new Event("ended"));
  });
  await press(page, /BƯỚC VÀO NHIỆM VỤ/);
  await press(page, /VƯỢT THỬ THÁCH/);
}

/** After the last level: the reward page, then back to the map. */
async function collectReward(page: Page, relicName: string) {
  await expect(page).toHaveURL(/\/phan-thuong$/);
  await expect(page.getByRole("heading", { level: 1, name: relicName })).toBeVisible();
  await press(page, /TRỞ VỀ BẢN ĐỒ/);
  await expect(page).toHaveURL(/\/ban-do$/);
}

async function levelDone(page: Page, next: RegExp) {
  await press(page, NEXT);
  await expect(page).toHaveURL(next);
}

export async function playChapter1(page: Page) {
  const ch = CHAPTERS[0];
  await enterChapter(page, ch);

  // 1. Giải mã tế bào
  await expect(page).toHaveURL(/nhiem-vu-1$/);
  for (const [i, c] of clues.entries()) {
    await page.getByRole("button", { name: new RegExp(parts[c.a][0]) }).click();
    await press(page, "Kiểm tra");
    if (i < clues.length - 1) await press(page, "Tiếp tục →");
  }
  await levelDone(page, /nhiem-vu-2$/);

  // 2. Nối mạch kiến thức
  for (const [target, part] of answers.entries()) {
    await press(page, new RegExp(`^${parts[part][1]} ${parts[part][0]}`));
    await press(page, new RegExp(`^Vị trí ${target + 1}\\b`));
  }
  await press(page, "Kiểm tra");
  await levelDone(page, /nhiem-vu-3$/);

  // 3. Vá thành mạch: pick the platelet once, tap the wound 4 times, then sort the clotting steps.
  await press(page, /^✨ Tiểu cầu/);
  for (let i = 0; i < 4; i++) await press(page, /^Vết thương/);
  await press(page, `Đưa lên: ${clot[0]}`);
  await press(page, `Đưa lên: ${clot[1]}`);
  await press(page, `Đưa lên: ${clot[1]}`);
  await press(page, "Kiểm tra");
  await levelDone(page, /phan-thuong$/);

  await collectReward(page, ch.relicName);
}

export async function playChapter2(page: Page) {
  const ch = CHAPTERS[1];
  await enterChapter(page, ch);

  // 1. Báo động xâm nhập: sample positions are random and every name is "Mẫu vật N", so the 3
  // bacteria are found by their green glyph (a decorative svg inside each sample button).
  await expect(page).toHaveURL(/nhiem-vu-1$/);
  const bacteria = page.locator('button[aria-label^="Mẫu vật"]').filter({
    has: page.locator('[fill="var(--lh-feedback-success)"], [stroke="var(--lh-feedback-success)"]'),
  });
  await expect(bacteria).toHaveCount(3);
  for (let i = 0; i < 3; i++) await bacteria.nth(i).click();
  await press(page, INTRUSION_WHY[0]);
  await levelDone(page, /nhiem-vu-2$/);

  // 2. Điều động bạch cầu: start at cell 22, eat 18, 13 and 6 through adjacent cells.
  for (const c of [17, 18, 12, 13, 11, 6]) await press(page, `Ô ${c + 1}`);
  await press(page, DISPATCH_OPTIONS[0]);
  await levelDone(page, /nhiem-vu-3$/);

  // 3. Giải mã kháng nguyên: round 2 is timed (15 s); the clicks below take well under a second.
  await page.getByRole("button", { name: /vị trí gắn hình TAM GIÁC$/ }).click();
  await expect(page.getByText(/Kháng nguyên B · HÌNH TRÒN/)).toBeVisible();
  await page.getByRole("button", { name: /vị trí gắn hình HÌNH TRÒN$/ }).click();
  await press(page, ANTIGEN_OPTIONS[0]);
  await levelDone(page, /nhiem-vu-4$/);

  // 4. Trí nhớ miễn dịch
  for (const id of [0, 1, 2, 3]) {
    await press(page, MEMORY_EVENTS.find((e) => e.id === id)!.text);
  }
  await press(page, MEMORY_OPTIONS[0]);
  await levelDone(page, /nhiem-vu-5$/);

  // 5. Lá chắn vaccine
  for (const i of [0, 2, 4]) {
    await page.getByRole("checkbox", { name: VACCINE_CASE.opts[i] }).check();
  }
  await press(page, /Trình bày kết luận hội đồng/);
  await press(page, VACCINE_REASON_OPTIONS[0]);
  await levelDone(page, /phan-thuong$/);

  await collectReward(page, ch.relicName);
}

export async function playChapter3(page: Page) {
  const ch = CHAPTERS[2];
  await enterChapter(page, ch);

  // 1. Bốn ngăn tim
  for (const n of ["Tâm nhĩ phải", "Tâm thất phải", "Tâm nhĩ trái", "Tâm thất trái"]) {
    await press(page, n);
  }
  await levelDone(page, /nhiem-vu-2$/);

  // 2. Hành trình vòng tuần hoàn
  for (const s of ROUTE) await press(page, s.to);
  await levelDone(page, /nhiem-vu-3$/);

  // 3. Sửa bản đồ
  for (const [i, f] of FIXES.entries()) {
    await page.getByRole("combobox", { name: `Sửa lỗi ${i + 1}` }).selectOption(f.right);
  }
  await levelDone(page, /phan-thuong$/);

  await collectReward(page, ch.relicName);
}

/** Map -> gate (match relics to roles) -> treasure chest -> certificate. */
export async function openTreasure(page: Page) {
  await press(page, /^Cửa ải cuối/);
  await expect(page).toHaveURL(/\/cua-ai-cuoi$/);
  for (const ch of CHAPTERS) {
    await press(page, new RegExp(ch.relicName));
    await press(page, new RegExp(ch.relicRole));
  }
  await press(page, "✨ MỞ CỔNG KHO BÁU");
  await expect(page).toHaveURL(/\/kho-bau$/);
  await press(page, "✨ MỞ KHO BÁU");
  await expect(page).toHaveURL(/\/giay-chung-nhan$/);
}
