import type { Progress } from "@/domain/progress";

/** Storage seam: swap for a backend-backed implementation later. */
export interface ProgressRepository {
  load(): Promise<Progress | null>;
  save(p: Progress): Promise<void>;
  reset(): Promise<void>;
  /** False when progress only lives in memory (storage blocked or full). */
  readonly persistent: boolean;
}

export const STORAGE_KEY = "heart_quest_progress";
