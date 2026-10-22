import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen } from "../../../test/render";
import { PULSE_CYCLE_MS } from "./content";
import RescueLevel from "./RescueLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <RescueLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const click = (el: HTMLElement) => act(() => void fireEvent.click(el));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

const place = async (item: RegExp, target: RegExp) => {
  await click(screen.getAllByRole("button", { name: item })[0]);
  await click(screen.getByRole("button", { name: target }));
};

async function playGas() {
  for (let i = 0; i < 2; i++) {
    await place(/^O₂ trong phế nang/, /Đưa vào máu/);
    await place(/^CO₂ trong mao mạch máu/, /Đưa ra phế nang/);
  }
  await wait(700);
}

async function playCells() {
  for (const cell of [/Tế bào cơ/, /Tế bào não/, /Tế bào da/]) await place(/^O₂$/, cell);
  await wait(700);
}

/** Waits until the ring is green (60% into the cycle) and presses CO TIM. */
async function beat() {
  await wait(PULSE_CYCLE_MS * 0.6);
  await click(screen.getByRole("button", { name: /CO TIM NGAY/ }));
}

describe("RescueLevel", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays gas exchange → cells → 3 heartbeats and completes with 30/30, 0 errors", async () => {
    const onComplete = setup();
    await playGas();
    expect(screen.getByRole("heading", { name: "Tiếp sức tế bào" })).toBeInTheDocument();
    await playCells();
    expect(
      screen.getByRole("heading", { name: "Kích hoạt nhịp tim chiến thắng" }),
    ).toBeInTheDocument();
    for (let i = 0; i < 3; i++) await beat();
    expect(screen.getByText("GIẢI CỨU THÀNH CÔNG!")).toBeInTheDocument();
    await click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 0, hints: 0 });
  });

  it("a gas sent the wrong way and an off-beat press count as errors without losing points", async () => {
    const onComplete = setup();
    await place(/^O₂ trong phế nang/, /Đưa ra phế nang/);
    expect(screen.getByText(/khuếch tán theo hướng nào/)).toBeInTheDocument();
    await playGas();
    await playCells();
    await click(screen.getByRole("button", { name: /CO TIM NGAY/ }));
    expect(screen.getByText(/Chưa đúng nhịp/)).toBeInTheDocument();
    for (let i = 0; i < 3; i++) await beat();
    await click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 2, hints: 0 });
  });
});
