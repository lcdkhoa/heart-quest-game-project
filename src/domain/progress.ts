import type { ChapterSlug } from "@/content/types";

export interface LevelResult {
  raw: number;
  max: number;
  errors: number;
  hints: number;
  completedAt: string;
}

export interface ChapterProgress {
  videoWatchedAt: string | null;
  levels: Partial<Record<number, LevelResult>>;
  clearedAt: string | null;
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
}

function emptyChapter(): ChapterProgress {
  return { videoWatchedAt: null, levels: {}, clearedAt: null };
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
  };
}
