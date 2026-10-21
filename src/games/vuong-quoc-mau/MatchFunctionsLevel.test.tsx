import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { answers, parts } from "./content";
import MatchFunctionsLevel from "./MatchFunctionsLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <MatchFunctionsLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const place = async (target: number, part: number) => {
  await userEvent.click(screen.getByRole("button", { name: new RegExp(`^${parts[part].name}`) }));
  await userEvent.click(
    screen.getByRole("button", { name: new RegExp(`^Vị trí ${target + 1}\\b`) }),
  );
};
const check = () => userEvent.click(screen.getByRole("button", { name: "Kiểm tra" }));

describe("MatchFunctionsLevel", () => {
  it("check is disabled until all 4 are placed", async () => {
    setup();
    expect(screen.getByRole("button", { name: "Kiểm tra" })).toBeDisabled();
    await place(0, answers[0]);
    expect(screen.getByText("Đã ghép 1 / 4 cặp")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kiểm tra" })).toBeDisabled();
  });

  it("all 4 pairs correct → 15/15", async () => {
    const onComplete = setup();
    for (let t = 0; t < 4; t++) await place(t, answers[t]);
    await check();
    expect(screen.getByText(/Ghép đúng cả 4 cặp, bao gồm huyết tương\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 15, max: 15, errors: 0, hints: 0 });
  });

  it("any wrong pair marks wrong cells and counts one error; re-placing then correct", async () => {
    const onComplete = setup();
    await place(0, answers[1]);
    await place(1, answers[0]);
    await place(2, answers[2]);
    await place(3, answers[3]);
    await check();
    expect(screen.getByText(/Vị trí 1, 2 chưa đúng/)).toBeInTheDocument();
    expect(document.querySelectorAll('[data-state="bad"]')).toHaveLength(2);
    await place(0, answers[0]);
    await place(1, answers[1]);
    expect(document.querySelectorAll('[data-state="bad"]')).toHaveLength(0);
    await check();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 15, max: 15, errors: 1, hints: 0 });
  });

  it("hint counts and shows the updated plasma hint", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    expect(
      screen.getByText(
        /Nối vai trò vận chuyển khí, vận chuyển các chất và duy trì máu ở trạng thái lỏng, bảo vệ và cầm máu\./,
      ),
    ).toBeInTheDocument();
    for (let t = 0; t < 4; t++) await place(t, answers[t]);
    await check();
    expect(screen.queryByRole("button", { name: /Gợi ý/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 15, max: 15, errors: 0, hints: 1 });
  });

  it("plasma card has [data-part='plasma'] and accessible name starting with Huyết tương", () => {
    setup();
    const btn = screen.getByRole("button", { name: /^Huyết tương/ });
    expect(btn).toBeInTheDocument();
    const icon = btn.querySelector('[data-part="plasma"]');
    expect(icon).toBeInTheDocument();
  });

  it("slot 1 after match displays new function and matched plasma icon", async () => {
    setup();
    await place(0, answers[0]);
    const slot = screen.getByRole("button", {
      name: new RegExp(
        `^Vị trí 1 Vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng\\s+Huyết tương`,
      ),
    });
    expect(slot).toBeInTheDocument();
    const icon = slot.querySelector('[data-part="plasma"]');
    expect(icon).toBeInTheDocument();
  });
});
