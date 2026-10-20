import { describe, expect, it } from "vitest";
import LevelPage, { dynamicParams, generateStaticParams } from "./page";

describe("level page", () => {
  it("prerenders every chapter/level pair only", () => {
    expect(dynamicParams).toBe(false);
    const params = generateStaticParams();
    expect(params).toHaveLength(11);
    expect(params).toContainEqual({ chuong: "phao-dai-mien-dich", nhiemVu: "nhiem-vu-5" });
    expect(params).toContainEqual({ chuong: "vuong-quoc-mau", nhiemVu: "nhiem-vu-1" });
  });

  it("404s on bad slugs", async () => {
    await expect(
      LevelPage({ params: Promise.resolve({ chuong: "vuong-quoc-mau", nhiemVu: "nhiem-vu-9" }) }),
    ).rejects.toThrow();
    await expect(
      LevelPage({ params: Promise.resolve({ chuong: "x", nhiemVu: "nhiem-vu-1" }) }),
    ).rejects.toThrow();
  });
});
