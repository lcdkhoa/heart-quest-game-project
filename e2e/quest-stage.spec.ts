import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";
import { CHAPTERS } from "../src/content/chapters";
import {
  allChaptersClearedProgress,
  chapter1ClearedProgress,
  completedProgress,
  playerOnly,
  seedMapSeen,
  seedProgress,
} from "./helpers/progress";

// Quest stage acceptance (docs/specs/2026-10-23-quest-stage-design.md §6, AC1 to AC8; AC9 is the rest of e2e/).
// Viewports: laptop web area 1366x600, phone 375x812 (touch), tablet 810x1080.

const VIEWPORTS = [
  { name: "laptop", width: 1366, height: 600, touch: false },
  { name: "mobile", width: 375, height: 812, touch: true },
  { name: "tablet", width: 810, height: 1080, touch: false },
] as const;

const backdrop = (page: Page) => page.getByTestId("scene-backdrop");

/** Waits for the page column and for the backdrop to settle on `scene` (or none). */
async function ready(page: Page, scene: string) {
  // Not every screen has an h1 (the chapter brief starts at h3), so wait for the page column instead.
  await expect(page.locator("[data-tier]").first()).toBeVisible();
  await expect(backdrop(page)).toHaveAttribute("data-scene", scene);
}

async function noHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

/**
 * Every ancestor of a `position: fixed` element must leave the viewport as its containing
 * block (spec §1): transform, filter, backdrop-filter, perspective, will-change, contain, isolation.
 */
async function ancestorsKeepFixedViewport(page: Page, selector: string) {
  const offenders = await page.evaluate((sel) => {
    const out: string[] = [];
    const el = document.querySelector(sel);
    if (!el) return ["not found: " + sel];
    for (let n = el.parentElement; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const bad: string[] = [];
      if (cs.transform !== "none") bad.push("transform");
      if (cs.translate !== "none") bad.push("translate");
      if (cs.rotate !== "none") bad.push("rotate");
      if (cs.scale !== "none") bad.push("scale");
      if (cs.filter !== "none") bad.push("filter");
      if (cs.backdropFilter !== "none") bad.push("backdrop-filter");
      if (cs.perspective !== "none") bad.push("perspective");
      if (/transform|filter|perspective/.test(cs.willChange)) bad.push("will-change");
      if (/paint|layout|strict|content/.test(cs.contain)) bad.push("contain");
      if (cs.isolation !== "auto") bad.push("isolation");
      if (bad.length) out.push(`${n.tagName.toLowerCase()}.${n.className}: ${bad.join(",")}`);
    }
    return out;
  }, selector);
  expect(offenders, `ancestors of ${selector}`).toEqual([]);
}

/**
 * axe cannot resolve the background of text that sits on the painted scene (it reports
 * `color-contrast` as "incomplete"), so measure the real pixels: hide the text, screenshot, and for
 * every visible text run compare its colour with the darkest and brightest background pixels
 * behind it (2nd/98th percentile). WCAG AA: 4.5:1, or 3:1 for large text (>= 24px, or >= 18.66px bold).
 */
async function textContrastFailures(page: Page) {
  const runs = await page.evaluate(() => {
    const out: {
      text: string;
      color: [number, number, number, number];
      large: boolean;
      rects: { x: number; y: number; w: number; h: number }[];
    }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = (n.textContent ?? "").trim();
      const el = n.parentElement;
      if (!text || !el || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      if (el.closest("[aria-hidden='true']") || el.closest("canvas")) continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 2 || box.height <= 2) continue; // visually hidden (screen reader only) text
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()]
        .filter((r) => r.width > 1 && r.height > 1)
        .filter((r) => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth)
        .map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height }));
      if (!rects.length) continue;
      // Skip text that is scrolled under something else (a sticky HUD): it is not what the reader sees.
      const mid = rects[0];
      const hit = document.elementFromPoint(mid.x + mid.w / 2, mid.y + mid.h / 2);
      if (!hit || !(el.contains(hit) || hit.contains(el))) continue;
      const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(cs.color);
      if (!m) continue;
      let alpha = m[4] === undefined ? 1 : Number(m[4]);
      for (let a: Element | null = el; a; a = a.parentElement)
        alpha *= Number(getComputedStyle(a).opacity);
      const px = parseFloat(cs.fontSize);
      const bold = Number(cs.fontWeight) >= 700;
      out.push({
        text: text.slice(0, 40),
        color: [Number(m[1]), Number(m[2]), Number(m[3]), alpha],
        large: px >= 24 || (px >= 18.66 && bold),
        rects,
      });
    }
    return out;
  });

  const style = await page.addStyleTag({
    content:
      "*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}",
  });
  const shot = (await page.screenshot()).toString("base64");
  await style.evaluate((el) => (el as HTMLElement).remove());

  return page.evaluate(
    async ({ shot, runs }) => {
      const bmp = await createImageBitmap(
        await (await fetch(`data:image/png;base64,${shot}`)).blob(),
      );
      const cv = document.createElement("canvas");
      cv.width = bmp.width;
      cv.height = bmp.height;
      const ctx = cv.getContext("2d")!;
      ctx.drawImage(bmp, 0, 0);
      const k = bmp.width / innerWidth;
      const lin = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const lum = (r: number, g: number, b: number) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const failures: string[] = [];
      for (const run of runs) {
        const ls: number[] = [];
        const px: [number, number, number][] = [];
        for (const r of run.rects) {
          // The line box can reach past the glyphs into a chip's border: sample its middle 60% only.
          const x0 = Math.max(0, Math.floor(r.x * k));
          const y0 = Math.max(0, Math.floor((r.y + r.h * 0.2) * k));
          const w = Math.min(cv.width - x0, Math.ceil(r.w * k));
          const h = Math.min(cv.height - y0, Math.ceil(r.h * 0.6 * k));
          if (w < 1 || h < 1) continue;
          const d = ctx.getImageData(x0, y0, w, h).data;
          for (let i = 0; i < d.length; i += 4) {
            ls.push(lum(d[i], d[i + 1], d[i + 2]));
            px.push([d[i], d[i + 1], d[i + 2]]);
          }
        }
        if (!ls.length) continue;
        const sorted = [...ls].sort((a, b) => a - b);
        const lo = sorted[Math.floor(sorted.length * 0.02)];
        const hi = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.98))];
        // Blend the (possibly translucent) text colour over each extreme background.
        const ratio = (bgL: number) => {
          const a = run.color[3];
          const bg = Math.round(Math.cbrt(bgL) * 255); // only used to blend translucent text; exact for opaque
          const tr = [0, 1, 2].map((i) => run.color[i] * a + bg * (1 - a));
          const tl = lum(tr[0], tr[1], tr[2]);
          const [x, y] = tl > bgL ? [tl, bgL] : [bgL, tl];
          return (x + 0.05) / (y + 0.05);
        };
        const worst = Math.min(ratio(lo), ratio(hi));
        const need = run.large ? 3 : 4.5;
        const hex = (l: number) => Math.round(Math.cbrt(l) * 255);
        if (worst < need) {
          failures.push(
            `${worst.toFixed(2)}:1 < ${need} "${run.text}" text rgb(${run.color.slice(0, 3)}) a=${run.color[3]} bg gray ${hex(lo)}..${hex(hi)}`,
          );
        }
      }
      return failures;
    },
    { shot, runs },
  );
}

