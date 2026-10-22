// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { emptyProgress } from "@/domain/progress";
import { LocalStorageProgressRepository } from "./LocalStorageProgressRepository";
import { MemoryProgressRepository } from "./MemoryProgressRepository";
import { STORAGE_KEY, type ProgressRepository } from "./ProgressRepository";
import { createProgressStore } from "./progressStore";

const NOW = "2026-10-21T00:00:00.000Z";
const clock = () => NOW;

async function ready(repo: ProgressRepository = new MemoryProgressRepository()) {
  const store = createProgressStore(repo, clock);
  await store.dispatch({ type: "markVideoWatched", chapter: "vuong-quoc-mau" });
  return store;
}

describe("progressStore", () => {
  it("starts loading, then ready with emptyProgress when nothing stored", async () => {
    const store = createProgressStore(new MemoryProgressRepository(), clock);
    expect(store.getSnapshot()).toEqual({ status: "loading" });
    await vi.waitFor(() => expect(store.getSnapshot().status).toBe("ready"));
    expect(store.getSnapshot()).toEqual({
      status: "ready",
      progress: emptyProgress(),
      persistent: false,
    });
  });

  it("returns a stable snapshot reference between changes", async () => {
    const store = await ready();
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("dispatch(recordLevel) persists via repo.save", async () => {
    const repo = new MemoryProgressRepository();
    const save = vi.spyOn(repo, "save");
    const store = await ready(repo);
    save.mockClear();
    const outcome = { raw: 10, max: 40, errors: 1, hints: 0 };
    await store.dispatch({ type: "recordLevel", chapter: "vuong-quoc-mau", level: 1, outcome });
    expect(save).toHaveBeenCalledTimes(1);
    const state = store.getSnapshot();
    if (state.status !== "ready") throw new Error("not ready");
    expect(state.progress.chapters["vuong-quoc-mau"].levels[1]).toEqual({
      ...outcome,
      completedAt: NOW,
      elapsedMs: 0,
    });
  });

  it("dispatch(accrueStageTime) saves when time advances, does not save if locked (AC-A4)", async () => {
    const repo = new MemoryProgressRepository();
    const save = vi.spyOn(repo, "save");
    const store = await ready(repo);
    save.mockClear();

    // Not locked: from 0 to 5000ms
    await store.dispatch({
      type: "accrueStageTime",
      stage: { kind: "level", chapter: "vuong-quoc-mau", level: 1 },
      fromMs: 0,
      player: "",
    });
    expect(save).toHaveBeenCalledTimes(1);

    save.mockClear();
    // Same timestamp (no advance) -> should not save
    await store.dispatch({
      type: "accrueStageTime",
      stage: { kind: "level", chapter: "vuong-quoc-mau", level: 1 },
      fromMs: Date.parse(NOW),
      player: "",
    });
    expect(save).not.toHaveBeenCalled();
  });

  it("dispatch(accrueStageTime) returns same identity and does not save when player does not match owner", async () => {
    const repo = new MemoryProgressRepository();
    const save = vi.spyOn(repo, "save");
    const store = createProgressStore(repo, clock);
    await store.dispatch({ type: "setPlayer", player: { name: "Lan", className: "8A1" } });
    save.mockClear();

    const snapshotBefore = store.getSnapshot();
    if (snapshotBefore.status !== "ready") throw new Error("not ready");

    // Action with a different player ("Hùng" vs "Lan")
    await store.dispatch({
      type: "accrueStageTime",
      stage: { kind: "level", chapter: "vuong-quoc-mau", level: 1 },
      fromMs: 0,
      player: "hung",
    });

    expect(save).not.toHaveBeenCalled();
    const snapshotAfter = store.getSnapshot();
    if (snapshotAfter.status !== "ready") throw new Error("not ready");
    expect(snapshotAfter.progress).toBe(snapshotBefore.progress);
  });

  it("notifies subscribers and stops after unsubscribe", async () => {
    const store = await ready();
    const cb = vi.fn();
    const off = store.subscribe(cb);
    await store.dispatch({ type: "solveGate" });
    expect(cb).toHaveBeenCalled();
    off();
    cb.mockClear();
    await store.dispatch({ type: "issueCertificate" });
    expect(cb).not.toHaveBeenCalled();
  });

  it("skips saving when the reducer changes nothing", async () => {
    const repo = new MemoryProgressRepository();
    const store = await ready(repo);
    const save = vi.spyOn(repo, "save");
    await store.dispatch({ type: "markVideoWatched", chapter: "vuong-quoc-mau" });
    expect(save).not.toHaveBeenCalled();
  });

  it("reset empties progress and calls repo.reset", async () => {
    const repo = new MemoryProgressRepository();
    const reset = vi.spyOn(repo, "reset");
    const store = await ready(repo);
    await store.dispatch({ type: "reset" });
    expect(reset).toHaveBeenCalled();
    const state = store.getSnapshot();
    if (state.status !== "ready") throw new Error("not ready");
    expect(state.progress).toEqual(emptyProgress());
  });

  it("reloads when a 'storage' event for STORAGE_KEY arrives (other tab)", async () => {
    const repo = new MemoryProgressRepository();
    const store = await ready(repo);
    const off = store.subscribe(() => {});
    await repo.save({ ...emptyProgress(), gateSolvedAt: "other-tab" });
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    await vi.waitFor(() => {
      const s = store.getSnapshot();
      expect(s.status === "ready" && s.progress.gateSolvedAt).toBe("other-tab");
    });
    off();
  });

  it("ignores storage events for other keys", async () => {
    const repo = new MemoryProgressRepository();
    const store = await ready(repo);
    const off = store.subscribe(() => {});
    const before = store.getSnapshot();
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
    await Promise.resolve();
    expect(store.getSnapshot()).toBe(before);
    off();
  });

  it("flips persistent to false when save makes the repo non-persistent", async () => {
    let persistent = true;
    const inner = new MemoryProgressRepository();
    const repo: ProgressRepository = {
      load: () => inner.load(),
      save: async (p) => {
        persistent = false;
        await inner.save(p);
      },
      reset: () => inner.reset(),
      get persistent() {
        return persistent;
      },
    };
    const store = createProgressStore(repo, clock);
    await store.dispatch({ type: "solveGate" });
    const s = store.getSnapshot();
    expect(s.status === "ready" && s.persistent).toBe(false);
  });

  it("resets to emptyProgress when another tab clears storage", async () => {
    localStorage.clear();
    const store = createProgressStore(new LocalStorageProgressRepository(), clock);
    const off = store.subscribe(() => {});
    await store.dispatch({ type: "solveGate" });
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: null }));
    await vi.waitFor(() => {
      const s = store.getSnapshot();
      expect(s.status === "ready" && s.progress).toEqual(emptyProgress());
    });
    off();
  });
});
