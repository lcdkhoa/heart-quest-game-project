import { describe, expect, it } from "vitest";
import { CHAPTERS, chapterMax, getChapter, parseLevelSegment } from "./chapters";

describe("chapters content", () => {
  const ch1 = CHAPTERS[0];

  it("has 3 chapters with the expected max scores", () => {
    expect(CHAPTERS.map((c) => c.slug)).toEqual([
      "vuong-quoc-mau",
      "phao-dai-mien-dich",
      "me-cung-trai-tim",
    ]);
    expect(CHAPTERS.map(chapterMax)).toEqual([75, 500, 100]);
    expect(CHAPTERS.map((c) => c.levels.map((l) => l.max))).toEqual([
      [40, 15, 20],
      [100, 100, 100, 100, 100],
      [20, 50, 30],
    ]);
  });

  it("numbers levels from 1 and keeps baseline text", () => {
    expect(CHAPTERS.map((c) => c.order)).toEqual([1, 2, 3]);
    expect(ch1.levels.map((l) => l.index)).toEqual([1, 2, 3]);
    expect(ch1.name).toBe("VƯƠNG QUỐC MÁU");
    expect(ch1.relicName).toBe("TINH THỂ MÁU");
    expect(ch1.relicRole).toBe("Vận chuyển các chất trong cơ thể");
    expect(CHAPTERS[1].relicRole).toBe("Bảo vệ cơ thể trước tác nhân gây bệnh");
    expect(CHAPTERS[2].relicRole).toBe("Tạo lực đẩy giúp máu lưu thông");
    expect(CHAPTERS.map((c) => c.durationLabel)).toEqual(["01:37", "01:10", "01:40"]);
    expect(ch1.image).toBe("/images/chapter1.jpg");
    expect(ch1.mp4).toBe("/media/video1.mp4");
    expect(CHAPTERS.map((c) => c.youtubeId)).toEqual(["N1_WoP59m6Y", "ITP2NbVkh68", "fD-8glZygJM"]);
  });

  it("stores text in NFC", () => {
    for (const c of CHAPTERS) {
      for (const s of [
        c.name,
        c.label,
        c.mapName,
        c.mapLabel,
        c.theme,
        c.intro,
        c.rewardText,
        c.relicRole,
        c.mapRelicName,
      ]) {
        expect(s.normalize("NFC")).toBe(s);
      }
    }
  });

  it("satisfies the uppercase invariant for map-only names", () => {
    for (const c of CHAPTERS) {
      expect(c.mapName.toLocaleUpperCase("vi")).toBe(c.name);
      expect(c.mapLabel.toLocaleUpperCase("vi")).toBe(c.label);
      expect(c.mapRelicName.toLocaleUpperCase("vi")).toBe(c.relicName);
    }
  });

  it("getChapter finds by slug", () => {
    expect(getChapter("me-cung-trai-tim")?.order).toBe(3);
    expect(getChapter("nope")).toBeUndefined();
  });

  it("parseLevelSegment validates the segment", () => {
    expect(parseLevelSegment("nhiem-vu-3", ch1)).toBe(3);
    expect(parseLevelSegment("nhiem-vu-4", ch1)).toBeNull();
    expect(parseLevelSegment("nhiem-vu-0", ch1)).toBeNull();
    expect(parseLevelSegment("nhiem-vu-abc", ch1)).toBeNull();
    expect(parseLevelSegment("nhiem-vu-1x", ch1)).toBeNull();
  });
});