// ---------------------------------------------------------------------------------------
// AC1, AC2, AC6, AC7: the chapter screens on the shared stage
// ---------------------------------------------------------------------------------------

for (const vp of VIEWPORTS) {
  test.describe(`stage at ${vp.name} ${vp.width}x${vp.height}`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: vp.touch,
      isMobile: vp.touch,
    });

    test.beforeEach(async ({ page }) => {
      await seedProgress(page, allChaptersClearedProgress());
      await seedMapSeen(page, 3);
    });

    test("no horizontal scroll on /ban-do and every chapter screen (AC1, AC9)", async ({
      page,
    }) => {
      await page.goto("/ban-do");
      await ready(page, "bien-huyet-tuong");
      await noHorizontalScroll(page);
      for (const ch of CHAPTERS) {
        for (const path of [
          `/${ch.slug}`,
          `/${ch.slug}/nhiem-vu`,
          `/${ch.slug}/nhiem-vu-1`,
          `/${ch.slug}/phan-thuong`,
        ]) {
          await page.goto(path);
          await ready(page, ch.slug);
          await noHorizontalScroll(page);
        }
      }
    });

    test("level routes use the calm veil, the other chapter screens the moment veil (AC2)", async ({
      page,
    }) => {
      const ch = CHAPTERS[0];
      await page.goto(`/${ch.slug}/nhiem-vu-1`);
      await ready(page, ch.slug);
      await expect(backdrop(page)).toHaveAttribute("data-veil", "calm");
      await expect(page.getByTestId("scene-veil")).toHaveCSS(
        "background-color",
        "rgba(250, 247, 242, 0.72)",
      );
      await page.goto(`/${ch.slug}/nhiem-vu`);
      await ready(page, ch.slug);
      await expect(backdrop(page)).toHaveAttribute("data-veil", "moment");
      await expect(page.getByTestId("scene-veil")).toHaveCSS(
        "background-color",
        "rgba(250, 247, 242, 0.18)",
      );
    });

    test("HUD is sticky from md up and static below (spec O1)", async ({ page }) => {
      await page.goto("/vuong-quoc-mau/nhiem-vu-1");
      await ready(page, "vuong-quoc-mau");
      await expect(page.locator("header").first()).toHaveCSS(
        "position",
        vp.width >= 900 ? "sticky" : "static",
      );
    });

    test("level: leaving asks first and the HUD has no map button (AC6)", async ({ page }) => {
      await page.goto("/vuong-quoc-mau/nhiem-vu-1");
      await ready(page, "vuong-quoc-mau");
      const hudMap = page.locator("header").first().getByRole("button", { name: "Bản đồ" });
      await expect(hudMap).toHaveCount(0);
      await page.getByRole("button", { name: "Trở về bản đồ" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.getByText("Thoát nhiệm vụ?")).toBeVisible();
      await expect(page).toHaveURL(/\/vuong-quoc-mau\/nhiem-vu-1$/);
      await page.getByRole("button", { name: "Ở lại" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);

      await page.goto("/ban-do");
      await ready(page, "bien-huyet-tuong");
      await expect(
        page.locator("header").first().getByRole("button", { name: "Bản đồ" }),
      ).toHaveCount(0);
    });
  });
}

