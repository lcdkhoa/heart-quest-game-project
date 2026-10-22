import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderWithProviders } from "../../../test/render";
import { emptyProgress, type Progress } from "@/domain/progress";
import { totalElapsedMs } from "@/domain/stageClock";
import { MemoryProgressRepository } from "@/storage/MemoryProgressRepository";
import { ProgressProvider, useProgress, useProgressDispatch } from "@/storage/ProgressProvider";
import { StageClockProvider, useStageClock } from "./StageClockProvider";
import { useStageTimer } from "./useStageTimer";

function withPlayer(name = "Lan"): Progress {
  return { ...emptyProgress(), player: { name, className: "8A1" } };
}

function TestTimerHarness({
  running,
  onSlice,
}: {
  running: boolean;
  onSlice?: (sliceFrom: number) => void;
}) {
  const { getSliceFrom } = useStageTimer(
    { kind: "level", chapter: "vuong-quoc-mau", level: 1 },
    running,
  );
  if (onSlice) {
    onSlice(getSliceFrom());
  }
  return null;
}

describe("useStageTimer & StageClockProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("flushes accrueStageTime on 5s interval while running", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer());

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <TestTimerHarness running={true} />
        </StageClockProvider>
      </ProgressProvider>,
    );

    // Advance 5.5s
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5500);
    });

    const saved = await repo.load();
    const pending = saved?.chapters["vuong-quoc-mau"].pendingMs?.[1];
    expect(pending).toBeGreaterThanOrEqual(5000);
  });

  it("flushes on visibilitychange", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer());

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <TestTimerHarness running={true} />
        </StageClockProvider>
      </ProgressProvider>,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
      document.dispatchEvent(new Event("visibilitychange"));
    });

    const saved = await repo.load();
    const pending = saved?.chapters["vuong-quoc-mau"].pendingMs?.[1];
    expect(pending).toBeGreaterThanOrEqual(3000);
  });

  it("flushes on pagehide", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer());

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <TestTimerHarness running={true} />
        </StageClockProvider>
      </ProgressProvider>,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
      window.dispatchEvent(new Event("pagehide"));
    });

    const saved = await repo.load();
    const pending = saved?.chapters["vuong-quoc-mau"].pendingMs?.[1];
    expect(pending).toBeGreaterThanOrEqual(2000);
  });

  it("AC-A13: player name change resets sliceFrom in StageClockProvider", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer("Lan"));

    let latestSlice = 0;
    function Reader() {
      const clock = useStageClock();
      const slice = clock?.live?.sliceFrom ?? 0;
      useEffect(() => {
        if (slice > 0) latestSlice = slice;
      }, [slice]);
      return null;
    }

    function NameChanger() {
      const dispatch = useProgressDispatch();
      return (
        <button
          onClick={() => {
            void dispatch({ type: "setPlayer", player: { name: "Hùng", className: "8A1" } });
          }}
        >
          Change Name
        </button>
      );
    }

    const { getByRole } = renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <TestTimerHarness running={true} />
          <Reader />
          <NameChanger />
        </StageClockProvider>
      </ProgressProvider>,
    );

    expect(latestSlice).toBe(baseTime);

    // Advance time and trigger name change
    await act(async () => {
      vi.advanceTimersByTime(10000);
    });

    await act(async () => {
      getByRole("button", { name: "Change Name" }).click();
    });

    // The sliceFrom should have been updated to the new now
    expect(latestSlice).toBe(baseTime + 10000);
  });

  it("AC-A13: running stage timer does not credit player A's elapsed time to player B on rename", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer("Lan"));

    function NameChanger() {
      const dispatch = useProgressDispatch();
      return (
        <button
          onClick={() => {
            void dispatch({ type: "setPlayer", player: { name: "Hùng", className: "8A1" } });
          }}
        >
          Change Name
        </button>
      );
    }

    const { getByRole, unmount } = renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <TestTimerHarness running={true} />
          <NameChanger />
        </StageClockProvider>
      </ProgressProvider>,
    );

    // Running at mission 1 for player Lan: advance 3 seconds
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    // Rename to player Hùng
    await act(async () => {
      getByRole("button", { name: "Change Name" }).click();
    });

    // Unmount harness (triggers unmount/flush)
    await act(async () => {
      unmount();
    });

    const saved = await repo.load();
    expect(saved?.player?.name).toBe("Hùng");
    const pending = saved?.chapters["vuong-quoc-mau"].pendingMs?.[1] ?? 0;
    expect(pending).toBe(0);
    expect(totalElapsedMs(saved ?? emptyProgress())).toBe(0);
  });

  it("AC-A13: guard unmounts timer on rename without leaking elapsed time to new player", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer("Lan"));

    function Timer() {
      useStageTimer({ kind: "level", chapter: "vuong-quoc-mau", level: 1 }, true);
      return null;
    }

    // Mimics RouteGuard: only renders the level while the original player owns the progress.
    function Guard() {
      const s = useProgress();
      if (s.status !== "ready" || s.progress.player?.name !== "Lan") return null;
      return <Timer />;
    }

    function Rename() {
      const dispatch = useProgressDispatch();
      return (
        <button
          onClick={() => {
            void dispatch({ type: "setPlayer", player: { name: "Hùng", className: "8A1" } });
          }}
        >
          Rename
        </button>
      );
    }

    const { getByRole } = renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockProvider>
          <Guard />
          <Rename />
        </StageClockProvider>
      </ProgressProvider>,
    );

    await vi.advanceTimersByTimeAsync(3000);
    getByRole("button", { name: "Rename" }).click();
    await vi.advanceTimersByTimeAsync(10);

    const loaded = await repo.load();
    expect(totalElapsedMs(loaded!)).toBe(0);
  });
});
