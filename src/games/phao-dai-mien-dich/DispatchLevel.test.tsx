import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { DISPATCH_EAT } from "./content";
import DispatchLevel from "./DispatchLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <DispatchLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

// Cell index i is labelled "Ô <i+1>".
const cell = (i: number) => screen.getByRole("button", { name: `Ô ${i + 1}` });
const tap = async (...cells: number[]) => {
  for (const c of cells) await userEvent.click(cell(c));
};
const hasWbc = (i: number) => cell(i).querySelector('svg[data-part="wbc"]') !== null;
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
// move 17, eat 18, eat 13, move 12, move 11, eat 6
const PATH = [17, 18, 13, 12, 11, 6];

describe("DispatchLevel", () => {
  it("starts at cell 22 with the white-cell icon and bacteria on 6, 13, 18", () => {
    setup();
    expect(hasWbc(22)).toBe(true);
    expect(cell(22)).toHaveAttribute("aria-current", "true");
    expect(cell(22).querySelector("[data-bacterium]")).toBeNull();
    for (const t of [6, 13, 18]) expect(cell(t).querySelector("[data-bacterium]")).not.toBeNull();
    expect(screen.getByText("Vi khuẩn còn: 3 • Bước đi: 0")).toBeInTheDocument();
  });

  it("eating a bacterium moves the white cell into its cell in one tap", async () => {
    setup();
    await tap(17, 18);
    expect(screen.getByText(DISPATCH_EAT)).toBeInTheDocument();
    expect(hasWbc(18)).toBe(true);
    expect(hasWbc(17)).toBe(false);
    expect(screen.getByText("Vi khuẩn còn: 2 • Bước đi: 2")).toBeInTheDocument();
    // no second tap needed: the next bacterium is adjacent to the new position
    await tap(13);
    expect(hasWbc(13)).toBe(true);
    expect(screen.getByText("Vi khuẩn còn: 1 • Bước đi: 3")).toBeInTheDocument();
  });

  it("eating the last bacterium completes the level with no follow-up question → 100", async () => {
    const onComplete = setup();
    await tap(...PATH);
    expect(screen.getByText("Vi khuẩn còn: 0 • Bước đi: 6")).toBeInTheDocument();
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    expect(
      screen.getByText(/Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Báo cáo chiến thuật/)).not.toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("non-adjacent move counts an error", async () => {
    const onComplete = setup();
    await tap(0);
    expect(screen.getByText(/chỉ di chuyển tới ô liền kề/)).toBeInTheDocument();
    expect(hasWbc(22)).toBe(true);
    await tap(...PATH);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("cells are ignored once the level is won", async () => {
    setup();
    await tap(...PATH);
    await tap(0);
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
  });

  it("arrow keys move the white cell and eat bacteria on the way in", async () => {
    setup();
    cell(22).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(hasWbc(17)).toBe(true);
    expect(hasWbc(22)).toBe(false);
    expect(document.activeElement).toBe(cell(17));
    await userEvent.keyboard("{ArrowRight}");
    expect(hasWbc(18)).toBe(true);
    expect(screen.getByText("Vi khuẩn còn: 2 • Bước đi: 2")).toBeInTheDocument();
    expect(document.activeElement).toBe(cell(18));
  });

  it("arrow keys stop at the edge without error", async () => {
    setup();
    cell(22).focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(hasWbc(22)).toBe(true);
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
  });

  it("a hint counts an error and a hint", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    await tap(...PATH);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 1 });
  });
});
