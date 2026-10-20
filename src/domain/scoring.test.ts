import { describe, expect, it } from "vitest";
import type { Progress } from "./progress";
import { emptyProgress } from "./progress";
import {
  chapterErrors,
  chapterHints,
  chapterRaw,
  chapterScore,
  clearedCount,
  rankFor,
  totalScore,
} from "./scoring";

const T = "2026-10-20T05:00:00.000Z";

function pWithCh1(raws: number[], cleared = true): Progress {
  const p = emptyProgress();
  const maxes = [40, 15, 20];
  raws.forEach((raw, i) => {
    p.chapters["vuong-quoc-mau"].levels[i + 1] = {
      raw,
      max: maxes[i],
      errors: i,
      hints: 1,
      completedAt: T,
    };
  });
  if (cleared) p.chapters["vuong-quoc-mau"].clearedAt = T;
  return p;
}

describe("scoring", () => {
  it("chapterScore rounds raw/max to 100", () => {
    expect(chapterScore(pWithCh1([40, 15, 12]), "vuong-quoc-mau")).toBe(89);
    expect(chapterScore(pWithCh1([40, 15, 20]), "vuong-quoc-mau")).toBe(100);
  });

  it("chapterScore is 0 when not cleared", () => {
    expect(chapterScore(pWithCh1([40, 15], false), "vuong-quoc-mau")).toBe(0);
    expect(chapterScore(emptyProgress(), "me-cung-trai-tim")).toBe(0);
  });

  it("chapterRaw / errors / hints sum levels", () => {
    const p = pWithCh1([40, 15, 12]);
    expect(chapterRaw(p, "vuong-quoc-mau")).toBe(67);
    expect(chapterErrors(p, "vuong-quoc-mau")).toBe(3);
    expect(chapterHints(p, "vuong-quoc-mau")).toBe(3);
    expect(chapterRaw(p, "phao-dai-mien-dich")).toBe(0);
  });

  it("totalScore and clearedCount only count cleared chapters", () => {
    const p = pWithCh1([40, 15, 20]);
    expect(totalScore(p)).toBe(100);
    expect(clearedCount(p)).toBe(1);
    expect(clearedCount(emptyProgress())).toBe(0);
  });

  it("rankFor thresholds", () => {
    expect(rankFor(300)).toBe("Huyền thoại Sự sống");
    expect(rankFor(270)).toBe("Huyền thoại Sự sống");
    expect(rankFor(269)).toBe("Chuyên gia Sự sống");
    expect(rankFor(210)).toBe("Chuyên gia Sự sống");
    expect(rankFor(209)).toBe("Nhà thám hiểm Sự sống");
    expect(rankFor(0)).toBe("Nhà thám hiểm Sự sống");
  });
});
