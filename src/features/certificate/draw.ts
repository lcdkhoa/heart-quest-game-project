import { BADGE_COLORS, BADGE_PATHS, BADGE_RADIUS, type BadgeKind } from "./badges";
import { fitFontSize } from "./fit";
import type { CertificateData } from "./data";

export const CERT_WIDTH = 1684;
export const CERT_HEIGHT = 1190;

// Canvas cannot read CSS variables reliably, so the parchment palette lives here.
const INK = "#4a2f1a";
const INK_SOFT = "#7a5535";
const PAPER_LIGHT = "#fbf1d6";
const PAPER_MID = "#f2dfae";
const PAPER_DARK = "#e3c98a";
const ROLL_LIGHT = "#d9b97a";
const ROLL_DARK = "#a77b43";
const WAX = "#b3202a";
const WAX_DARK = "#7d1219";

type Ctx = CanvasRenderingContext2D;

/** Fixed certificate copy, shared by the canvas renderer and the HTML view. */
export const CERT_COPY = {
  kicker: "HEART QUEST · KHOA HỌC TỰ NHIÊN 8",
  title: "GIẤY CHỨNG NHẬN",
  award: "NHÀ THÁM HIỂM SỰ SỐNG",
  grantedTo: "Trao tặng học sinh",
  body: [
    "Đã xuất sắc hoàn thành hành trình Giải cứu cơ thể – Mật mã Sự sống,",
    "vượt qua ba vùng đất và khôi phục Hệ thống Sự sống.",
  ],
  regions: "3 / 3 vùng đất đã giải cứu",
  signature: "Hồng Hồng phiêu lưu kí",
  points: (total: number) => `${total} / 300 điểm`,
  dateLine: (date: string) => (date ? `Ngày hoàn thành: ${date}` : ""),
} as const;

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function heartPath(ctx: Ctx, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.9);
  ctx.bezierCurveTo(cx - r * 1.6, cy - r * 0.1, cx - r * 0.7, cy - r * 1.2, cx, cy - r * 0.4);
  ctx.bezierCurveTo(cx + r * 0.7, cy - r * 1.2, cx + r * 1.6, cy - r * 0.1, cx, cy + r * 0.9);
  ctx.closePath();
}

function drawRoll(ctx: Ctx, y: number): void {
  const g = ctx.createLinearGradient(0, y, 0, y + 70);
  g.addColorStop(0, ROLL_LIGHT);
  g.addColorStop(0.5, PAPER_LIGHT);
  g.addColorStop(1, ROLL_DARK);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(60, y, CERT_WIDTH - 120, 70, 35);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const x of [60, CERT_WIDTH - 60]) {
    ctx.fillStyle = ROLL_DARK;
    ctx.beginPath();
    ctx.ellipse(x, y + 35, 18, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawPaper(ctx: Ctx): void {
  const g = ctx.createRadialGradient(
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2,
    100,
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2,
    CERT_WIDTH * 0.65,
  );
  g.addColorStop(0, PAPER_LIGHT);
  g.addColorStop(0.7, PAPER_MID);
  g.addColorStop(1, PAPER_DARK);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);

  // light grain drawn as tiny strokes
  const rnd = seeded(8);
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 900; i++) {
    const x = rnd() * CERT_WIDTH;
    const y = rnd() * CERT_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rnd() * 10 - 5, y + rnd() * 6 - 3);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawBorder(ctx: Ctx): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(110, 130, CERT_WIDTH - 220, CERT_HEIGHT - 260);
  ctx.lineWidth = 2;
  ctx.strokeRect(124, 144, CERT_WIDTH - 248, CERT_HEIGHT - 288);
}

function drawSeal(ctx: Ctx, cx: number, cy: number): void {
  const rnd = seeded(21);
  ctx.fillStyle = WAX;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = 62 + rnd() * 8;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = WAX_DARK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PAPER_LIGHT;
  heartPath(ctx, cx, cy - 2, 20);
  ctx.fill();
}

