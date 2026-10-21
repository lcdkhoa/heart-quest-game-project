import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen } from "../../../test/render";
import AntigenLevel from "./AntigenLevel";
import { fits, SHAPE_NAME } from "./bindingShapes";
import { ANTIGEN_OPTIONS, ANTIGEN_Q, ANTIGEN_ROUNDS, ANTIGEN_WRONG_PICK } from "./content";

const mockPlay = vi.fn();
vi.mock("@/audio/AudioProvider", () => ({ useAudio: () => ({ play: mockPlay }) }));

let mockReducedMotion = false;
vi.mock("@/components/icons/useReducedMotion", () => ({
  useReducedMotion: () => mockReducedMotion,
}));

function setup() {
  const onComplete = vi.fn();
  const view = renderWithProviders(<AntigenLevel onComplete={onComplete} />);
  return { onComplete, ...view };
}

/** Synchronous click for fake-timer tests (user-event's async wrapper stalls on faked timers). */
const click = (el: HTMLElement) => act(() => void fireEvent.click(el));

/** Resolves antibody button index for a round according to fits(epitope, paratope). */
function matchingButton(roundIdx: number) {
  const r = ANTIGEN_ROUNDS[roundIdx];
  const idx = r.paratopes.findIndex((p) => fits(r.epitope, p));
  const p = r.paratopes[idx];
  return screen.getByRole("button", {
    name: new RegExp(`^Kháng thể ${idx + 1}, vùng gắn lõm hình ${SHAPE_NAME[p]}$`),
  });
}

function mismatchingButton(roundIdx: number) {
  const r = ANTIGEN_ROUNDS[roundIdx];
  const idx = r.paratopes.findIndex((p) => !fits(r.epitope, p));
  const p = r.paratopes[idx];
  return screen.getByRole("button", {
    name: new RegExp(`^Kháng thể ${idx + 1}, vùng gắn lõm hình ${SHAPE_NAME[p]}$`),
  });
}