test.describe("AC1 at 1366x600", () => {
  test.use({ viewport: { width: 1366, height: 600 } });

  test.beforeEach(async ({ page }) => {
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
  });

  /** The first control a child presses on level 1 of each chapter. */
  const PRIMARY = [
    { slug: "vuong-quoc-mau", name: "Kiểm tra", whole: true },
    { slug: "phao-dai-mien-dich", name: "Mẫu vật 1", whole: true },
    // T15: the heart picture is sized to the viewport height, so the whole chamber is on screen.
    { slug: "me-cung-trai-tim", name: "Ngăn số 1", whole: true },
  ] as const;

  for (const ch of CHAPTERS) {
    for (const [label, path] of [
      ["video", `/${ch.slug}`],
      ["brief", `/${ch.slug}/nhiem-vu`],
      ["level 1", `/${ch.slug}/nhiem-vu-1`],
      ["reward", `/${ch.slug}/phan-thuong`],
    ] as const) {
      test(`${ch.slug} ${label}: HUD <= 64px, gap <= 24px, edges aligned`, async ({ page }) => {
        await page.goto(path);
        await ready(page, ch.slug);
        const m = await page.evaluate(() => {
          const hud = document.querySelector("header > div")!.getBoundingClientRect();
          const frame = document.querySelector("[data-tier]")!;
          const f = frame.getBoundingClientRect();
          const first = frame.firstElementChild!.getBoundingClientRect();
          return {
            hudHeight: hud.height,
            hudLeft: hud.left,
            hudWidth: hud.width,
            frameLeft: f.left,
            gap: first.top - hud.bottom,
            scrollY: window.scrollY,
          };
        });
        console.log(
          `[AC1] ${ch.slug} ${label}: hud=${m.hudHeight}px gap=${m.gap}px left=${m.hudLeft} frame=${m.frameLeft} width=${m.hudWidth}`,
        );
        expect(m.scrollY).toBe(0);
        expect(m.hudHeight).toBeLessThanOrEqual(64);
        expect(m.gap).toBeLessThanOrEqual(24);
        expect(Math.abs(m.hudLeft - m.frameLeft)).toBeLessThanOrEqual(1);
        await noHorizontalScroll(page);
      });
    }
  }

  for (const p of PRIMARY) {
    test(`${p.slug} level 1: primary action is on screen without scrolling`, async ({ page }) => {
      await page.goto(`/${p.slug}/nhiem-vu-1`);
      await ready(page, p.slug);
      await page.getByRole("button", { name: p.name, exact: true }).waitFor();
      const box = await page.getByRole("button", { name: p.name, exact: true }).boundingBox();
      console.log(
        `[AC1] ${p.slug} level 1 "${p.name}": top=${box?.y} bottom=${box && box.y + box.height}`,
      );
      expect(box).not.toBeNull();
      const visible = p.whole ? box!.height : Math.min(box!.height, 44);
      expect(box!.y + visible).toBeLessThanOrEqual(600);
    });
  }
});

test.describe("T15 heart fits the viewport (chapter 3 level 1)", () => {
  const CHAMBER_NAMES = ["Ngăn số 1", "Ngăn số 2", "Ngăn số 3", "Ngăn số 4"];
  const heart = (page: Page) => page.getByRole("group", { name: /Hình trái tim/ });

  async function openLevel(page: Page) {
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
    await page.goto("/me-cung-trai-tim/nhiem-vu-1");
    await ready(page, "me-cung-trai-tim");
    await page.getByRole("button", { name: "Ngăn số 1", exact: true }).waitFor();
  }

  test.describe("at 1366x600", () => {
    test.use({ viewport: { width: 1366, height: 600 } });

    test("whole heart and every chamber are on screen without scrolling, each >= 44px", async ({
      page,
    }) => {
      await openLevel(page);
      const heartBox = await heart(page).boundingBox();
      expect(heartBox).not.toBeNull();
      console.log(`[T15] heart 1366x600: ${JSON.stringify(heartBox)}`);
      expect(heartBox!.y + heartBox!.height).toBeLessThanOrEqual(600);
      for (const name of CHAMBER_NAMES) {
        const box = await page.getByRole("button", { name, exact: true }).boundingBox();
        console.log(`[T15] ${name}: ${JSON.stringify(box)}`);
        expect(box).not.toBeNull();
        expect(box!.y + box!.height).toBeLessThanOrEqual(600);
        expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await noHorizontalScroll(page);
    });
  });

  // Sizes measured at HEAD ae2e932 before T15: the cap must not change tall screens or portrait phones.
  for (const vp of [
    { name: "phone", width: 375, height: 812, touch: true, w: 281, h: 344.8 },
    { name: "tablet", width: 810, height: 1080, touch: false, w: 452, h: 554.6 },
  ]) {
    test.describe(`at ${vp.name} ${vp.width}x${vp.height}`, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      });

      test("heart size is unchanged from before T15", async ({ page }) => {
        await openLevel(page);
        const box = await heart(page).boundingBox();
        expect(box).not.toBeNull();
        expect(Math.abs(box!.width - vp.w)).toBeLessThanOrEqual(1);
        expect(Math.abs(box!.height - vp.h)).toBeLessThanOrEqual(1);
      });
    });
  }
});

// ---------------------------------------------------------------------------------------
// AC3: no art of a locked scene is requested
// ---------------------------------------------------------------------------------------

