import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { VACCINE_CASE, VACCINE_REASON_OPTIONS } from "./content";
import VaccineLevel from "./VaccineLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <VaccineLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const box = (i: number) => screen.getByRole("checkbox", { name: VACCINE_CASE.opts[i] });
const tick = async (...ids: number[]) => {
  for (const i of ids) await userEvent.click(box(i));
};
const verify = () =>
  userEvent.click(screen.getByRole("button", { name: /Trình bày kết luận hội đồng/ }));
const reason = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: VACCINE_REASON_OPTIONS[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

describe("VaccineLevel", () => {
  it("renders statements as labelled checkboxes", () => {
    setup();
    expect(screen.getAllByRole("checkbox")).toHaveLength(5);
  });

  it("right set + right reasoning → 100", async () => {
    const onComplete = setup();
    await tick(0, 2, 4);
    await verify();
    expect(screen.getByText(/Các nhận định được lựa chọn đều phù hợp/)).toBeInTheDocument();
    for (let i = 0; i < 5; i++) expect(box(i)).toBeDisabled();
    await reason(0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    for (const t of VACCINE_REASON_OPTIONS)
      expect(screen.getByRole("button", { name: t })).toBeDisabled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("wrong set reports missed/extra counts and counts an error", async () => {
    const onComplete = setup();
    await tick(0, 1);
    await verify();
    expect(
      screen.getByText(
        "❌ Chưa chính xác: có 2 nhận định đúng chưa được chọn và 1 nhận định chưa đúng đang được chọn. Hãy đọc lại, không chọn bằng cách đoán mò.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1 · Gợi ý: 0/)).toBeInTheDocument();
    await tick(1, 2, 4);
    await verify();
    await reason(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("empty submission counts an error", async () => {
    setup();
    await verify();
    expect(
      screen.getByText(/Hội đồng cần lựa chọn các nhận định trước khi kết luận/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Lỗi: 1 · Gợi ý: 0/)).toBeInTheDocument();
  });

  it("wrong reasoning and a hint each count an error", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    await tick(0, 2, 4);
    await verify();
    await reason(1);
    expect(screen.getByText(/Lý giải chưa chính xác/)).toBeInTheDocument();
    await reason(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 1 });
  });
});
