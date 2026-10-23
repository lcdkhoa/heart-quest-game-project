import { expect, test } from "./fixtures";

// T18 / D-89: the map painting must be discoverable from the server HTML, not only after
// hydration + guard, and public art must be cacheable.
test.describe("Map art loading", () => {
  test("/ban-do HTML preloads each painting exactly once, in <head>", async ({ request }) => {
    const html = await (await request.get("/ban-do")).text();
    const head = html.slice(0, html.indexOf("</head>"));
    const links = [
      ["/images/map/ban-do-ngang.webp", "(min-width: 900px)"],
      ["/images/map/ban-do-doc.webp", "(max-width: 899px)"],
      ["/images/scenes/bien-huyet-tuong-ngang.webp", "(min-width: 701px)"],
      ["/images/scenes/bien-huyet-tuong-doc.webp", "(max-width: 700px)"],
    ] as const;
    for (const [href, media] of links) {
      const tags = head.match(/<link rel="preload"[^>]*>/g) ?? [];
      const mine = tags.filter((t) => t.includes(`href="${href}"`));
      expect(mine, href).toHaveLength(1);
      expect(mine[0]).toContain(`media="${media}"`);
    }
  });

  test("the painting is requested without running any JS (discovered from HTML)", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const requested = page.waitForRequest((r) => r.url().endsWith("/images/map/ban-do-ngang.webp"));
    await page.goto("/ban-do");
    await requested;
    await context.close();
  });

  test("public art is served with a cache policy", async ({ request }) => {
    for (const path of ["/images/map/ban-do-ngang.webp", "/images/scenes/kho-bau-ngang.webp"]) {
      const res = await request.get(path);
      expect(res.headers()["cache-control"], path).toBe(
        "public, max-age=86400, stale-while-revalidate=604800",
      );
    }
  });
});