test.describe("AC3 locked scenes", () => {
  const LOCKED = [
    { path: "/phao-dai-mien-dich", forbidden: ["phao-dai-mien-dich-ngang"] },
    { path: "/me-cung-trai-tim/nhiem-vu-1", forbidden: ["me-cung-trai-tim-ngang"] },
    { path: "/cua-ai-cuoi", forbidden: ["cua-ai-cuoi-ngang"] },
    // /kho-bau redirects to the gate and then to the map: neither S4 nor S5 may be fetched.
    { path: "/kho-bau", forbidden: ["kho-bau-ngang", "cua-ai-cuoi-ngang"] },
  ];

  for (const { path, forbidden } of LOCKED) {
    test(`${path} redirects and never requests ${forbidden.join(", ")}`, async ({ page }) => {
      const requested: string[] = [];
      page.on("request", (r) => {
        if (r.url().includes("/images/scenes/")) requested.push(decodeURIComponent(r.url()));
      });
      await seedProgress(page, playerOnly());
      await page.goto(path);
      await expect(page).toHaveURL(/\/ban-do$/);
      await ready(page, "bien-huyet-tuong");
      // Positive control: the allowed map scene is requested by the same listener.
      await expect
        .poll(() => requested.some((u) => u.includes("bien-huyet-tuong-ngang")))
        .toBe(true);
      for (const f of forbidden) {
        expect(
          requested.filter((u) => u.includes(f)),
          `requests for ${f}`,
        ).toEqual([]);
      }
    });
  }

  test("no player: the welcome page redirect requests no scene at all", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/images/scenes/")) requested.push(r.url());
    });
    await page.goto("/vuong-quoc-mau");
    await expect(page).toHaveURL(/\/$/);
    await expect(backdrop(page)).toHaveAttribute("data-scene", "none");
    await page.waitForLoadState("networkidle");
    expect(requested).toEqual([]);
  });

  test("a locked scene never shows even for a frame (backdrop stays empty before redirect)", async ({
    page,
  }) => {
    await seedProgress(page, chapter1ClearedProgress());
    const seen = new Set<string>();
    await page.exposeFunction("__sceneSeen", (s: string) => seen.add(s));
    await page.addInitScript(() => {
      const record = () => {
        const el = document.querySelector("[data-testid='scene-backdrop']");
        if (el)
          (window as never as { __sceneSeen: (s: string) => void }).__sceneSeen(
            el.getAttribute("data-scene") ?? "",
          );
      };
      new MutationObserver(record).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ["data-scene"],
        childList: true,
      });
    });
    await page.goto("/me-cung-trai-tim"); // chapter 3 is locked (chapter 2 not cleared)
    await expect(page).toHaveURL(/\/ban-do$/);
    await ready(page, "bien-huyet-tuong");
    expect(seen.has("me-cung-trai-tim")).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------
// AC4: reduced motion
// ---------------------------------------------------------------------------------------

test.describe("AC4 scene change", () => {
  test.use({ viewport: { width: 1366, height: 600 } });

  async function watchLayers(page: Page) {
    await page.addInitScript(() => {
      (window as never as { __maxLayers: number }).__maxLayers = 0;
      new MutationObserver(() => {
        const n = document.querySelectorAll("[data-scene-layer]").length;
        const w = window as never as { __maxLayers: number };
        if (n > w.__maxLayers) w.__maxLayers = n;
      }).observe(document, { subtree: true, childList: true });
    });
  }
  const maxLayers = (page: Page) =>
    page.evaluate(() => (window as never as { __maxLayers: number }).__maxLayers);

  async function mapToChapter1(page: Page) {
    await page.goto("/ban-do");
    await ready(page, "bien-huyet-tuong");
    await page.getByRole("button", { name: /^Chương 1: Vương quốc Máu/ }).click();
    await expect(page).toHaveURL(/\/vuong-quoc-mau$/);
    await expect(backdrop(page)).toHaveAttribute("data-scene", "vuong-quoc-mau");
  }

  test("reduced motion: instant swap and 0s transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
    await watchLayers(page);
    await mapToChapter1(page);
    await expect(page.locator("[data-scene-layer]")).toHaveCount(1);
    expect(await maxLayers(page)).toBe(1);
    for (const sel of ["[data-scene-layer]", "[data-testid='scene-veil']"]) {
      const durations = await page
        .locator(sel)
        .first()
        .evaluate((el) => getComputedStyle(el).transitionDuration);
      expect(
        durations.split(",").every((d) => d.trim() === "0s"),
        `${sel}: ${durations}`,
      ).toBe(true);
    }
    await expect(page.locator("[data-scene-layer]").first()).toHaveCSS("animation-name", "none");
  });

  test("normal motion: 320 ms cross-fade, old layer kept underneath until it ends", async ({
    page,
  }) => {
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
    await watchLayers(page);
    await mapToChapter1(page);
    expect(await maxLayers(page)).toBe(2);
    await expect(page.locator("[data-scene-layer]")).toHaveCount(1);
    const durations = await page
      .locator("[data-testid='scene-veil']")
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(durations).toContain("0.32s");
  });
});

// ---------------------------------------------------------------------------------------
// AC5: the gate drag, sparks and confetti with a fixed backdrop and a scrolled page
// ---------------------------------------------------------------------------------------

