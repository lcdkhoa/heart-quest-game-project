import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen } from "../../../test/render";
import { HEART_CYCLE_S, HEART_LEAD_S, heartPhaseOffset } from "./content";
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

const click = (el: Element) => act(() => void fireEvent.click(el));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const btn = (name: string | RegExp) => screen.getByRole("button", { name });
const firstBtn = (name: string | RegExp) => screen.queryAllByRole("button", { name })[0];

async function closeHelp() {
  await click(btn("Mình hiểu rồi, chơi thôi!"));
  await wait(400);
}

/** Sends every CO₂ in the red cell out and every O₂ in the alveolus in. */
async function exchange() {
  let b: HTMLElement | undefined;
  while ((b = firstBtn("CO₂ trong hồng cầu") ?? firstBtn("O₂ trong phế nang"))) await click(b);
}

/** Two red cells: breathe in, exchange, breathe out. */
async function playAlveolus(breathedIn = false) {
  for (let round = 0; round < 2; round++) {
    if (round > 0 || !breathedIn) await click(btn(/Hít vào/));
    await exchange();
    await click(btn(/Thở ra/));
    await wait(3000);
  }
}

/** Each tissue: O₂ from the red cell into it, then its CO₂ into the blood. */
async function playTissues() {
  for (const t of [/^Tế bào cơ/, /^Tế bào não/, /^Tế bào da/]) {
    await click(firstBtn("O₂ trong hồng cầu")!);
    await click(btn(t));
    await wait(800);
    await click(btn("CO₂ tế bào thải ra"));
    await click(btn("Mạch máu"));
    await wait(800);
  }
}

const press = (lane: "Nhĩ co" | "Thất co") =>
  act(() => void fireEvent.pointerDown(btn(new RegExp(`^${lane}`))));

/** Three cycles, pressing each lane right as its block reaches the line. */
async function playHeartbeat(started = false) {
  if (!started) await click(btn("▶ Bắt đầu"));
  let t = 0;
  for (let k = 0; k < 3; k++)
    for (const [lane, id] of [
      ["Nhĩ co", "nhi"],
      ["Thất co", "that"],
    ] as const) {
      const due = (HEART_LEAD_S + k * HEART_CYCLE_S + heartPhaseOffset(id)) * 1000;
      await wait(due - t);
      t = due;
      await press(lane);
    }
  await wait(800);
}

describe("RescueLevel", () => {
  beforeEach(() =>
    vi.useFakeTimers({
      toFake: [
        "setTimeout",
        "clearTimeout",
        "setInterval",
        "clearInterval",
        "Date",
        "performance",
        "requestAnimationFrame",
        "cancelAnimationFrame",
      ],
    }),
  );
  afterEach(() => vi.useRealTimers());

  it("opens Cách chơi for each stage and plays all three to 30/30 with 0 errors", async () => {
    const onComplete = setup();
    expect(screen.getByText(/Cách chơi · Trạm phế nang/)).toBeInTheDocument();
    await closeHelp();
    await playAlveolus();
    expect(screen.getByText("10/30 điểm")).toBeInTheDocument();
    await wait(2300);
    expect(screen.getByText(/Cách chơi · Giao O₂/)).toBeInTheDocument();
    await closeHelp();
    await playTissues();
    await wait(2300);
    expect(screen.getByText(/Cách chơi · Nhịp tim/)).toBeInTheDocument();
    await closeHelp();
    await playHeartbeat();
    await wait(2300);
    expect(screen.getByText("GIẢI CỨU THÀNH CÔNG!")).toBeInTheDocument();
    await click(btn("Tiếp tục ➜"));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 0, hints: 0 });
  });

  it("counts a wrong gas and an off-beat press as errors, shows the short toast, keeps 30 points", async () => {
    const onComplete = setup();
    await closeHelp();
    await click(btn(/Hít vào/));
    // O₂ already inside the red cell has nowhere to go.
    await click(firstBtn("O₂ trong hồng cầu")!);
    expect(screen.getByText("Chưa đúng, xin chọn lại.")).toBeInTheDocument();
    await playAlveolus(true);
    await wait(2300);
    await closeHelp();
    await playTissues();
    await wait(2300);
    await closeHelp();
    await click(btn("▶ Bắt đầu"));
    // Nothing has reached the line yet.
    await press("Thất co");
    await playHeartbeat(true);
    await wait(2300);
    await click(btn("Tiếp tục ➜"));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 2, hints: 0 });
  });
});
