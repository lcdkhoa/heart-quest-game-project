import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import ReorderList from "./ReorderList";

const ITEMS = [
  { key: "a", label: "Alpha" },
  { key: "b", label: "Beta" },
  { key: "c", label: "Gamma" },
];

describe("ReorderList", () => {
  it("arrow buttons move a row by one place", async () => {
    const onMove = vi.fn();
    renderWithProviders(<ReorderList items={ITEMS} onMove={onMove} />);
    await userEvent.click(screen.getByRole("button", { name: "Đưa lên: Beta" }));
    expect(onMove).toHaveBeenLastCalledWith(1, 0);
    await userEvent.click(screen.getByRole("button", { name: "Đưa xuống: Beta" }));
    expect(onMove).toHaveBeenLastCalledWith(1, 2);
  });

  it("edge and disabled arrows are inert", () => {
    const { unmount } = renderWithProviders(<ReorderList items={ITEMS} onMove={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Đưa lên: Alpha" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Đưa xuống: Gamma" })).toBeDisabled();
    unmount();
    renderWithProviders(<ReorderList items={ITEMS} onMove={vi.fn()} disabled />);
    expect(screen.getByRole("button", { name: "Đưa xuống: Alpha" })).toBeDisabled();
  });

  it("hovering an arrow shows what it does", async () => {
    renderWithProviders(<ReorderList items={ITEMS} onMove={vi.fn()} />);
    await userEvent.hover(screen.getByRole("button", { name: "Đưa xuống: Alpha" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Đưa bước này xuống dưới một bậc");
  });
});
