export const PDF_FILENAME = "HongHongPhieuLuuKi_GiayChungNhan.pdf";

/** Wrap a JPEG in a single-page A4-landscape (842x595 pt) PDF. Byte layout ported from the baseline. */
export function pdfFromJpeg(jpeg: Uint8Array, width: number, height: number): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [0];
  let size = 0;
  const add = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    parts.push(b);
    size += b.length;
  };
  const obj = (i: number, begin: string, bin?: Uint8Array, end?: string) => {
    offsets[i] = size;
    add(`${i} 0 obj\n${begin}`);
    if (bin) add(bin);
    if (end) add(end);
    add("\nendobj\n");
  };

  add("%PDF-1.4\n%HQ\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>",
  );
  obj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    "\nendstream",
  );
  const content = "q\n842 0 0 595 0 0 cm\n/Im1 Do\nQ\n";
  obj(5, `<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`);
  const xr = size;
  add("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) add(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);

  const out = new Uint8Array(size);
  let pos = 0;
  for (const b of parts) {
    out.set(b, pos);
    pos += b.length;
  }
  return out;
}
