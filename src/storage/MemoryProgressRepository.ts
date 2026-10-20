import type { Progress } from "@/domain/progress";
import type { ProgressRepository } from "./ProgressRepository";

export class MemoryProgressRepository implements ProgressRepository {
  readonly persistent = false;
  private data: Progress | null = null;

  async load(): Promise<Progress | null> {
    return this.data;
  }

  async save(p: Progress): Promise<void> {
    this.data = p;
  }

  async reset(): Promise<void> {
    this.data = null;
  }
}
