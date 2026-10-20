import { act, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import AntigenLevel from "./AntigenLevel";
import { ANTIGEN_OPTIONS, ANTIGEN_Q } from "./content";

// Sound is not under test here and the audio engine owns a global interval,
// which would blur the "no stray timers" assertions below.
vi.mock("@/audio/AudioProvider", () => ({ useAudio: () => ({ play: vi.fn() }) }));

function setup() {
  const onComplete = vi.fn();
  const view = renderWithProviders(<AntigenLevel onComplete={onComplete} />);
  return { onComplete, ...view };
}

const antibody = (symbolName: string) =>
  screen.getByRole("button", { name: new RegExp(`vị trí gắn hình ${symbolName}$`) });
const answer = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

/** Synchronous click for fake-timer tests (user-event's async wrapper stalls on faked timers). */
const click = (el: HTMLElement) => act(() => void fireEvent.click(el));

afterEach(() => {
  vi.useRealTimers();
});

describe("AntigenLevel", () => {
  it("round 1 + round 2 (timed) + MCQ all correct → 100", async () => {
    const { onComplete } = setup();
    expect(screen.getByText(/Kháng nguyên A · TAM GIÁC/)).toBeInTheDocument();
    await userEvent.click(antibody("TAM GIÁC"));
    expect(screen.getByText(/Ghép chính xác! Chuẩn bị vòng tốc độ/)).toBeInTheDocument();
    expect(await screen.findByText(/Kháng nguyên B · HÌNH TRÒN/)).toBeInTheDocument();
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();
    await userEvent.click(antibody("HÌNH TRÒN"));
    expect(screen.getByText(ANTIGEN_Q)).toBeInTheDocument();
    await answer(0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    for (const t of ANTIGEN_OPTIONS) expect(screen.getByRole("button", { name: t })).toBeDisabled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("a mismatching symbol and a wrong MCQ answer each count an error", async () => {
    const { onComplete } = setup();
    await userEvent.click(antibody("HÌNH TRÒN"));
    expect(screen.getByText(/Chưa khớp: HÌNH TRÒN khác TAM GIÁC/)).toBeInTheDocument();
    await userEvent.click(antibody("TAM GIÁC"));
    await screen.findByText(/Kháng nguyên B/);
    await userEvent.click(antibody("HÌNH TRÒN"));
    await answer(1);
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 0 });
  });

  it("timeout in round 2 counts 1 error and offers 'Thử lại'", async () => {
    vi.useFakeTimers();
    const { onComplete } = setup();
    click(antibody("TAM GIÁC"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15200);
    });
    expect(screen.getByRole("heading", { name: /Hết giờ!/ })).toBeInTheDocument();
    expect(screen.getByText(/Bạn có thể làm lại vòng tốc độ/)).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1 · Gợi ý: 0/)).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Thử lại vòng tốc độ" }));
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();
    click(antibody("HÌNH TRÒN"));
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("clears its own timers on unmount (round pause and countdown)", async () => {
    vi.useFakeTimers();
    // Other libraries may hold a timer of their own, so compare before/after unmount.
    const first = setup();
    click(antibody("TAM GIÁC")); // schedules the round pause
    const pausing = vi.getTimerCount();
    first.unmount();
    expect(vi.getTimerCount()).toBe(pausing - 1);

    const second = setup();
    click(antibody("TAM GIÁC"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    const racing = vi.getTimerCount();
    second.unmount();
    expect(vi.getTimerCount()).toBe(racing - 1); // the 100 ms countdown interval
  });
});
