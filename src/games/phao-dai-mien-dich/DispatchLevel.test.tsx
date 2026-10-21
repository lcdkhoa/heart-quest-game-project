import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { DISPATCH_EAT, DISPATCH_OPTIONS, DISPATCH_Q } from "./content";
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
const answer = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: DISPATCH_OPTIONS[i] }));
const next = () => userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));

describe("DispatchLevel", () => {
  it("starts at cell 22 with bacteria on 6, 13, 18", () => {
    setup();
    expect(cell(22)).toHaveTextContent("🛡️");
    for (const t of [6, 13, 18]) expect(cell(t)).toHaveTextContent("🦠");
    expect(screen.getByText("Vi khuẩn còn: 3 • Bước đi: 0")).toBeInTheDocument();
  });

  it("path 22→6/13/18 via adjacent cells + MCQ → 100", async () => {
    const onComplete = setup();
    // move 17, eat 18, move 12, eat 13, move 11, eat 6
    await tap(17, 18, 12, 13, 11, 6);
    expect(screen.getByText("Vi khuẩn còn: 0 • Bước đi: 3")).toBeInTheDocument();
    await answer(0);
    expect(screen.getByText(/HOÀN THÀNH!/)).toBeInTheDocument();
    expect(screen.getByText(DISPATCH_Q)).toBeInTheDocument();
    for (const t of DISPATCH_OPTIONS)
      expect(screen.getByRole("button", { name: t })).toBeDisabled();
    await next();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("non-adjacent move counts an error", async () => {
    const onComplete = setup();
    await tap(0);
    expect(screen.getByText(/chỉ di chuyển tới ô liền kề/)).toBeInTheDocument();
    expect(cell(22)).toHaveTextContent("🛡️");
    await tap(17, 18, 12, 13, 11, 6);
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 85, max: 100, errors: 1, hints: 0 });
  });

  it("arrow keys move the white cell and eat adjacent bacteria", async () => {
    setup();
    cell(22).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(cell(17)).toHaveTextContent("🛡️");
    expect(cell(22)).toHaveTextContent("");
    expect(document.activeElement).toBe(cell(17));
    await userEvent.keyboard("{ArrowRight}");
    expect(cell(18)).toBeEmptyDOMElement();
    expect(screen.getByText("Vi khuẩn còn: 2 • Bước đi: 1")).toBeInTheDocument();
    expect(cell(17)).toHaveTextContent("🛡️");
    expect(document.activeElement).toBe(cell(17));
  });

  it("arrow keys stop at the edge without error", async () => {
    setup();
    cell(22).focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(cell(22)).toHaveTextContent("🛡️");
    expect(screen.getByText(/Lỗi: 0 · Gợi ý: 0/)).toBeInTheDocument();
  });

  it("eating a bacterium announces DISPATCH_EAT", async () => {
    setup();
    await tap(17, 18);
    expect(screen.getByText(DISPATCH_EAT)).toBeInTheDocument();
  });

  it("winning feedback includes neutrophil and macrophage note with full score", async () => {
    const onComplete = setup();
    await tap(17, 18, 12, 13, 11, 6);
    await answer(0);
    expect(
      screen.getByText(/Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào/),
    ).toBeInTheDocument();
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 100, max: 100, errors: 0, hints: 0 });
  });

  it("a wrong MCQ answer and a hint each count an error", async () => {
    const onComplete = setup();
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    await tap(17, 18, 12, 13, 11, 6);
    await answer(1);
    expect(screen.getByText(/Chưa đúng/)).toBeInTheDocument();
    await answer(0);
    await next();
    expect(onComplete).toHaveBeenCalledWith({ raw: 70, max: 100, errors: 2, hints: 1 });
  });
});
