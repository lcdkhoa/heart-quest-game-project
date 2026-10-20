import type { Player } from "./progress";

export const MAX_NAME_LENGTH = 65;
export const MAX_CLASS_LENGTH = 20;

export function normalizeName(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function validatePlayer(
  name: string,
  className: string,
): { ok: true; value: Player } | { ok: false; field: "name" | "className"; message: string } {
  const n = normalizeName(name);
  const c = normalizeName(className);
  if (n.length === 0) {
    return { ok: false, field: "name", message: "Hãy nhập tên của bạn." };
  }
  if (n.length > MAX_NAME_LENGTH) {
    return { ok: false, field: "name", message: `Tên tối đa ${MAX_NAME_LENGTH} ký tự.` };
  }
  if (c.length > MAX_CLASS_LENGTH) {
    return { ok: false, field: "className", message: `Lớp tối đa ${MAX_CLASS_LENGTH} ký tự.` };
  }
  return { ok: true, value: { name: n, className: c } };
}