test.describe("AC5 gate", () => {
  for (const vp of VIEWPORTS) {
    for (const input of vp.touch ? (["mouse", "touch"] as const) : (["mouse"] as const)) {
      test.describe(`${vp.name} ${input}`, () => {
        test.use({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: vp.touch,
          isMobile: vp.touch,
        });

        test("drag each relic onto its lock after scrolling, sparks land on the lock", async ({
          page,
        }) => {
          await seedProgress(page, allChaptersClearedProgress());
          await seedMapSeen(page, 3);
          await page.goto("/cua-ai-cuoi");
          await ready(page, "cua-ai-cuoi");
          await ancestorsKeepFixedViewport(page, "canvas");
          await ancestorsKeepFixedViewport(page, "[data-testid='scene-backdrop']");

          const canvas = page.locator("canvas").first();
          const cbox = await canvas.boundingBox();
          expect(cbox).not.toBeNull();
          expect(Math.round(cbox!.x)).toBe(0);
          expect(Math.round(cbox!.y)).toBe(0);
          expect(Math.round(cbox!.width)).toBe(vp.width);

          const cdp = input === "touch" ? await page.context().newCDPSession(page) : null;

          for (const [i, ch] of CHAPTERS.entries()) {
            const relic = page.getByRole("button", { name: new RegExp(ch.mapRelicName, "i") });
            const lock = page.locator(`[data-testid='lock'][data-lock='${i}']`);

            // Scroll so that the lock and the relic tray are both on screen, away from scrollY = 0.
            await lock.scrollIntoViewIfNeeded();
            await page.evaluate(
              ([rSel, lSel]) => {
                const r = document.querySelector(rSel)!.getBoundingClientRect();
                const l = document.querySelector(lSel)!.getBoundingClientRect();
                const top = Math.min(r.top, l.top);
                const bottom = Math.max(r.bottom, l.bottom);
                // Keep both in view when they fit, otherwise show the lock row at the top.
                if (bottom - top <= window.innerHeight - 24) window.scrollBy(0, top - 12);
              },
              [
                `[aria-label='Túi bảo vật'] button:nth-of-type(${i + 1})`,
                `[data-lock='${i}']`,
              ] as const,
            );
            const rBox = (await relic.boundingBox())!;
            const lBox = (await lock.boundingBox())!;
            expect(rBox.y + rBox.height, "relic on screen").toBeLessThanOrEqual(vp.height);
            expect(lBox.y, "lock on screen").toBeGreaterThanOrEqual(0);
            expect(lBox.y + lBox.height, "lock on screen").toBeLessThanOrEqual(vp.height);
            if (i === 0) expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

            // The previous lock's sparks, and the dust the pointer sheds over the door while dragging,
            // must have faded so only this drop paints the canvas.
            const waitCanvasEmpty = () =>
              canvas.evaluate(async (cv) => {
                const el = cv as HTMLCanvasElement;
                const ctx = el.getContext("2d")!;
                const t0 = performance.now();
                while (performance.now() - t0 < 4000) {
                  const d = ctx.getImageData(0, 0, el.width, el.height).data;
                  let any = false;
                  for (let k = 3; k < d.length; k += 16) if (d[k] > 0) any = true;
                  if (!any) return;
                  await new Promise((r) => requestAnimationFrame(r));
                }
              });
            await waitCanvasEmpty();

            const from = { x: rBox.x + rBox.width / 2, y: rBox.y + rBox.height / 2 };
            const to = { x: lBox.x + lBox.width / 2, y: lBox.y + lBox.height / 2 };
            const path = Array.from({ length: 10 }, (_, k) => ({
              x: from.x + ((to.x - from.x) * (k + 1)) / 10,
              y: from.y + ((to.y - from.y) * (k + 1)) / 10,
            }));
            const socketSel = `[data-lock='${i}'] span[aria-hidden]:nth-of-type(2)`;
            const sBox = (await page.locator(socketSel).boundingBox())!;
            const before = { x: sBox.x + sBox.width / 2, y: sBox.y + sBox.height / 2 };

            if (cdp) {
              const pt = (p: { x: number; y: number }) => [{ x: p.x, y: p.y, id: 1 }];
              await cdp.send("Input.dispatchTouchEvent", {
                type: "touchStart",
                touchPoints: pt(from),
              });
              for (const p of path) {
                await cdp.send("Input.dispatchTouchEvent", {
                  type: "touchMove",
                  touchPoints: pt(p),
                });
              }
            } else {
              await page.mouse.move(from.x, from.y);
              await page.mouse.down();
              for (const p of path) await page.mouse.move(p.x, p.y);
            }

            await waitCanvasEmpty();
            // Sparks are painted on the fixed canvas around the (scrolled) lock socket. The sampler is
            // installed in the page and confirmed running BEFORE the pointer is released (a bare
            // locator.evaluate resolves the element asynchronously, so the drop could otherwise land
            // first). It measures the burst at birth: only pixels that were not lit in the previous frame
            // count, so the fairy dust the pointer sheds over the ready door (a few sparks per frame,
            // which can appear before the burst once the layout shifts under the pointer) is ignored,
            // and the burst is the first frame that lights a large number of new pixels. The best frame
            // of its first 100 ms is kept, before the sparks fan out and fall.
            // Dropping the last relic removes the tray; the shorter page can clamp the scroll and move
            // the lock row, so the burst is anchored to wherever the socket was since before the drop.
            const started = canvas.evaluate(
              (cv, arg) => {
                const el = cv as HTMLCanvasElement;
                const ctx = el.getContext("2d")!;
                const run = async () => {
                  const t0 = performance.now();
                  let first = 0;
                  let prev: Uint8Array | null = null;
                  const seen: { x: number; y: number }[] = [{ ...arg.before }];
                  let best = { n: 0, off: Infinity, before: Infinity, now: Infinity };
                  while (performance.now() - t0 < 8000) {
                    const w = el.width;
                    const h = el.height;
                    const data = ctx.getImageData(0, 0, w, h).data;
                    const k = w / window.innerWidth;
                    const lit = new Uint8Array(Math.ceil(w / 2) * Math.ceil(h / 2));
                    let n = 0;
                    let sx = 0;
                    let sy = 0;
                    for (let y = 0, i = 0; y < h; y += 2) {
                      for (let x = 0; x < w; x += 2, i++) {
                        if (data[(y * w + x) * 4 + 3] > 40) {
                          lit[i] = 1;
                          if (prev && !prev[i]) {
                            n++;
                            sx += x / k;
                            sy += y / k;
                          }
                        }
                      }
                    }
                    prev = lit;
                    const r = document.querySelector(arg.sel)!.getBoundingClientRect();
                    seen.push({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
                    if (n > 40) {
                      first ||= performance.now();
                      const dBefore = Math.hypot(sx / n - arg.before.x, sy / n - arg.before.y);
                      const dNow = Math.hypot(sx / n - seen.at(-1)!.x, sy / n - seen.at(-1)!.y);
                      // The burst is anchored to the socket as it was when the flight started, so any
                      // position the socket held since before the drop is a valid anchor.
                      const off = Math.min(
                        ...seen.map((q) => Math.hypot(sx / n - q.x, sy / n - q.y)),
                      );
                      if (off < best.off) best = { n, off, before: dBefore, now: dNow };
                    }
                    if (first && performance.now() - first > 100) break;
                    await new Promise((r) => requestAnimationFrame(r));
                  }
                  return best;
                };
                (window as unknown as { __gateSpark: Promise<unknown> }).__gateSpark = run();
              },
              { sel: socketSel, before },
            );
            await started;
            if (cdp) {
              await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
            } else {
              await page.mouse.up();
            }
            await expect(lock).toHaveAttribute("data-state", "open");
            const spread = await page.evaluate(
              () =>
                (
                  window as unknown as {
                    __gateSpark: Promise<{ n: number; off: number; before: number; now: number }>;
                  }
                ).__gateSpark,
            );
            console.log(
              `[AC5] ${vp.name}/${input} lock ${i}: spark px=${spread.n}, best offset from the socket=${spread.off.toFixed(0)}px (before drop ${spread.before.toFixed(0)}, after layout ${spread.now.toFixed(0)})`,
            );
            expect(spread.n).toBeGreaterThan(40);
            // Measured at birth the offset is a few px; a burst anchored to the wrong frame (scroll
            // offset) misses by 130px or more.
            expect(spread.off).toBeLessThan(60);
          }

          // Door: the confetti layer is fixed to the viewport even though the page is scrolled.
          await page.getByRole("button", { name: "Mở cánh cổng kho báu" }).scrollIntoViewIfNeeded();
          await page.getByRole("button", { name: "Mở cánh cổng kho báu" }).click();
          await expect(page.locator("[data-confetti]").first()).toBeAttached();
          const layer = await page.evaluate(() => {
            const r = document
              .querySelector("[data-confetti]")!
              .parentElement!.getBoundingClientRect();
            return { x: r.x, y: r.y, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight };
          });
          expect(layer).toEqual({
            x: 0,
            y: 0,
            w: layer.vw,
            h: layer.vh,
            vw: layer.vw,
            vh: layer.vh,
          });
          await ancestorsKeepFixedViewport(page, "[data-confetti]");
          await expect(page).toHaveURL(/\/giay-chung-nhan$/, { timeout: 10000 });
        });
      });
    }
  }
});

// ---------------------------------------------------------------------------------------
// AC7: phone
// ---------------------------------------------------------------------------------------

test.describe("AC7 phone 375x812", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("HUD is in the flow, clears the level content and has 44px targets", async ({ page }) => {
    await seedProgress(page, allChaptersClearedProgress());
    await seedMapSeen(page, 3);
    await page.goto("/vuong-quoc-mau/nhiem-vu-1");
    await ready(page, "vuong-quoc-mau");

    const m = await page.evaluate(() => {
      const hud = document.querySelector("header > div")!.getBoundingClientRect();
      const back = [...document.querySelectorAll("button")].find((b) =>
        /Trở về bản đồ/.test(b.textContent ?? ""),
      )!;
      const h1 = document.querySelector("h1")!.getBoundingClientRect();
      // Only buttons that are on screen: the sound switches are hidden below md (spec O20).
      const targets = [...document.querySelectorAll("header button, footer button")]
        .map((b) => {
          const r = b.getBoundingClientRect();
          return { name: b.getAttribute("aria-label") ?? b.textContent, w: r.width, h: r.height };
        })
        .filter((t) => t.w > 0 && t.h > 0);
      return {
        hudBottom: hud.bottom,
        backTop: back.getBoundingClientRect().top,
        h1Top: h1.top,
        targets,
      };
    });
    expect(m.hudBottom).toBeLessThanOrEqual(m.backTop);
    expect(m.hudBottom).toBeLessThanOrEqual(m.h1Top);
    for (const t of m.targets) {
      expect(t.h, `${t.name} height`).toBeGreaterThanOrEqual(44);
      expect(t.w, `${t.name} width`).toBeGreaterThanOrEqual(44);
    }

    // After scrolling to the answer buttons nothing sticky sits on top of them.
    const check = page.getByRole("button", { name: "Kiểm tra", exact: true });
    await check.scrollIntoViewIfNeeded();
    const box = (await check.boundingBox())!;
    const topEl = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.textContent ?? null,
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    expect(topEl).toBe("Kiểm tra");
  });

  // Spec O20: compact phone HUD (tagline hidden, sound in the profile dialog, icon-only buttons, truncated name).
  for (const width of [375, 360]) {
    for (const path of ["/vuong-quoc-mau/nhiem-vu-1", "/cua-ai-cuoi", "/ban-do"]) {
      test(`O20: HUD is <= 2 rows and <= 104px at ${width}px on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 812 });
        const LONG_NAME = "Khoa Lê Châu Đăng";
        await seedProgress(page, {
          ...allChaptersClearedProgress(),
          player: { name: LONG_NAME, className: "8A1" },
        });
        await seedMapSeen(page, 3);
        await page.goto(path);
        await expect(page.locator("header").first()).toBeVisible();
        await expect(page.locator("header").first().getByLabel(LONG_NAME)).toBeVisible();

        const m = await page.evaluate(() => {
          const header = document.querySelector("header")!;
          const hud = header.querySelector(":scope > div")!.getBoundingClientRect();
          // Rows: vertical centres of the HUD items, clustered when more than 16px apart.
          const centres = [...header.querySelectorAll("p, button, [role=timer], .MuiChip-root")]
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0)
            .map((r) => r.top + r.height / 2)
            .sort((x, y) => x - y);
          const rows = centres.filter((c, i) => i === 0 || c - centres[i - 1] > 16);
          const tagline = [...header.querySelectorAll("p")].find((p) =>
            /GIẢI CỨU CƠ THỂ/.test(p.textContent ?? ""),
          );
          const chip = header.querySelector(".MuiChip-root")!.getBoundingClientRect();
          return {
            height: hud.height,
            right: hud.right,
            rowCount: rows.length,
            tagline: tagline ? getComputedStyle(tagline).display : "absent",
            chipRight: chip.right,
            position: getComputedStyle(header).position,
            targets: [...header.querySelectorAll("button")]
              .filter((b) => b.getBoundingClientRect().width > 0)
              .map((b) => {
                const r = b.getBoundingClientRect();
                return {
                  name: b.getAttribute("aria-label") ?? b.textContent,
                  w: r.width,
                  h: r.height,
                };
              }),
          };
        });
        console.log(`[O20] ${width}px ${path}: hud=${m.height}px rows=${m.rowCount}`);
        expect(m.height).toBeLessThanOrEqual(104);
        expect(m.rowCount).toBeLessThanOrEqual(2);
        expect(m.tagline).toBe("none");
        expect(m.position).toBe("static");
        expect(m.right).toBeLessThanOrEqual(width);
        expect(m.chipRight).toBeLessThanOrEqual(width);
        for (const t of m.targets) {
          expect(t.w, `${t.name} width`).toBeGreaterThanOrEqual(44);
          expect(t.h, `${t.name} height`).toBeGreaterThanOrEqual(44);
        }
        // No sound switches on the HUD; they live in the profile dialog.
        await expect(
          page.locator("header").first().getByRole("button", { name: "Nhạc" }),
        ).toBeHidden();
        await noHorizontalScroll(page);

        await page.locator("header").first().getByRole("button", { name: "Hồ sơ" }).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog.getByRole("button", { name: "Nhạc" })).toBeVisible();
        await expect(dialog.getByRole("button", { name: "Hiệu ứng" })).toBeVisible();
      });
    }
  }

  // Spec O20 on the welcome page (guest, floating HUD): the guest chip and score are never truncated.
  for (const width of [375, 360]) {
    test(`O20: welcome HUD shows the guest chip in full at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/");
      const chip = page.locator("header .MuiChip-root").first();
      await expect(chip).toBeVisible();
      await expect(chip).toContainText("Nhà thám hiểm");
      const m = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const label = header.querySelector(".MuiChip-label")!;
        const chips = [...header.querySelectorAll(".MuiChip-label")];
        return {
          label: label.scrollWidth <= label.clientWidth,
          all: chips.every((l) => l.scrollWidth <= l.clientWidth),
          height: header.getBoundingClientRect().height,
        };
      });
      console.log(`[O20] welcome ${width}px: header=${m.height}px`);
      expect(m.label).toBe(true);
      expect(m.all).toBe(true);
      await noHorizontalScroll(page);
    });
  }

  test("scene art covers the screen with the scene's own portrait file", async ({ page }) => {
    await seedProgress(page, allChaptersClearedProgress());
    await page.goto("/vuong-quoc-mau");
    await ready(page, "vuong-quoc-mau");
    const img = page.locator("[data-scene-layer='vuong-quoc-mau'] img");
    await expect(img).toHaveCSS("object-fit", "cover");
    await expect(img).toHaveCSS("object-position", "50% 70%");
    const box = (await img.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(375);
    expect(box.height).toBeGreaterThanOrEqual(812);
    // `src` has no query: images are unoptimized (next.config.ts).
    expect(await img.evaluate((el) => (el as HTMLImageElement).currentSrc)).toContain(
      "/images/scenes/vuong-quoc-mau-doc.webp",
    );
  });

  // Every scene has its own portrait and its own horizontal anchor (sceneRegistry.ts).
  const PORTRAITS = [
    { path: "/vuong-quoc-mau", scene: "vuong-quoc-mau", position: "50% 70%", full: false },
    { path: "/phao-dai-mien-dich", scene: "phao-dai-mien-dich", position: "50% 70%", full: false },
    { path: "/me-cung-trai-tim", scene: "me-cung-trai-tim", position: "70% 70%", full: false },
    { path: "/cua-ai-cuoi", scene: "cua-ai-cuoi", position: "50% 70%", full: false },
    { path: "/kho-bau", scene: "kho-bau", position: "80% 70%", full: true },
    { path: "/ban-do", scene: "bien-huyet-tuong", position: "50% 70%", full: false },
  ];
  for (const p of PORTRAITS) {
    test(`${p.path} loads ${p.scene}-doc.webp on a phone`, async ({ page }) => {
      // The treasure route needs a solved gate; the others only need the three chapters cleared.
      await seedProgress(page, p.full ? completedProgress() : allChaptersClearedProgress());
      await seedMapSeen(page, 3);
      await page.goto(p.path);
      await ready(page, p.scene);
      const img = page.locator(`[data-scene-layer='${p.scene}'] img`);
      await expect(img).toHaveCSS("object-position", p.position);
      await expect
        .poll(() => img.evaluate((el) => (el as HTMLImageElement).currentSrc))
        .toContain(`/images/scenes/${p.scene}-doc.webp`);
    });
  }
});

