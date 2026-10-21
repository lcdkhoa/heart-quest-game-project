import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { MapNode } from "./mapModel";
import MapNodeButton from "./MapNodeButton";

const mockCurrentNode: MapNode = {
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

const mockLockedNode: MapNode = {
  id: "phao-dai-mien-dich",
  kind: "chapter",
  state: "locked",
  href: null,
  title: "Pháo đài Miễn dịch",
  kicker: "Chương 2, 5 nhiệm vụ",
  label: "Biệt đội Miễn dịch",
  plate: "Pháo đài Miễn dịch",
  plateSub: "Chương 2",
  status: "Chưa mở khóa",
  hint: "Hoàn thành Vương quốc Máu để mở khóa",
  actionLabel: null,
  ariaLabel: "Chương 2: Pháo đài Miễn dịch. Chưa mở khóa. Hoàn thành Vương quốc Máu để mở khóa.",
  lockedSay: "Mình phải qua Vương quốc Máu trước đã!",
  score: null,
  levelsPassed: 0,
  levelCount: 5,
  waypoint: 4,
};

describe("MapNodeButton", () => {
  it("renders with aria-label and aria-disabled='false' when current", () => {
    render(<MapNodeButton node={mockCurrentNode} />);
    const btn = screen.getByRole("button", { name: /Chương 1: Vương quốc Máu/ });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("aria-disabled", "false");
    expect(btn).not.toBeDisabled();
    // Bubble 'Vào chơi' is present
    expect(screen.getByText("Vào chơi")).toBeInTheDocument();
  });

  it("renders with aria-disabled='true' and does NOT have native disabled attribute when locked", () => {
    render(<MapNodeButton node={mockLockedNode} />);
    const btn = screen.getByRole("button", { name: /Chương 2: Pháo đài Miễn dịch/ });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(btn).not.toBeDisabled();
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<MapNodeButton node={mockCurrentNode} onClick={onClick} />);
    const btn = screen.getByRole("button", { name: /Chương 1: Vương quốc Máu/ });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not have nested buttons or interactive tags inside the button", () => {
    const { container } = render(<MapNodeButton node={mockCurrentNode} />);
    const button = container.querySelector("button");
    expect(button).toBeInTheDocument();
    expect(button?.querySelectorAll("button").length).toBe(0);
    expect(button?.querySelectorAll("a").length).toBe(0);
  });
});
