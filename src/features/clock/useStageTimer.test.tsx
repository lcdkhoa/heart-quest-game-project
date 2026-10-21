import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderWithProviders } from "../../../test/render";
import { emptyProgress, type Progress } from "@/domain/progress";
import { MemoryProgressRepository } from "@/storage/MemoryProgressRepository";
import { ProgressProvider, useProgressDispatch } from "@/storage/ProgressProvider";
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
      vi.advanceTimersByTime(5500);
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
      vi.advanceTimersByTime(3000);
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
      vi.advanceTimersByTime(2000);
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
});