// ---------------------------------------------------------------------------------------
// AC8: print
// ---------------------------------------------------------------------------------------

test.describe("AC8 print", () => {
  test("the certificate prints without the scene backdrop", async ({ page }) => {
    // `.no-print` lives in the certificate route's print.css, so reach the certificate the way a
    // player does: from the gate scene, by pressing the door (client-side navigation).
    await seedProgress(page, completedProgress());
    await seedMapSeen(page, 3);
    await page.goto("/cua-ai-cuoi");
    await ready(page, "cua-ai-cuoi");
    await page.getByRole("button", { name: "Mở cánh cổng kho báu" }).click();
    await expect(page).toHaveURL(/\/giay-chung-nhan$/, { timeout: 10000 });
    await expect(page.locator("#certificate")).toBeVisible();
    await expect(backdrop(page)).toHaveAttribute("data-scene", "none");
    await expect(page.locator("[data-scene-layer]")).toHaveCount(0);

    await page.emulateMedia({ media: "print" });
    await expect(backdrop(page)).toHaveCSS("display", "none");
    await page.emulateMedia({ media: "screen" });
    await expect(backdrop(page)).not.toHaveCSS("display", "none");
  });
});

// ---------------------------------------------------------------------------------------
// Where there is no scene
// ---------------------------------------------------------------------------------------

