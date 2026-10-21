import { describe, expect, it } from "vitest";
import { fits } from "./bindingShapes";
import {
  ANTIGEN_ANSWER,
  ANTIGEN_MATCHED,
  ANTIGEN_NOTE,
  ANTIGEN_OPTIONS,
  ANTIGEN_Q,
  ANTIGEN_ROUND1_DONE,
  ANTIGEN_ROUNDS,
  ANTIGEN_WIN,
  ANTIGEN_WRONG,
  ANTIGEN_WRONG_PICK,
  DISPATCH_ANSWER,
  DISPATCH_EAT,
  DISPATCH_OPTIONS,
  DISPATCH_Q,
  DISPATCH_WIN,
  DISPATCH_WRONG,
  LESSONS,
  TEXTS,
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

describe("phao-dai-mien-dich content (Level 3 lock-and-key complementary fit)", () => {
  it("maintains round invariants: 2 rounds, unique paratopes, exactly 1 matching paratope per round", () => {
    expect(ANTIGEN_ROUNDS).toHaveLength(2);
    for (const round of ANTIGEN_ROUNDS) {
      expect(round.paratopes).toHaveLength(3);
      const unique = new Set(round.paratopes);
      expect(unique.size).toBe(3);
      const matching = round.paratopes.filter((p) => fits(round.epitope, p));
      expect(matching).toHaveLength(1);
    }
  });

  it("has exact copy for level 3 constants per teacher feedback and spec §6.5", () => {
    expect(TEXTS[2].instruction).toBe(
      "Ghép kháng thể khớp với kháng nguyên. Vòng cuối có đồng hồ!",
    );
    expect(TEXTS[2].guide).toBe(
      "Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa.",
    );
    expect(TEXTS[2].hint).toBe(
      "Phần nhô của kháng nguyên phải lọt vừa vùng gắn lõm ở đầu kháng thể, giống chìa khóa vừa ổ khóa.",
    );
    expect(ANTIGEN_NOTE).toBe("Quan sát kỹ vùng gắn ở đầu mỗi kháng thể.");
    expect(ANTIGEN_ROUND1_DONE).toBe(
      "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. Chuẩn bị vòng tốc độ!",
    );
    expect(ANTIGEN_MATCHED).toBe(
      "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp.",
    );
    expect(ANTIGEN_WRONG_PICK).toBe(
      "Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé!",
    );
    expect(ANTIGEN_WRONG_PICK.startsWith("❌")).toBe(false);
    expect(ANTIGEN_Q).toBe("Vì sao kháng thể chỉ gắn đặc hiệu với những kháng nguyên phù hợp?");
    expect(ANTIGEN_OPTIONS[0]).toBe(
      "Vì vùng gắn của kháng thể có cấu trúc phù hợp với những vị trí nhất định trên kháng nguyên.",
    );
    expect(ANTIGEN_ANSWER).toBe(0);
    expect(ANTIGEN_WIN).toBe("Chính xác! Vùng gắn quyết định tính đặc hiệu của kháng thể.");
    expect(ANTIGEN_WRONG).toBe("Chưa đúng. Hãy suy nghĩ về vùng gắn đặc hiệu của kháng thể.");
  });
});
