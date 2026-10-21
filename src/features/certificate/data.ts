import { CHAPTERS } from "@/content/chapters";
import type { Progress } from "@/domain/progress";
import {
  chapterErrors,
  chapterHints,
  chapterScore,
  clearedCount,
  rankFor,
  totalScore,
} from "@/domain/scoring";
import {
  chapterElapsedMs,
  formatHms,
  gateElapsedTotalMs,
  totalElapsedMs,
} from "@/domain/stageClock";

export interface CertificateData {
  name: string;
  classLabel: string;
  rank: string;
  total: number;
  completedDate: string;
}

function formatDate(iso: string | null, locale: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function certificateData(p: Progress, locale: "vi-VN" = "vi-VN"): CertificateData {
  const total = totalScore(p);
  const className = p.player?.className.trim() ?? "";
  return {
    name: (p.player?.name ?? "").toLocaleUpperCase(locale),
    classLabel: className ? `Lớp ${className}` : "Nhà thám hiểm",
    rank: rankFor(total),
    total,
    completedDate: formatDate(p.certificateIssuedAt, locale),
  };
}

export function resultRows(p: Progress): (string | number)[][] {
  const total = totalScore(p);
  const totalMs = totalElapsedMs(p);
  const header: (string | number)[] = [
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
  ];
  const row: (string | number)[] = [
    p.player?.name ?? "",
    p.player?.className ?? "",
    ...CHAPTERS.map((c) => chapterScore(p, c.slug)),
    total,
    Math.floor(totalMs / 1000),
    formatHms(totalMs),
    clearedCount(p),
    rankFor(total),
    formatDate(p.certificateIssuedAt, "vi-VN"),
  ];
  CHAPTERS.forEach((c, i) => {
    header.push(`Lỗi chặng ${i + 1}`, `Gợi ý chặng ${i + 1}`);
    row.push(chapterErrors(p, c.slug), chapterHints(p, c.slug));
  });
  CHAPTERS.forEach((c, i) => {
    header.push(`Thời gian chặng ${i + 1} (giây)`);
    row.push(Math.floor(chapterElapsedMs(p, c.slug) / 1000));
  });
  header.push("Thời gian cửa ải cuối (giây)");
  row.push(Math.floor(gateElapsedTotalMs(p) / 1000));
  return [header, row];
}