beforeEach(() => {
  mockPlay.mockClear();
  mockReducedMotion = false;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("AntigenLevel", () => {
  it("đi đường hoàn hảo được 100", async () => {
    vi.useFakeTimers();
    const { onComplete } = setup();

    // Round 1
    click(matchingButton(0));
    expect(mockPlay).toHaveBeenCalledWith("success");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Round 2
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    click(matchingButton(1));
    expect(screen.getByText(ANTIGEN_Q)).toBeInTheDocument();

    // Question
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();

    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("chữ hiển thị không có tên hình nào (SHAPE_NAME), aria-label có", () => {
    setup();
    // Spoken names in SHAPE_NAME must not appear as visible text
    for (const shape of Object.values(SHAPE_NAME)) {
      expect(screen.queryByText(new RegExp(`^${shape}$`, "i"))).not.toBeInTheDocument();
    }
    // But must be present in accessible names (aria-label)
    const r0 = ANTIGEN_ROUNDS[0];
    const matchIdx = r0.paratopes.findIndex((p) => fits(r0.epitope, p));
    const p = r0.paratopes[matchIdx];
    expect(
      screen.getByRole("button", {
        name: new RegExp(`^Kháng thể ${matchIdx + 1}, vùng gắn lõm hình ${SHAPE_NAME[p]}$`),
      }),
    ).toBeInTheDocument();
  });

  it("chọn sai thì +1 lỗi, đúng một '❌', không nút nào bị disabled", () => {
    setup();
    const wrongBtn = mismatchingButton(0);
    fireEvent.click(wrongBtn);

    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`❌ ${ANTIGEN_WRONG_PICK}`))).toBeInTheDocument();

    // Exactly one "❌" in status
    const statusText = screen.getByRole("status").textContent ?? "";
    const crosses = statusText.match(/❌/g);
    expect(crosses).toHaveLength(1);

    // No button disabled on error
    const buttons = screen.getAllByRole("button", { name: /^Kháng thể/ });
    for (const b of buttons) {
      expect(b).not.toBeDisabled();
    }
  });

  it("kháng thể khớp không bao giờ báo lỗi ở cả 2 vòng", async () => {
    vi.useFakeTimers();
    setup();

    // Round 1 right pick
    click(matchingButton(0));
    expect(screen.getByText(/Lỗi: 0/)).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Round 2 right pick
    click(matchingButton(1));
    expect(screen.getByText(/Lỗi: 0/)).toBeInTheDocument();
    expect(mockPlay).toHaveBeenCalledWith("success");
    expect(mockPlay).not.toHaveBeenCalledWith("error");
  });

  it("chọn đúng trong lúc đang rung sai thì thành công, không thêm lỗi", () => {
    vi.useFakeTimers();
    setup();

    // Trigger wrong pick (starts shake/vibration)
    click(mismatchingButton(0));
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();

    // Before vibration finishes, click the matching antibody
    click(matchingButton(0));
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument(); // No extra error!
    expect(mockPlay).toHaveBeenCalledWith("success");
  });

  it("bấm đúng liên tiếp nhiều lần chỉ có 1 lần thành công, play('success') gọi 1 lần, 1 lần sang vòng", async () => {
    vi.useFakeTimers();
    setup();

    const rightBtn = matchingButton(0);
    click(rightBtn);
    click(rightBtn);
    click(rightBtn);

    expect(mockPlay).toHaveBeenCalledTimes(1);
    expect(mockPlay).toHaveBeenCalledWith("success");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Transitions to round 2 once
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    expect(screen.getByText(/Mẫu 2\/2/)).toBeInTheDocument();
  });

  it("1 sai được 85, 2 sai được 70", async () => {
    vi.useFakeTimers();

    // Case A: 1 error
    {
      const first = setup();
      click(mismatchingButton(0)); // 1 error
      click(matchingButton(0));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(700);
      });
      click(matchingButton(1));
      click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
      click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
      expect(first.onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
      first.unmount();
    }

    // Case B: 2 errors
    {
      const second = setup();
      click(mismatchingButton(0)); // error 1
      click(mismatchingButton(0)); // error 2
      click(matchingButton(0));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(700);
      });
      click(matchingButton(1));
      click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
      click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
      expect(second.onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 0 });
      second.unmount();
    }
  });

  it("1 gợi ý được 85", async () => {
    vi.useFakeTimers();
    const { onComplete } = setup();

    click(screen.getByRole("button", { name: "💡 Gợi ý" }));
    expect(screen.getByText(/Gợi ý: 1/)).toBeInTheDocument();

    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    click(matchingButton(1));
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 1 });
  });

  it("reduced-motion tắt hiệu ứng", () => {
    mockReducedMotion = true;
    const { container } = setup();
    const stage = container.querySelector('[role="img"]');
    expect(stage).toHaveAttribute("data-motion", "reduced");
  });

  it("chọn đúng ở 14,9 s thì không hết giờ", async () => {
    vi.useFakeTimers();
    setup();

    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Advance to 14.9s
    await act(async () => {
      await vi.advanceTimersByTimeAsync(14900);
    });

    // Select right antibody at 14.9s
    click(matchingButton(1));

    // Advance past 15s
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });

    expect(screen.queryByText(/Hết giờ!/)).not.toBeInTheDocument();
    expect(screen.getByText(ANTIGEN_Q)).toBeInTheDocument();
  });

  it("hết giờ tính 1 lỗi, Thử lại đưa đồng hồ về 15 s và xoá rung, kết quả 85", async () => {
    vi.useFakeTimers();
    const { onComplete } = setup();

    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Timeout in round 2
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15200);
    });

    expect(screen.getByRole("heading", { name: /Hết giờ!/ })).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();

    click(screen.getByRole("button", { name: "Thử lại vòng tốc độ" }));
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();

    click(matchingButton(1));
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("unmount giữa lúc rung, khớp, nghỉ hay đếm ngược thì không còn timer, không gọi onComplete", async () => {
    vi.useFakeTimers();

    // Mid-vibration unmount
    {
      const first = setup();
      click(mismatchingButton(0));
      const active = vi.getTimerCount();
      first.unmount();
      expect(first.onComplete).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBeLessThan(active);
    }

    // Mid-pause unmount
    {
      const second = setup();
      click(matchingButton(0));
      const active = vi.getTimerCount();
      second.unmount();
      expect(second.onComplete).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBeLessThan(active);
    }

    // Mid-countdown unmount
    {
      const third = setup();
      click(matchingButton(0));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(700);
      });
      expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
      const racing = vi.getTimerCount();
      expect(racing).toBeGreaterThan(0);
      third.unmount();
      expect(third.onComplete).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  it("câu hỏi cuối: sai thì +1 lỗi; đúng thì hiện HOÀN THÀNH! và khóa các lựa chọn", async () => {
    vi.useFakeTimers();
    setup();

    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    click(matchingButton(1));

    // Wrong answer
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[1] }));
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();

    // Right answer
    click(screen.getByRole("button", { name: ANTIGEN_OPTIONS[0] }));
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();

    for (const opt of ANTIGEN_OPTIONS) {
      expect(screen.getByRole("button", { name: opt })).toBeDisabled();
    }
  });
});
