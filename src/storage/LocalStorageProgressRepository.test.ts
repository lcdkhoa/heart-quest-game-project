// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyProgress } from "@/domain/progress";
import {
  createDefaultRepository,
  LocalStorageProgressRepository,
} from "./LocalStorageProgressRepository";
import { MemoryProgressRepository } from "./MemoryProgressRepository";
import { STORAGE_KEY } from "./ProgressRepository";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("LocalStorageProgressRepository", () => {
  it("round-trips saved progress", async () => {
    const repo = new LocalStorageProgressRepository();
    const p = { ...emptyProgress(), gateSolvedAt: "t" };
    await repo.save(p);
    expect(await new LocalStorageProgressRepository().load()).toEqual(p);
  });

  it("returns null when nothing is stored", async () => {
    expect(await new LocalStorageProgressRepository().load()).toBeNull();
  });

  it("returns null and keeps working when stored JSON is corrupt", async () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(await new LocalStorageProgressRepository().load()).toBeNull();
  });

  it("rejects data that fails the schema (e.g. negative raw)", async () => {
    const bad = emptyProgress();
    bad.chapters["vuong-quoc-mau"].levels[1] = {
      raw: -1,
      max: 40,
      errors: 0,
      hints: 0,
      completedAt: "t",
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    expect(await new LocalStorageProgressRepository().load()).toBeNull();
  });

  it("rejects raw greater than max", async () => {
    const bad = emptyProgress();
    bad.chapters["vuong-quoc-mau"].levels[1] = {
      raw: 41,
      max: 40,
      errors: 0,
      hints: 0,
      completedAt: "t",
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bad));
    expect(await new LocalStorageProgressRepository().load()).toBeNull();
  });

  it("swallows QuotaExceededError on save and flips persistent to false", async () => {
    const repo = new LocalStorageProgressRepository();
    expect(repo.persistent).toBe(true);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    await expect(repo.save(emptyProgress())).resolves.toBeUndefined();
    expect(repo.persistent).toBe(false);
  });

  it("reset removes the stored key", async () => {
    const repo = new LocalStorageProgressRepository();
    await repo.save(emptyProgress());
    await repo.reset();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe("createDefaultRepository", () => {
  it("uses localStorage when available", () => {
    expect(createDefaultRepository().persistent).toBe(true);
  });

  it("reports persistent=false when accessing localStorage throws", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    const repo = createDefaultRepository();
    expect(repo).toBeInstanceOf(MemoryProgressRepository);
    expect(repo.persistent).toBe(false);
  });
});
