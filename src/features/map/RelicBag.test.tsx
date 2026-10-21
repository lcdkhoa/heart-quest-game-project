import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RelicBag from "./RelicBag";

describe("RelicBag", () => {
  it("renders relic bag title and count '0 / 3 bảo vật' when no relics", () => {
    render(<RelicBag relicsCollected={[false, false, false]} />);
    expect(screen.getByText("Túi bảo vật")).toBeInTheDocument();
    expect(screen.getByText("0 / 3 bảo vật")).toBeInTheDocument();

    const slots = screen.getAllByRole("img");
    expect(slots.length).toBe(3);
    expect(slots[0]).toHaveAttribute("aria-label", "Tinh thể Máu: chưa có");
    expect(slots[1]).toHaveAttribute("aria-label", "Lá chắn Bảo vệ: chưa có");
    expect(slots[2]).toHaveAttribute("aria-label", "Trái tim Năng lượng: chưa có");
  });

  it("renders updated count and labels when relics are collected", () => {
    render(<RelicBag relicsCollected={[true, true, false]} />);
    expect(screen.getByText("2 / 3 bảo vật")).toBeInTheDocument();

    const slots = screen.getAllByRole("img");
    expect(slots[0]).toHaveAttribute("aria-label", "Tinh thể Máu: đã có");
    expect(slots[1]).toHaveAttribute("aria-label", "Lá chắn Bảo vệ: đã có");
    expect(slots[2]).toHaveAttribute("aria-label", "Trái tim Năng lượng: chưa có");
  });

  it("renders 3 / 3 bảo vật when all relics are collected", () => {
    render(<RelicBag relicsCollected={[true, true, true]} />);
    expect(screen.getByText("3 / 3 bảo vật")).toBeInTheDocument();

    const slots = screen.getAllByRole("img");
    expect(slots[0]).toHaveAttribute("aria-label", "Tinh thể Máu: đã có");
    expect(slots[1]).toHaveAttribute("aria-label", "Lá chắn Bảo vệ: đã có");
    expect(slots[2]).toHaveAttribute("aria-label", "Trái tim Năng lượng: đã có");
  });
});
