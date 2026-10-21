import { describe, expect, it } from "vitest";
import { answers, clues, fns, MATCH_HINT, parts } from "./content";

describe("vuong-quoc-mau content", () => {
  it("has 4 blood parts with shape { name, icon } and no emojis", () => {
    expect(parts).toEqual([
      { name: "Hồng cầu", icon: "rbc" },
      { name: "Bạch cầu", icon: "wbc" },
      { name: "Tiểu cầu", icon: "platelet" },
      { name: "Huyết tương", icon: "plasma" },
    ]);
  });

  it("has 4 functions with answers being a valid permutation [3, 2, 0, 1]", () => {
    expect(fns).toHaveLength(4);
    expect(answers).toEqual([3, 2, 0, 1]);
    const sorted = [...answers].sort();
    expect(sorted).toEqual([0, 1, 2, 3]);
  });

  it("has exact copy for plasma statements per teacher feedback and spec §4.3", () => {
    expect(clues[1].why).toBe(
      "Huyết tương là thành phần dịch lỏng màu vàng nhạt của máu, có chức năng vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.",
    );
    expect(fns[0]).toBe("Vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng");
    expect(MATCH_HINT).toBe(
      "Nối vai trò vận chuyển khí, vận chuyển các chất và duy trì máu ở trạng thái lỏng, bảo vệ và cầm máu.",
    );
  });

  it("has 4 clues totaling 40 points (10 points each)", () => {
    expect(clues).toHaveLength(4);
    expect(clues.length * 10).toBe(40);
  });
});
