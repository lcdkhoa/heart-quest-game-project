// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

let hidden = false;
let clock = 0;

function setHidden(value: boolean) {
  hidden = value;
  document.dispatchEvent(new Event("visibilitychange"));
}

/** Advance the mocked real clock and run the timers due in that span. */
function advance(ms: number) {
  act(() => {
    clock += ms;
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  hidden = false;
  clock = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useCountdown", () => {
  it("counts down 15s and calls onExpire once", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(15, { running: true, onExpire }));
    expect(result.current.remaining).toBe(15);
    advance(5000);
    expect(result.current.remaining).toBeCloseTo(10, 0);
    advance(9900);
    expect(onExpire).not.toHaveBeenCalled();
    advance(200);
    expect(result.current.remaining).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
    advance(5000);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("pauses while document.hidden and resumes after", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(15, { running: true, onExpire }));
    advance(5000);
    act(() => setHidden(true));
    advance(60000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(result.current.remaining).toBeCloseTo(10, 0);
    act(() => setHidden(false));
    advance(4000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(result.current.remaining).toBeCloseTo(6, 0);
    advance(6100);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("does not tick while not running, and reset() restarts", () => {
    const onExpire = vi.fn();
    const { result, rerender } = renderHook(
      ({ running }) => useCountdown(15, { running, onExpire }),
      { initialProps: { running: false } },
    );
    advance(20000);
    expect(result.current.remaining).toBe(15);
    expect(onExpire).not.toHaveBeenCalled();
    rerender({ running: true });
    advance(15100);
    expect(onExpire).toHaveBeenCalledTimes(1);
    act(() => result.current.reset());
    expect(result.current.remaining).toBe(15);
    advance(15100);
    expect(onExpire).toHaveBeenCalledTimes(2);
  });

  it("leaves no timers or listeners after unmount", () => {
    const onExpire = vi.fn();
    const { unmount } = renderHook(() => useCountdown(15, { running: true, onExpire }));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    advance(20000);
    expect(onExpire).not.toHaveBeenCalled();
  });
});
