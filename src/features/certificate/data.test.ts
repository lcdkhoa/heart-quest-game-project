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
  it("has header and data row", () => {
    const rows = resultRows(make("8A1"));
    expect(rows[0]).toEqual([
      "Họ tên",
      "Lớp",
      "Chặng 1",
      "Chặng 2",
      "Chặng 3",
      "Tổng điểm",
      "Số bảo vật",
      "Danh hiệu",
      "Ngày",
      "Lỗi chặng 1",
      "Gợi ý chặng 1",
      "Lỗi chặng 2",
      "Gợi ý chặng 2",
      "Lỗi chặng 3",
      "Gợi ý chặng 3",
    ]);
    expect(rows[1]).toEqual([
      "Nguyễn Văn An",
      "8A1",
      100,
      0,
      0,
      100,
      1,
      "Nhà thám hiểm Sự sống",
      "20/10/2026",
      3,
      4,
      0,
      0,
      0,
      0,
    ]);
  });
});
