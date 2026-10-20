import { describe, expect, it } from "vitest";
import { pdfFromJpeg } from "./pdf";

describe("pdfFromJpeg", () => {
  const bytes = pdfFromJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 1684, 1190);
  const text = new TextDecoder("latin1").decode(bytes);

  it("writes a well-formed single-page PDF", () => {
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("/MediaBox [0 0 842 595]");
    expect(text).toContain("/Width 1684 /Height 1190");
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
  });

  it("has an xref table whose offsets point at each object", () => {
    const startxref = Number(/startxref\n(\d+)/.exec(text)![1]);
    expect(text.slice(startxref, startxref + 4)).toBe("xref");
    const entries = [...text.slice(startxref).matchAll(/(\d{10}) 00000 n /g)];
    expect(entries).toHaveLength(5);
    entries.forEach((m, i) => {
      const off = Number(m[1]);
      expect(text.slice(off, off + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`);
    });
  });

  it("embeds the JPEG bytes unchanged", () => {
    expect(text).toContain("/Length 4 >>\nstream\nÿØÿÙ\nendstream");
  });
});
