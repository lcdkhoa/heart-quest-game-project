export const CSV_FILENAME = "HongHongPhieuLuuKi_KetQua.csv";

/** Prefix a quote on strings a spreadsheet would read as a formula. Numbers are untouched. */
export function sanitizeCell(v: string | number): string {
  if (typeof v === "number") return String(v);
  return /^[=+\-@]/.test(v) ? `'${v}` : v;
}

export function toCsv(rows: (string | number)[][]): string {
  const body = rows
    .map((r) => r.map((v) => `"${sanitizeCell(v).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  return `﻿${body}`;
}
