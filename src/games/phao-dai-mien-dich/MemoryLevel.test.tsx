import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { MEMORY_QUESTIONS } from "./content";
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

const [Q1, Q2] = MEMORY_QUESTIONS;
const answer = (q: (typeof MEMORY_QUESTIONS)[number], i: number) =>
  userEvent.click(screen.getByRole("button", { name: q.options[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

describe("MemoryLevel", () => {
  it("renders the chart and question 1/2 with A/B/C options", () => {
    setup();
    expect(
      screen.getByRole("img", { name: /Biểu đồ mô phỏng đáp ứng miễn dịch/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("🔎 Thử thách: Giải mã đồ thị")).toBeInTheDocument();
    expect(screen.getByText("Câu 1/2.")).toBeInTheDocument();
    expect(screen.getByText(Q1.question)).toBeInTheDocument();
    const buttons = Q1.options.map((o) => screen.getByRole("button", { name: o }));
    expect(buttons.map((b) => b.textContent)).toEqual(Q1.options.map((o, i) => `${"ABC"[i]}.${o}`));
    expect(screen.queryByText(/Sắp xếp chuỗi sự kiện/)).not.toBeInTheDocument();
  });

  it("right answers on both questions → 100", async () => {
    const onComplete = setup();
    await answer(Q1, 0);
    expect(screen.getByText("Câu 2/2.")).toBeInTheDocument();
    expect(screen.getByText(Q2.question)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: Q1.options[0] })).not.toBeInTheDocument();
    await answer(Q2, 0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    for (const t of Q2.options) expect(screen.getByRole("button", { name: t })).toBeDisabled();
    expect(onComplete).not.toHaveBeenCalled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("a wrong answer counts an error and the question stays", async () => {
    const onComplete = setup();
    await answer(Q1, 1);
    expect(screen.getByText(/đường "Gặp lại" đi lên sớm hơn/)).toBeInTheDocument();
    expect(screen.getByText("Câu 1/2.")).toBeInTheDocument();
    await answer(Q1, 0);
    await answer(Q2, 2);
    expect(screen.getByText(/Hãy nghĩ tới trí nhớ miễn dịch/)).toBeInTheDocument();
    expect(screen.getByText("Câu 2/2.")).toBeInTheDocument();
    await answer(Q2, 0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 0 });
  });

  it("a hint counts an error and a hint", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    expect(screen.getByText(/So sánh độ dốc và độ cao/)).toBeInTheDocument();
    await answer(Q1, 0);
    await answer(Q2, 0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 1 });
  });
});
