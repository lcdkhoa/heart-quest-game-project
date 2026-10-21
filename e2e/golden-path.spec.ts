import { expect, test } from "@playwright/test";
import { openTreasure, playChapter1, playChapter2, playChapter3 } from "./helpers/chapters";

test("golden path: welcome -> 3 chapters -> gate -> treasure -> certificate PDF", async ({
  page,
}) => {
  test.setTimeout(180_000);

  await page.goto("/");
  await page.getByLabel(/Tên nhà thám hiểm/).fill("Nguyễn Văn An");
  await page.getByLabel(/Lớp/).fill("8A1");
  await page.getByRole("button", { name: /BẮT ĐẦU PHIÊU LƯU/ }).click();
  await expect(page).toHaveURL(/\/ban-do$/);
  await expect(page.getByText(/Xin chào Nguyễn Văn An!/)).toBeVisible();

  await playChapter1(page);
  await expect(page.getByRole("img", { name: "Tinh thể Máu: đã có" })).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText(
    "Đã mở khóa Pháo đài Miễn dịch!",
  );

  await playChapter2(page);
  await expect(page.getByRole("img", { name: "Lá chắn Bảo vệ: đã có" })).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText("Đã mở khóa Mê cung Trái tim!");

  await playChapter3(page);
  await expect(page.getByRole("img", { name: "Trái tim Năng lượng: đã có" })).toBeVisible();
  await expect(page.locator('[aria-live="polite"]')).toContainText(
    "Đủ ba bảo vật rồi! Vào Cửa ải cuối thôi!",
  );

  await openTreasure(page);

  // A flawless run scores raw == max in every chapter (100 each), so 300 / 300 and the top rank.
  const cert = page.locator("#certificate");
  await expect(cert.getByText("NGUYỄN VĂN AN")).toBeVisible();
  await expect(cert.getByText("300 / 300 điểm")).toBeVisible();
  await expect(cert.getByText("Huyền thoại Sự sống")).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /TẢI GIẤY CHỨNG NHẬN PDF/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("HongHongPhieuLuuKi_GiayChungNhan.pdf");
  const chunks: Buffer[] = [];
  for await (const c of await download.createReadStream()) chunks.push(c as Buffer);
  expect(Buffer.concat(chunks).subarray(0, 5).toString("latin1")).toBe("%PDF-");
});
