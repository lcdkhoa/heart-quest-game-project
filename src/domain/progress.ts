import type { ChapterSlug } from "@/content/types";

export interface LevelResult {
  raw: number;
  max: number;
  errors: number;
  hints: number;
  completedAt: string;
  elapsedMs?: number;
}

export interface ChapterProgress {
  videoWatchedAt: string | null;
  levels: Partial<Record<number, LevelResult>>;
  clearedAt: string | null;
  pendingMs?: Partial<Record<number, number>>;
}

export interface Player {
  name: string;
  className: string;
}

export interface Progress {
  player: Player | null;
  chapters: Record<ChapterSlug, ChapterProgress>;
  gateSolvedAt: string | null;
  certificateIssuedAt: string | null;
  gateElapsedMs: number;
  gatePendingMs: number;
  clockCoveredUntil: number;
}

function emptyChapter(): ChapterProgress {
  return { videoWatchedAt: null, levels: {}, clearedAt: null, pendingMs: {} };
}

export function emptyProgress(): Progress {
  return {
    player: null,
    chapters: {
      "vuong-quoc-mau": emptyChapter(),
      "phao-dai-mien-dich": emptyChapter(),
      "me-cung-trai-tim": emptyChapter(),
    },
    gateSolvedAt: null,
    certificateIssuedAt: null,
    gateElapsedMs: 0,
    gatePendingMs: 0,
    clockCoveredUntil: 0,
  };
}
