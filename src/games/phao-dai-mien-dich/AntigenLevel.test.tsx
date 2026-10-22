import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen } from "../../../test/render";
import AntigenLevel from "./AntigenLevel";
import { fits, SHAPE_NAME } from "./bindingShapes";
import { ANTIGEN_ROUNDS, ANTIGEN_WRONG_PICK } from "./content";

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

const visibleText = (container: HTMLElement) => container.textContent ?? "";
function assertNoShapeNameLeakage(container: HTMLElement) {
  const text = visibleText(container);
  for (const name of Object.values(SHAPE_NAME)) {
    expect(text).not.toContain(name);
  }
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
    // Matching the speed round completes the level: no follow-up question.
    click(matchingButton(1));
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    expect(screen.queryByText(/Giải thích nhanh/)).not.toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("không lộ tên hình (SHAPE_NAME) ở mọi trạng thái: idle, rung sai, đã khớp, vòng 2, hết giờ, hoàn thành", async () => {
    vi.useFakeTimers();
    const { container } = setup();

    // 1. Idle vòng 1
    assertNoShapeNameLeakage(container);

    // 2. Đang rung sai
    click(mismatchingButton(0));
    assertNoShapeNameLeakage(container);

    // 3. Đã khớp vòng 1
    click(matchingButton(0));
    assertNoShapeNameLeakage(container);

    // 4. Vòng 2
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    assertNoShapeNameLeakage(container);

    // 5. Hết giờ
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15200);
    });
    assertNoShapeNameLeakage(container);

    // Thử lại mẫu này
    click(screen.getByRole("button", { name: "Thử lại mẫu này" }));
    assertNoShapeNameLeakage(container);

    // 6. Khớp vòng 2 -> Hoàn thành
    click(matchingButton(1));
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    assertNoShapeNameLeakage(container);
  });

  it("khớp: [data-paratope] của stage bằng kháng thể đã bấm", async () => {
    vi.useFakeTimers();
    const { container } = setup();

    // Round 1
    const r0 = ANTIGEN_ROUNDS[0];
    const matchIdx0 = r0.paratopes.findIndex((p) => fits(r0.epitope, p));
    const expectedParatope0 = r0.paratopes[matchIdx0];

    click(matchingButton(0));
    const stage0 = container.querySelector('[role="img"]');
    expect(stage0).toHaveAttribute("data-paratope", expectedParatope0);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Round 2
    const r1 = ANTIGEN_ROUNDS[1];
    const matchIdx1 = r1.paratopes.findIndex((p) => fits(r1.epitope, p));
    const expectedParatope1 = r1.paratopes[matchIdx1];

    click(matchingButton(1));
    const stage1 = container.querySelector('[role="img"]');
    expect(stage1).toHaveAttribute("data-paratope", expectedParatope1);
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

  it("hai .click() lên kháng thể đúng trong cùng một act chỉ tạo 1 âm thanh và 1 lần sang vòng", async () => {
    vi.useFakeTimers();
    setup();

    const rightBtn = matchingButton(0);
    act(() => {
      fireEvent.click(rightBtn);
      fireEvent.click(rightBtn);
    });

    expect(mockPlay).toHaveBeenCalledTimes(1);
    expect(mockPlay).toHaveBeenCalledWith("success");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    // Transitions to round 2 once
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    expect(screen.getByText(/Mẫu 2\/2/)).toBeInTheDocument();
  });

  it("chọn sai 2 lần liên tiếp trong 500 ms: nhóm kháng nguyên là node mới, lỗi +2", () => {
    vi.useFakeTimers();
    const { container } = setup();
    const wrongBtn = mismatchingButton(0);

    click(wrongBtn);
    const firstGroup = container.querySelector('[data-testid="antigen-group"]');
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();

    // Advance 200ms (still within 500ms BOUNCE_MS)
    act(() => {
      vi.advanceTimersByTime(200);
    });

    click(wrongBtn);
    const secondGroup = container.querySelector('[data-testid="antigen-group"]');
    expect(screen.getByText(/Lỗi: 2/)).toBeInTheDocument();
    expect(firstGroup).not.toBe(secondGroup);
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
    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 1 });
  });

  it("reduced-motion tắt hiệu ứng và hiển thị data-motion='reduced' ở cả idle, rejected, và docked", () => {
    mockReducedMotion = true;
    const { container } = setup();
    const stage = container.querySelector('[role="img"]');
    expect(stage).toHaveAttribute("data-motion", "reduced");
    expect(stage).toHaveAttribute("data-state", "idle");

    // Rejected
    click(mismatchingButton(0));
    expect(stage).toHaveAttribute("data-motion", "reduced");
    expect(stage).toHaveAttribute("data-state", "rejected");

    // Docked
    click(matchingButton(0));
    expect(stage).toHaveAttribute("data-motion", "reduced");
    expect(stage).toHaveAttribute("data-state", "docked");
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
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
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

    click(screen.getByRole("button", { name: "Thử lại mẫu này" }));
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();

    click(matchingButton(1));
    click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("hết giờ sau một lần chọn sai đang rung: Thử lại xoá rung (stage về idle), đồng hồ về 15 s", async () => {
    vi.useFakeTimers();
    const { container } = setup();
    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();

    // Advance to 14.8s
    await act(async () => {
      await vi.advanceTimersByTimeAsync(14800);
    });

    // Wrong click at 14.8s
    click(mismatchingButton(1));

    // Advance past 15s to trigger timeout while vibrating
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    expect(screen.getByRole("heading", { name: /Hết giờ!/ })).toBeInTheDocument();

    // Click "Thử lại mẫu này"
    click(screen.getByRole("button", { name: "Thử lại mẫu này" }));

    const stage = container.querySelector('[role="img"]');
    expect(stage).toHaveAttribute("data-state", "idle");
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();
  });

  it("unmount giữa lúc rung, khớp, nghỉ hay đếm ngược thì không còn timer, không gọi onComplete", async () => {
    vi.useFakeTimers();

    // Mid-vibration unmount
    {
      const first = setup();
      click(mismatchingButton(0));
      first.unmount();
      expect(first.onComplete).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(vi.getTimerCount()).toBe(0);
    }

    // Mid-pause unmount
    {
      const second = setup();
      click(matchingButton(0));
      second.unmount();
      expect(second.onComplete).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(vi.getTimerCount()).toBe(0);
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
      vi.advanceTimersByTime(1);
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  it("khớp vòng tốc độ thì hoàn thành ngay, kháng thể bị khóa", async () => {
    vi.useFakeTimers();
    setup();

    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    click(matchingButton(1));

    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 0/)).toBeInTheDocument();
    for (const b of screen.getAllByRole("button", { name: /^Kháng thể/ })) {
      expect(b).toBeDisabled();
    }
    expect(screen.getByRole("button", { name: "Tiếp tục ➜" })).toBeInTheDocument();
  });

  it("mẫu 1 cũng có đồng hồ: hết giờ ở mẫu 1 thì thử lại đúng mẫu 1", async () => {
    vi.useFakeTimers();
    setup();
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();
    expect(screen.getByText("⏳ 15 giây mỗi mẫu")).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15200);
    });
    expect(screen.getByRole("heading", { name: /Hết giờ!/ })).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1/)).toBeInTheDocument();

    click(screen.getByRole("button", { name: "Thử lại mẫu này" }));
    expect(screen.getByText(/Kháng nguyên A/)).toBeInTheDocument();
    expect(screen.getByText("Còn 15 giây")).toBeInTheDocument();
  });

  it("sang mẫu 2 thì đồng hồ đặt lại 15 giây", async () => {
    vi.useFakeTimers();
    setup();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(screen.getByText("Còn 5 giây")).toBeInTheDocument();
    click(matchingButton(0));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(screen.getByText(/Kháng nguyên B/)).toBeInTheDocument();
    expect(screen.getByText(/Còn 1[45] giây/)).toBeInTheDocument();
  });
});
