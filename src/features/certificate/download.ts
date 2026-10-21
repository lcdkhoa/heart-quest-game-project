import { drawCertificate, CERT_HEIGHT, CERT_WIDTH } from "./draw";
import type { CertificateData } from "./data";
import { pdfFromJpeg } from "./pdf";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Resolves once the given CSS font-family stacks are loaded; never rejects; missing fonts fall back.
 * No-op where the Font Loading API is missing.
 */
export async function loadCertFonts(families: { title: string; body: string }): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.allSettled([
    document.fonts.load(`700 40px ${families.title}`),
    document.fonts.load(`400 30px ${families.body}`),
    document.fonts.load(`600 30px ${families.body}`),
  ]);
}

/** Draws the certificate to a canvas (after fonts load) and wraps it in a one-page A4 PDF. Throws on failure. */
export async function buildCertificatePdf(
  data: CertificateData,
  families: { title: string; body: string },
): Promise<Blob> {
  await loadCertFonts(families);
  const canvas = document.createElement("canvas");
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  drawCertificate(ctx, data, families);
  const base64 = canvas.toDataURL("image/jpeg", 0.93).split(",")[1];
  if (!base64) throw new Error("Canvas export failed");
  const raw = atob(base64);
  const jpeg = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) jpeg[i] = raw.charCodeAt(i);
  return new Blob([pdfFromJpeg(jpeg, CERT_WIDTH, CERT_HEIGHT) as BlobPart], {
    type: "application/pdf",
  });
}
