import { describe, expect, it } from "vitest";
import { CHAPTERS } from "@/content/chapters";
import { FIXES } from "./content";

describe("me-cung-trai-tim content", () => {
  it("has exact copy for FIXES[0] per teacher feedback and spec §7", () => {
    expect(FIXES[0]).toEqual({
      label: "Động mạch phổi xuất phát từ ngăn tim nào?",
      wrong: "Tâm thất trái",
      right: "Tâm thất phải",
      options: ["Tâm thất trái", "Tâm nhĩ phải", "Tâm thất phải"],
      reason:
        "Động mạch phổi nhận máu từ tâm thất phải và đưa máu đến phổi để thực hiện trao đổi khí.",
    });
  });

  it("has unique labels across all fix items", () => {
    const labels = FIXES.map((f) => f.label);
    const unique = new Set(labels);
    expect(unique.size).toBe(FIXES.length);
  });

  it("ensures right and wrong options are members of options for every fix item", () => {
    for (const f of FIXES) {
      expect(f.options).toContain(f.right);
      expect(f.options).toContain(f.wrong);
    }
  });

  it("matches chapter 3 level 3 max score with 10 points per fix", () => {
    expect(FIXES.length * 10).toBe(CHAPTERS[2].levels[2].max);
  });
});
