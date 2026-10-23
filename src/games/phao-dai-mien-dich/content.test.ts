import { describe, expect, it } from "vitest";
import { fits } from "./bindingShapes";
import {
  ANTIGEN_MATCHED,
  ANTIGEN_NOTE,
  ANTIGEN_ROUND1_DONE,
  ANTIGEN_ROUNDS,
  ANTIGEN_WIN,
  ANTIGEN_WRONG_PICK,
  DISPATCH_EAT,
  DISPATCH_WIN,
  LESSONS,
  MEMORY_QUESTIONS,
  TEXTS,
} from "./content";

describe("phao-dai-mien-dich content (Level 2 phagocytosis)", () => {
  it("has exact copy for phagocytosis constants per teacher feedback and spec §5", () => {
    expect(DISPATCH_EAT).toBe("Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn!");
    expect(DISPATCH_WIN).toBe(
      "Thực bào là hiện tượng một số bạch cầu nhận diện, bao lấy và tiêu hóa tác nhân gây bệnh. Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào.",
    );
    expect(LESSONS[1]).toBe(
      "Một số bạch cầu có khả năng thực bào: bao lấy và tiêu hóa tác nhân gây bệnh.",
    );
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
      "Ghép kháng thể khớp với kháng nguyên. Mỗi mẫu có đồng hồ 15 giây!",
    );
    expect(TEXTS[2].guide).toBe(
      "Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa.",
    );
    expect(TEXTS[2].hint).toBe(
      "Phần nhô của kháng nguyên phải lọt vừa vùng gắn lõm ở đầu kháng thể, giống chìa khóa vừa ổ khóa.",
    );
    expect(ANTIGEN_NOTE).toBe("Quan sát kỹ vùng gắn ở đầu mỗi kháng thể.");
    expect(ANTIGEN_ROUND1_DONE).toBe(
      "Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. Chuẩn bị mẫu tiếp theo!",
    );
    expect(ANTIGEN_MATCHED).toBe(
      "Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp.",
    );
    expect(ANTIGEN_WRONG_PICK).toBe(
      "Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé!",
    );
    expect(ANTIGEN_WRONG_PICK).not.toMatch(/^\p{Extended_Pictographic}/u);
    expect(ANTIGEN_WIN).toBe("Chính xác! Vùng gắn quyết định tính đặc hiệu của kháng thể.");
  });
});

describe("phao-dai-mien-dich content (Level 4 chart questions)", () => {
  it("has the 2 A/B/C questions Charlie specified with their correct answers", () => {
    expect(MEMORY_QUESTIONS).toHaveLength(2);
    const [q1, q2] = MEMORY_QUESTIONS;
    expect(q1.options[q1.answer]).toBe("Nhanh hơn và mạnh hơn.");
    expect(q2.options[q2.answer]).toBe("Vì có tế bào nhớ đặc hiệu đã được hình thành.");
    for (const q of MEMORY_QUESTIONS) {
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
    }
  });
});
