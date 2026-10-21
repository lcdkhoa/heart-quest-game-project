import { describe, expect, it } from "vitest";
import {
  DISPATCH_ANSWER,
  DISPATCH_EAT,
  DISPATCH_OPTIONS,
  DISPATCH_Q,
  DISPATCH_WIN,
  DISPATCH_WRONG,
  LESSONS,
} from "./content";

describe("phao-dai-mien-dich content (Level 2 phagocytosis)", () => {
  it("has exact copy for phagocytosis constants per teacher feedback and spec §5", () => {
    expect(DISPATCH_EAT).toBe("🛡️ Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn!");
    expect(DISPATCH_Q).toBe("Phát biểu nào mô tả đúng hiện tượng thực bào?");
    expect(DISPATCH_OPTIONS[0]).toBe(
      "Một số bạch cầu có khả năng nhận diện, dùng chân giả bao lấy và tiêu hóa tác nhân gây bệnh.",
    );
    expect(DISPATCH_ANSWER).toBe(0);
    expect(DISPATCH_WIN).toBe(
      "Thực bào là hiện tượng một số bạch cầu nhận diện, bao lấy và tiêu hóa tác nhân gây bệnh. Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào.",
    );
    expect(DISPATCH_WRONG).toBe(
      "Chưa đúng. Huyết sắc tố thuộc hồng cầu, không phải phương tiện thực bào.",
    );
    expect(LESSONS[1]).toBe(
      "Một số bạch cầu có khả năng thực bào: bao lấy và tiêu hóa tác nhân gây bệnh.",
    );
  });

  it("has unique options in DISPATCH_OPTIONS", () => {
    const unique = new Set(DISPATCH_OPTIONS);
    expect(unique.size).toBe(DISPATCH_OPTIONS.length);
  });
});
