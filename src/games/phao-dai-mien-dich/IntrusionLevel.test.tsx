import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { seeded, shuffle } from "@/games/engine/rng";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { INTRUSION_WHY, INTRUSION_WHY_TITLE, SAMPLES } from "./content";
import IntrusionLevel from "./IntrusionLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <IntrusionLevel onComplete={onComplete} rng={seeded(1)} />
    </AudioProvider>,
  );
  return onComplete;
}

const order = shuffle(SAMPLES, seeded(1));
const bacteria = order.flatMap((s, i) => (s.bacterium ? [i] : []));
const safe = order.findIndex((s) => !s.bacterium);
const sample = (i: number) => screen.getByRole("button", { name: `Mẫu vật ${i + 1}` });
const tapBacteria = async () => {
  for (const i of bacteria) await userEvent.click(sample(i));
};
const answer = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: INTRUSION_WHY[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

describe("IntrusionLevel", () => {
  it("renders 16 samples and no question yet", () => {
    setup();
    expect(screen.getAllByRole("button", { name: /^Mẫu vật \d+$/ })).toHaveLength(16);
    expect(screen.queryByRole("button", { name: INTRUSION_WHY[0] })).not.toBeInTheDocument();
  });

  it("tap the 3 bacteria then answer MCQ → 100", async () => {
    const onComplete = setup();
    await tapBacteria();
    expect(screen.getByText("Đã phát hiện: 3/3")).toBeInTheDocument();
    await answer(0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByText(INTRUSION_WHY_TITLE)).toBeInTheDocument();
    for (const t of INTRUSION_WHY) expect(screen.getByRole("button", { name: t })).toBeDisabled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("tapping a non-bacterium counts an error → 85", async () => {
    const onComplete = setup();
    await userEvent.click(sample(safe));
    expect(screen.getByText(/chưa đủ dấu hiệu của vi khuẩn/)).toBeInTheDocument();
    await tapBacteria();
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("a wrong MCQ answer counts an error and the question stays", async () => {
    const onComplete = setup();
    await tapBacteria();
    await answer(1);
    expect(screen.getByText(/Chưa đúng\. Hồng cầu không biến thành vi khuẩn/)).toBeInTheDocument();
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("using a hint → errors 1, hints 1 → raw 85", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    expect(screen.getByText(/Hãy ưu tiên các mẫu nằm gần vết thương/)).toBeInTheDocument();
    await tapBacteria();
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 1 });
  });

  it("samples are ignored once the 3 bacteria are found", async () => {
    setup();
    await tapBacteria();
    await userEvent.click(sample(safe));
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
  });
});
