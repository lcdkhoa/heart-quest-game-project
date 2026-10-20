import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLevelSession } from "./useLevelSession";

describe("useLevelSession", () => {
  it("floors raw at 0 when penalised", () => {
    const { result } = renderHook(() => useLevelSession(40));
    act(() => {
      result.current.award(10);
      result.current.penalize(3);
    });
    expect(result.current.raw).toBe(7);
    act(() => result.current.penalize(30));
    expect(result.current.raw).toBe(0);
  });

  it("caps raw at max and completes only once", () => {
    const { result } = renderHook(() => useLevelSession(40));
    let first: unknown;
    let second: unknown;
    act(() => {
      result.current.award(50);
      first = result.current.complete();
      second = result.current.complete();
    });
    expect(result.current.raw).toBe(40);
    expect(first).toEqual({ raw: 40, max: 40, errors: 0, hints: 0 });
    expect(second).toBeNull();
    expect(result.current.done).toBe(true);
  });

  it("counts errors and hints", () => {
    const { result } = renderHook(() => useLevelSession(15));
    act(() => {
      result.current.addError();
      result.current.addError();
      result.current.addHint();
    });
    expect(result.current.errors).toBe(2);
    expect(result.current.hints).toBe(1);
    let out: unknown;
    act(() => {
      out = result.current.complete();
    });
    expect(out).toEqual({ raw: 0, max: 15, errors: 2, hints: 1 });
  });
});