/** Kicker line: a heart drawn from the shared badge path (no glyph), then the text, centred together. */
function drawKicker(ctx: Ctx, cx: number, baseline: number): void {
  const heartScale = 0.45;
  const heartWidth = 56 * heartScale; // HEART path spans roughly ±28 on x
  const gap = 12;
  const textWidth = ctx.measureText(CERT_COPY.kicker).width;
  const left = cx - (heartWidth + gap + textWidth) / 2;
  ctx.save();
  ctx.translate(left + heartWidth / 2, baseline - 10 + 3 * heartScale);
  ctx.scale(heartScale, heartScale);
  ctx.fill(new Path2D(BADGE_PATHS.heart));
  ctx.restore();
  ctx.textAlign = "left";
  ctx.fillText(CERT_COPY.kicker, left + heartWidth + gap, baseline);
  ctx.textAlign = "center";
}

/** Relic badges drawn with paths (no emoji glyphs); geometry shared with the HTML view. */
function drawBadge(ctx: Ctx, kind: BadgeKind, cx: number, cy: number): void {
  ctx.lineWidth = 4;
  ctx.strokeStyle = BADGE_COLORS.ink;
  ctx.fillStyle = BADGE_COLORS.paper;
  ctx.beginPath();
  ctx.arc(cx, cy, BADGE_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = BADGE_COLORS[kind];
  ctx.fill(new Path2D(BADGE_PATHS[kind]));
  ctx.restore();
}

export function drawCertificate(
  ctx: Ctx,
  data: CertificateData,
  fonts: { title: string; body: string },
): void {
  const W = CERT_WIDTH;
  const cx = W / 2;
  drawPaper(ctx);
  drawBorder(ctx);
  drawRoll(ctx, 50);
  drawRoll(ctx, CERT_HEIGHT - 120);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = WAX;
  ctx.font = `600 28px ${fonts.body}`;
  drawKicker(ctx, cx, 205);

  ctx.fillStyle = INK;
  ctx.font = `700 84px ${fonts.title}`;
  ctx.fillText(CERT_COPY.title, cx, 300);

  ctx.fillStyle = INK_SOFT;
  ctx.font = `600 36px ${fonts.body}`;
  ctx.fillText(CERT_COPY.award, cx, 355);

  ctx.font = `400 30px ${fonts.body}`;
  ctx.fillText(CERT_COPY.grantedTo, cx, 425);

  const maxName = W - 2 * 160;
  const nameSize = fitFontSize((s) => {
    ctx.font = `700 ${s}px ${fonts.title}`;
    return ctx.measureText(data.name).width;
  }, maxName);
  ctx.font = `700 ${nameSize}px ${fonts.title}`;
  ctx.fillStyle = WAX;
  ctx.fillText(data.name, cx, 535, maxName);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 300, 560);
  ctx.lineTo(cx + 300, 560);
  ctx.stroke();

  ctx.fillStyle = INK_SOFT;
  ctx.font = `600 34px ${fonts.body}`;
  ctx.fillText(data.classLabel, cx, 612);

  ctx.fillStyle = INK;
  ctx.font = `400 32px ${fonts.body}`;
  ctx.fillText(CERT_COPY.body[0], cx, 690);
  ctx.fillText(CERT_COPY.body[1], cx, 735);

  drawBadge(ctx, "drop", cx - 130, 815);
  drawBadge(ctx, "shield", cx, 815);
  drawBadge(ctx, "heart", cx + 130, 815);

  ctx.fillStyle = INK;
  ctx.font = `700 40px ${fonts.title}`;
  ctx.fillText(data.rank, cx, 925);
  ctx.font = `600 30px ${fonts.body}`;
  ctx.fillText(CERT_COPY.points(data.total), cx, 970);

  ctx.textAlign = "left";
  ctx.font = `400 26px ${fonts.body}`;
  ctx.fillStyle = INK_SOFT;
  // Baselines stay >= 19px above the inner border (y=1046) so descenders clear it.
  const dateLine = CERT_COPY.dateLine(data.completedDate);
  if (dateLine) ctx.fillText(dateLine, 190, 990);
  ctx.fillText(CERT_COPY.regions, 190, 1020);

  ctx.textAlign = "right";
  ctx.font = `italic 400 32px ${fonts.title}`;
  ctx.fillStyle = INK;
  ctx.fillText(CERT_COPY.signature, W - 190, 1020);
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W - 520, 1032);
  ctx.lineTo(W - 190, 1032);
  ctx.stroke();

  drawSeal(ctx, W - 270, 880);
  ctx.textAlign = "center";
}
