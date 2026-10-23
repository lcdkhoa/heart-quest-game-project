import path from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "@playwright/test";

const DIR = path.join(__dirname, "../docs/huong-dan");

/** Prints `docs/huong-dan/index.html` to the A4 PDF handed to the school (needs Google Fonts online). */
test("export the guide to PDF", async ({ page }) => {
  await page.goto(pathToFileURL(path.join(DIR, "index.html")).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: path.join(DIR, "huong-dan-choi.pdf"),
    preferCSSPageSize: true,
    printBackground: true,
  });
});
