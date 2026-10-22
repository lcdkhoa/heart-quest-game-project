import { describe, expect, it } from "vitest";
import { emptyProgress, type Progress } from "@/domain/progress";
import { certificateData, resultRows } from "./data";

const T = "2026-10-20T05:00:00.000Z";

function make(className: string): Progress {
  const p = emptyProgress();
  p.player = { name: "Nguyễn Văn An", className };
  p.chapters["vuong-quoc-mau"].levels[1] = {
    raw: 40,
    max: 40,
    errors: 2,
    hints: 1,
    completedAt: T,
  };
  p.chapters["vuong-quoc-mau"].levels[2] = {
    raw: 15,
    max: 15,
    errors: 0,
    hints: 0,
    completedAt: T,
  };
  p.chapters["vuong-quoc-mau"].levels[3] = {
    raw: 20,
    max: 20,
    errors: 1,
    hints: 3,
    completedAt: T,
  };
  p.chapters["vuong-quoc-mau"].clearedAt = T;
  p.certificateIssuedAt = T;
  return p;
}

describe("certificateData", () => {
  it("upper-cases the name and formats the date in vi-VN", () => {
    const d = certificateData(make("8A1"));
    expect(d.name).toBe("NGUYỄN VĂN AN");
    expect(d.classLabel).toBe("Lớp 8A1");
    expect(d.completedDate).toBe("20/10/2026");
    expect(d.total).toBe(100);
    expect(d.rank).toBe("Nhà thám hiểm Sự sống");
  });
  it("falls back when class is empty or no date", () => {
    const p = make("");
    p.certificateIssuedAt = null;
    const d = certificateData(p);
    expect(d.classLabel).toBe("Nhà thám hiểm");
    expect(d.completedDate).toBe("");
  });
});

describe("resultRows", () => {
  it("has header and data row with race clock columns", () => {
    const rows = resultRows(make("8A1"));
    expect(rows[0]).toEqual([
      "Họ tên",
      "Lớp",
      "Chặng 1",
      "Chặng 2",
      "Chặng 3",
      "Tổng điểm",
      "Tổng thời gian (giây)",
      "Tổng thời gian",
      "Số bảo vật",
      "Danh hiệu",
      "Ngày",
      "Lỗi chặng 1",
      "Gợi ý chặng 1",
      "Lỗi chặng 2",
      "Gợi ý chặng 2",
      "Lỗi chặng 3",
      "Gợi ý chặng 3",
      "Thời gian chặng 1 (giây)",
      "Thời gian chặng 2 (giây)",
      "Thời gian chặng 3 (giây)",
      "Thời gian cửa ải cuối (giây)",
    ]);
    expect(rows[1]).toEqual([
      "Nguyễn Văn An",
      "8A1",
      100,
      0,
      0,
      100,
      0,
      "0:00:00",
      1,
      "Nhà thám hiểm Sự sống",
      "20/10/2026",
      3,
      4,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
    ]);
  });

  it("exports formatted non-zero times (AC-A12)", () => {
    const p = make("8A1");
    p.chapters["vuong-quoc-mau"].levels[1]!.elapsedMs = 45000;
    p.chapters["vuong-quoc-mau"].levels[2]!.elapsedMs = 15000;
    p.chapters["vuong-quoc-mau"].levels[3]!.elapsedMs = 15400; // sum = 75400 ms (75s)
    p.chapters["phao-dai-mien-dich"].levels[1] = {
      raw: 100,
      max: 100,
      errors: 0,
      hints: 0,
      completedAt: T,
      elapsedMs: 120000, // 120s
    };
    p.gateElapsedMs = 35000; // 35s
    // Total = 75400 + 120000 + 35000 = 230400 ms = 230s -> 0:03:50

    const rows = resultRows(p);
    const row = rows[1];
    expect(row[6]).toBe(230); // Tổng thời gian (giây)
    expect(row[7]).toBe("0:03:50"); // Tổng thời gian (h:mm:ss)
    expect(row[17]).toBe(75); // Thời gian chặng 1 (giây)
    expect(row[18]).toBe(120); // Thời gian chặng 2 (giây)
    expect(row[19]).toBe(0); // Thời gian chặng 3 (giây)
    expect(row[20]).toBe(35); // Thời gian cửa ải cuối (giây)
  });
});
