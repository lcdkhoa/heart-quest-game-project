import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { MapNode } from "./mapModel";
import MapPreviewCard from "./MapPreviewCard";

const mockNode: MapNode = {
  id: "vuong-quoc-mau",
  kind: "chapter",
  state: "current",
  href: "/vuong-quoc-mau",
  title: "Vương quốc Máu",
  kicker: "Chương 1, 3 nhiệm vụ",
  label: "Ai là ai trong dòng máu?",
  plate: "Vương quốc Máu",
  plateSub: "Chương 1",
  status: "Đang chờ bạn",
  hint: "Bấm để xem video mở đầu",
  actionLabel: "Vào chương",
  ariaLabel: "Chương 1: Vương quốc Máu. Đang chờ bạn. Bấm để xem video mở đầu.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 3,
  waypoint: 0,
};

describe("MapPreviewCard", () => {
  it("renders with aria-hidden='true' and shows kicker, title, label, status and hint", () => {
    const { container } = render(<MapPreviewCard node={mockNode} visible={true} />);
    const card = container.querySelector(".map-preview-card");
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute("aria-hidden", "true");

    expect(screen.getByText("Chương 1, 3 nhiệm vụ")).toBeInTheDocument();
    expect(screen.getByText("Vương quốc Máu")).toBeInTheDocument();
    expect(screen.getByText("Ai là ai trong dòng máu?")).toBeInTheDocument();
    expect(screen.getByText("Đang chờ bạn")).toBeInTheDocument();
    expect(screen.getByText("Bấm để xem video mở đầu")).toBeInTheDocument();
  });

  it("is hidden when visible is false", () => {
    const { container } = render(<MapPreviewCard node={mockNode} visible={false} />);
    const card = container.querySelector(".map-preview-card");
    expect(card).toHaveStyle({ display: "none" });
  });

  it("does not contain any button elements inside", () => {
    const { container } = render(<MapPreviewCard node={mockNode} visible={true} />);
    expect(container.querySelectorAll("button").length).toBe(0);
    expect(container.querySelectorAll("a").length).toBe(0);
  });
});
