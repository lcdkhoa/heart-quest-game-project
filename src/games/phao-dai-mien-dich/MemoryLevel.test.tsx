import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { MEMORY_EVENTS, MEMORY_OPTIONS, MEMORY_Q } from "./content";
import MemoryLevel from "./MemoryLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <MemoryLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const text = (id: number) => MEMORY_EVENTS.find((e) => e.id === id)!.text;
const pick = async (...ids: number[]) => {
  for (const id of ids) await userEvent.click(screen.getByRole("button", { name: text(id) }));
};
const answer = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: MEMORY_OPTIONS[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

describe("MemoryLevel", () => {
  it("renders the chart with an accessible name", () => {
    setup();
    expect(
      screen.getByRole("img", { name: /Biểu đồ mô phỏng đáp ứng miễn dịch/ }),
    ).toBeInTheDocument();
  });

  it("tapping 4 events in order + MCQ → 100", async () => {
    const onComplete = setup();
    await pick(0, 1, 2, 3);
    expect(screen.getByText(MEMORY_Q)).toBeInTheDocument();
    await answer(0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    for (const t of MEMORY_OPTIONS) expect(screen.getByRole("button", { name: t })).toBeDisabled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("wrong order resets the sequence and counts an error", async () => {
    const onComplete = setup();
    await pick(1, 0, 2, 3);
    expect(screen.getByText(/Thứ tự chưa hợp lý/)).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1 · Gợi ý: 0/)).toBeInTheDocument();
    expect(screen.getByText("Chạm từng sự kiện theo thứ tự...")).toBeInTheDocument();
    for (const e of MEMORY_EVENTS)
      expect(screen.getByRole("button", { name: e.text })).toBeEnabled();
    await pick(0, 1, 2, 3);
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("undo removes the last pick without an error; reset clears all", async () => {
    setup();
    await pick(0, 1);
    expect(screen.getByText(`2. ${text(1)}`)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "↶ Bỏ bước cuối" }));
    expect(screen.queryByText(`2. ${text(1)}`)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: text(1) })).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "↻ Làm lại" }));
    expect(screen.queryByText(`1. ${text(0)}`)).not.toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
  });

  it("a wrong MCQ answer and a hint each count an error", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    await pick(0, 1, 2, 3);
    await answer(1);
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 1 });
  });
});