test.describe("no scene", () => {
  test("certificate and 404 show the linen page; the welcome page keeps its own art", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(backdrop(page)).toHaveAttribute("data-scene", "none");
    await expect(page.locator("[data-scene-layer]")).toHaveCount(0);

    await seedProgress(page, completedProgress());
    await page.goto("/giay-chung-nhan");
    await expect(backdrop(page)).toHaveAttribute("data-scene", "none");
    await expect(page.locator("[data-scene-layer]")).toHaveCount(0);

    await page.goto("/khong-co-trang-nay");
    await expect(page.getByText("Không tìm thấy trang")).toBeVisible();
    await expect(backdrop(page)).toHaveAttribute("data-scene", "none");
  });
});

// ---------------------------------------------------------------------------------------
// axe: WCAG 2.0/2.1 A + AA on the stage routes (spec O5)
// ---------------------------------------------------------------------------------------

test.describe("axe on stage routes", () => {
  const ROUTES = [
    "/ban-do",
    "/vuong-quoc-mau",
    "/vuong-quoc-mau/nhiem-vu",
    "/vuong-quoc-mau/nhiem-vu-1",
    "/phao-dai-mien-dich/nhiem-vu-1",
    "/me-cung-trai-tim/nhiem-vu",
    "/me-cung-trai-tim/phan-thuong",
    "/cua-ai-cuoi",
    "/kho-bau",
  ];

  for (const vp of VIEWPORTS.slice(0, 2)) {
    test.describe(`${vp.name}`, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      });

      for (const path of ROUTES) {
        test(`${path}`, async ({ page }, testInfo) => {
          // Reduced motion freezes the bobbing and fading so contrast is measured on settled colours.
          await page.emulateMedia({ reducedMotion: "reduce" });
          await seedProgress(page, allChaptersClearedProgress());
          await seedMapSeen(page, 3);
          await page.goto(path);
          await expect(page.locator("[data-tier]").first()).toBeVisible();
          await page.waitForLoadState("networkidle");
          // Let the scene finish loading so contrast is not measured over the sky colour alone.
          await page.waitForFunction(() =>
            [...document.querySelectorAll("[data-scene-layer] img")].every(
              (i) => (i as HTMLImageElement).complete,
            ),
          );

          const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
          const summary = (items: typeof results.violations) =>
            items.map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes
                .slice(0, 4)
                .map((n) => ({ target: n.target, summary: n.failureSummary })),
            }));
          const incomplete = results.incomplete.map((v) => `${v.id} (${v.nodes.length})`);
          console.log(
            `[axe] ${vp.name} ${path}: violations=${results.violations.length} incomplete=${incomplete.join(", ") || "-"}`,
          );
          testInfo.annotations.push({ type: "axe-incomplete", description: incomplete.join(", ") });
          expect(summary(results.violations)).toEqual([]);

          // axe reports text over the painted scene as "incomplete"; check the real pixels instead.
          const top = await textContrastFailures(page);
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          const bottom = await textContrastFailures(page);
          expect(top, "contrast at the top of the page").toEqual([]);
          expect(bottom, "contrast at the bottom of the page").toEqual([]);
        });
      }
    });
  }
});
