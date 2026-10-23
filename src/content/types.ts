import type { BadgeKind } from "@/features/certificate/badges";

export type ChapterSlug = "vuong-quoc-mau" | "phao-dai-mien-dich" | "me-cung-trai-tim";

export interface LevelDef {
  index: number; // starts at 1
  title: string;
  max: number;
}

export interface ChapterDef {
  slug: ChapterSlug;
  order: 1 | 2 | 3;
  name: string;
  label: string;
  mapName: string;
  mapLabel: string;
  theme: string;
  intro: string;
  rewardText: string;
  image: string;
  mp4: string;
  youtubeId: string | null;
  durationLabel: string;
  relicKind: BadgeKind;
  relicName: string;
  mapRelicName: string;
  relicRole: string;
  levels: readonly LevelDef[];
}
