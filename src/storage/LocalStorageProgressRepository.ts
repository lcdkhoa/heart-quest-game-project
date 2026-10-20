import type { Progress } from "@/domain/progress";
import { MemoryProgressRepository } from "./MemoryProgressRepository";
import { STORAGE_KEY, type ProgressRepository } from "./ProgressRepository";
import { parseProgress } from "./progressSchema";

export class LocalStorageProgressRepository implements ProgressRepository {
  private ok = true;
  private memory: Progress | null = null;

  get persistent(): boolean {
    return this.ok;
  }

  async load(): Promise<Progress | null> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return this.ok ? null : this.memory;
      return parseProgress(JSON.parse(raw));
    } catch (e) {
      if (e instanceof SyntaxError) return null;
      this.ok = false;
      return this.memory;
    }
  }

  async save(p: Progress): Promise<void> {
    this.memory = p;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      this.memory = null;
    } catch {
      this.ok = false;
    }
  }

  async reset(): Promise<void> {
    this.memory = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      this.ok = false;
    }
  }
}

/** localStorage when reachable, otherwise an in-memory fallback (persistent=false). */
export function createDefaultRepository(): ProgressRepository {
  try {
    if (typeof window === "undefined") return new MemoryProgressRepository();
    void window.localStorage;
    return new LocalStorageProgressRepository();
  } catch {
    return new MemoryProgressRepository();
  }
}
