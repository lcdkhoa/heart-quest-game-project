import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderWithProviders, screen } from "../../../test/render";
import { emptyProgress, type Progress } from "@/domain/progress";
import { MemoryProgressRepository } from "@/storage/MemoryProgressRepository";
import { ProgressProvider } from "@/storage/ProgressProvider";
import RaceClock from "./RaceClock";
import { StageClockContext, type StageClockContextValue } from "./StageClockProvider";

function withPlayer(name = "Lan"): Progress {
  return { ...emptyProgress(), player: { name, className: "8A1" } };
}

describe("RaceClock", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders with role='timer' and aria-label='Đồng hồ thi đua'", async () => {
    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer());

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <RaceClock />
      </ProgressProvider>,
    );

    const timer = await screen.findByRole("timer");
    expect(timer).toBeInTheDocument();
    expect(timer).toHaveAttribute("aria-label", "Đồng hồ thi đua");
    expect(timer).not.toHaveAttribute("aria-live");
  });

  it("displays formatted time and paused status when not running", async () => {
    const repo = new MemoryProgressRepository();
    const progress: Progress = {
      ...withPlayer(),
      chapters: {
        ...emptyProgress().chapters,
        "vuong-quoc-mau": {
          ...emptyProgress().chapters["vuong-quoc-mau"],
          levels: {
            1: {
              raw: 10,
              max: 10,
              errors: 0,
              hints: 0,
              completedAt: "2026-10-20T08:00:00Z",
              elapsedMs: 75000,
            },
          },
        },
      },
    };
    await repo.save(progress);

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <RaceClock />
      </ProgressProvider>,
    );

    const timer = await screen.findByRole("timer");
    expect(timer).toHaveTextContent("01:15");
    expect(timer).toHaveTextContent("Tạm dừng");
  });

  it("ticks and displays running status when live stage is active", async () => {
    const baseTime = 1700000000000;
    vi.setSystemTime(baseTime);

    const repo = new MemoryProgressRepository();
    await repo.save(withPlayer());

    const contextValue: StageClockContextValue = {
      live: {
        stage: { kind: "level", chapter: "vuong-quoc-mau", level: 1 },
        sliceFrom: baseTime,
      },
      setLive: vi.fn(),
      updateSliceFrom: vi.fn(),
    };

    renderWithProviders(
      <ProgressProvider repo={repo}>
        <StageClockContext.Provider value={contextValue}>
          <RaceClock />
        </StageClockContext.Provider>
      </ProgressProvider>,
    );

    const timer = await screen.findByRole("timer");
    expect(timer).toHaveTextContent("00:00");
    expect(timer).toHaveTextContent("Đang chạy");

    // Advance 5 seconds
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByTestId("race-clock-value")).toHaveTextContent("00:05");
  });

  it("renders null if player is not set", async () => {
    const repo = new MemoryProgressRepository();
    await repo.save(emptyProgress());

    const { container } = renderWithProviders(
      <ProgressProvider repo={repo}>
        <RaceClock />
      </ProgressProvider>,
    );

    expect(container.querySelector('[role="timer"]')).toBeNull();
  });
});
