import { describe, expect, it, vi } from "vitest";
import { CERT_COPY, CERT_HEIGHT, drawCertificate } from "./draw";

class FakePath2D {
  constructor(public d?: string) {}
}
vi.stubGlobal("Path2D", FakePath2D);

function recorder() {
  const texts: { text: string; y: number; maxWidth?: number }[] = [];
  const noop = () => {};
  const grad = { addColorStop: noop };
  const ctx = new Proxy(
    {},
    {
      get: (_t, prop) => {
        if (prop === "fillText") {
          return (text: string, _x: number, y: number, maxWidth?: number) =>
            texts.push({ text, y, maxWidth });
        }
        if (prop === "measureText") return () => ({ width: 100 });
        if (prop === "createLinearGradient" || prop === "createRadialGradient") return () => grad;
        return noop;
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
  return { ctx, texts };
}

const base = { name: "LAN", classLabel: "Lớp 8A1", rank: "Nhà thám hiểm Sự sống", total: 300 };
const fonts = { title: "T", body: "B" };

describe("drawCertificate footer", () => {
  it("keeps footer baselines well above the inner border", () => {
    const { ctx, texts } = recorder();
    drawCertificate(ctx, { ...base, completedDate: "20/10/2026" }, fonts);
    const innerBorderBottom = CERT_HEIGHT - 144;
    for (const t of texts.filter((x) => x.y > 980)) {
      expect(innerBorderBottom - t.y).toBeGreaterThanOrEqual(15);
    }
    expect(texts.some((t) => t.text === "Ngày hoàn thành: 20/10/2026")).toBe(true);
  });

  it("passes a max width when drawing the name", () => {
    const { ctx, texts } = recorder();
    drawCertificate(ctx, { ...base, completedDate: "" }, fonts);
    expect(texts.find((t) => t.text === "LAN")?.maxWidth).toBeGreaterThan(0);
  });

  it("omits the date line when completedDate is empty", () => {
    const { ctx, texts } = recorder();
    drawCertificate(ctx, { ...base, completedDate: "" }, fonts);
    expect(texts.some((t) => t.text.startsWith("Ngày hoàn thành"))).toBe(false);
    expect(texts.some((t) => t.text === CERT_COPY.regions)).toBe(true);
  });
});
