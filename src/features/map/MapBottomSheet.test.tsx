import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { MapNode } from "./mapModel";
import MapBottomSheet from "./MapBottomSheet";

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

describe("MapBottomSheet", () => {
  it("renders node content and action button when open and actionLabel is present", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onClose = vi.fn();

    render(
      <MapBottomSheet node={mockCurrentNode} open={true} onClose={onClose} onAction={onAction} />,
    );

    expect(screen.getByText("Vương quốc Máu")).toBeInTheDocument();
    expect(screen.getByText("Chương 1, 3 nhiệm vụ")).toBeInTheDocument();
    expect(screen.getByText("Bấm để xem video mở đầu")).toBeInTheDocument();

    const actionBtn = screen.getByRole("button", { name: "Vào chương" });
    expect(actionBtn).toBeInTheDocument();
    await user.click(actionBtn);
    expect(onAction).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    await user.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not render action button when locked (actionLabel is null)", () => {
    render(<MapBottomSheet node={mockLockedNode} open={true} onClose={vi.fn()} />);
    expect(screen.getByText("Pháo đài Miễn dịch")).toBeInTheDocument();
    expect(screen.getByText("Chưa mở khóa")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Vào chương" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đóng" })).toBeInTheDocument();
  });

  it("focuses action button on open when actionLabel is available", async () => {
    vi.useFakeTimers();
    render(<MapBottomSheet node={mockCurrentNode} open={true} onClose={vi.fn()} />);

    vi.advanceTimersByTime(20);
    const actionBtn = screen.getByRole("button", { name: "Vào chương" });
    expect(document.activeElement).toBe(actionBtn);
    vi.useRealTimers();
  });

  it("focuses close button on open when node is locked", async () => {
    vi.useFakeTimers();
    render(<MapBottomSheet node={mockLockedNode} open={true} onClose={vi.fn()} />);

    vi.advanceTimersByTime(20);
    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    expect(document.activeElement).toBe(closeBtn);
    vi.useRealTimers();
  });

  it("restores focus to node button on close via Close button", async () => {
    const targetButton = document.createElement("button");
    targetButton.setAttribute("data-node-id", "vuong-quoc-mau");
    document.body.appendChild(targetButton);

    const onClose = vi.fn();
    render(<MapBottomSheet node={mockCurrentNode} open={true} onClose={onClose} />);

    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(targetButton);

    document.body.removeChild(targetButton);
  });

  it("restores focus to node button on close via Escape key", async () => {
    const targetButton = document.createElement("button");
    targetButton.setAttribute("data-node-id", "vuong-quoc-mau");
    document.body.appendChild(targetButton);

    const onClose = vi.fn();
    render(<MapBottomSheet node={mockCurrentNode} open={true} onClose={onClose} />);

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(targetButton);

    document.body.removeChild(targetButton);
  });

  it("restores focus to node button on close via Backdrop click", async () => {
    const targetButton = document.createElement("button");
    targetButton.setAttribute("data-node-id", "vuong-quoc-mau");
    document.body.appendChild(targetButton);

    const onClose = vi.fn();
    const { container } = render(
      <MapBottomSheet node={mockCurrentNode} open={true} onClose={onClose} />,
    );

    const backdrop = container.querySelector(".sheet-backdrop");
    expect(backdrop).toBeInTheDocument();
    fireEvent.click(backdrop!);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(targetButton);

    document.body.removeChild(targetButton);
  });
});
