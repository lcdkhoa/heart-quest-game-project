import type { ComponentType } from "react";
import type { ChapterSlug } from "@/content/types";
import Lessons from "@/games/phao-dai-mien-dich/Lessons";

/** Extra content under the reward card, keyed by chapter. */
export const rewardExtras: Partial<Record<ChapterSlug, ComponentType>> = {
  "phao-dai-mien-dich": Lessons,
};
