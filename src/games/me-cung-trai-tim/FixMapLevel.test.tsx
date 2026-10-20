import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { FIXES } from "./content";
import FixMapLevel from "./FixMapLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <FixMapLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const pick = (i: number, value: string) =>
  userEvent.selectOptions(screen.getByRole("combobox", { name: `Sửa lỗi ${i + 1}` }), value);

describe("FixMapLevel", () => {
  it("fixing 3 errors via select completes with 30/30", async () => {
    const onComplete = setup();
    for (const [i, f] of FIXES.entries()) await pick(i, f.right);
    expect(screen.getByText(/Bản đồ đã được khôi phục/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 0, hints: 0 });
  });

  it("wrong select increments errors without deducting", async () => {
    const onComplete = setup();
    await pick(0, FIXES[0].wrong);
    expect(screen.getByText(new RegExp(FIXES[0].reason))).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Sửa lỗi 1" })).toHaveValue("");
    for (const [i, f] of FIXES.entries()) await pick(i, f.right);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 30, max: 30, errors: 1, hints: 0 });
  });
});
