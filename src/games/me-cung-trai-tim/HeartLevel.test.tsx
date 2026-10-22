import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import HeartLevel from "./HeartLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <HeartLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const tap = (name: string) => userEvent.click(screen.getByRole("button", { name }));
// Chambers are labelled by the number on the illustration: 1 RA, 2 RV, 3 LA, 4 LV.
const ORDER = ["Ngăn số 1", "Ngăn số 2", "Ngăn số 3", "Ngăn số 4"];

describe("HeartLevel", () => {
  it("tapping chambers RA→RV→LA→LV completes with 20/20, 0 errors", async () => {
    const onComplete = setup();
    for (const n of ORDER) await tap(n);
    expect(screen.getByText(/Đã khám phá đủ bốn ngăn tim/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 0 });
  });

  it("a wrong chamber increments errors, shows explanation, no point loss", async () => {
    const onComplete = setup();
    await tap("Ngăn số 4");
    expect(screen.getByText(/Chưa đúng rồi!/)).toBeInTheDocument();
    for (const n of ORDER) await tap(n);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 1, hints: 0 });
  });

  it("chambers are operable with Enter/Space", async () => {
    const onComplete = setup();
    screen.getByRole("button", { name: "Ngăn số 1" }).focus();
    await userEvent.keyboard("{Enter}");
    screen.getByRole("button", { name: "Ngăn số 2" }).focus();
    await userEvent.keyboard(" ");
    screen.getByRole("button", { name: "Ngăn số 3" }).focus();
    await userEvent.keyboard("{Enter}");
    screen.getByRole("button", { name: "Ngăn số 4" }).focus();
    await userEvent.keyboard(" ");
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 0 });
  });

  it("hovering a chamber zooms that region of the picture", async () => {
    setup();
    expect(screen.queryByTestId("heart-zoom")).not.toBeInTheDocument();
    await userEvent.hover(screen.getByRole("button", { name: "Ngăn số 3" }));
    expect(screen.getByTestId("heart-zoom")).toHaveAttribute("data-chamber", "la");
    await userEvent.unhover(screen.getByRole("button", { name: "Ngăn số 3" }));
    expect(screen.queryByTestId("heart-zoom")).not.toBeInTheDocument();
  });

  it("shows the revised points line", () => {
    setup();
    expect(document.body.textContent).toContain("Mỗi lựa chọn đúng: 5 điểm");
  });
});
