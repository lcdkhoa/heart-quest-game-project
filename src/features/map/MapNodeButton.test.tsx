import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { tokens } from "@/styles/color";
import type { MapNode } from "./mapModel";
import MapNodeButton from "./MapNodeButton";

const mockCurrentChapter1: MapNode = {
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

const mockClearedChapter1: MapNode = {
  ...mockCurrentChapter1,
  state: "cleared",
  score: 95,
  status: "Đã giải cứu, 95 / 100 điểm",
  hint: "Bấm để chơi lại và cải thiện điểm",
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

const mockCurrentGate: MapNode = {
  id: "gate",
  kind: "gate",
  state: "current",
  href: "/cua-ai-cuoi",
  title: "Cửa ải cuối",
  kicker: "Chặng cuối",
  label: "Ghép ba bảo vật với vai trò của chúng",
  plate: "Cửa ải cuối",
  plateSub: null,
  status: "Đã sẵn sàng",
  hint: "Bấm để vào Cửa ải cuối",
  actionLabel: "Vào Cửa ải",
  ariaLabel: "Cửa ải cuối. Đã sẵn sàng. Bấm để vào.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 1,
  waypoint: 14,
};

const mockClearedGate: MapNode = {
  ...mockCurrentGate,
  state: "cleared",
  status: "Đã vượt qua",
};

const mockCurrentTreasure: MapNode = {
  id: "treasure",
  kind: "treasure",
  state: "current",
  href: "/kho-bau",
  title: "Kho báu Sự sống",
  kicker: "Đích đến",
  label: "Mở rương và nhận giấy chứng nhận",
  plate: "Kho báu",
  plateSub: null,
  status: "Đã sẵn sàng",
  hint: "Bấm để mở rương",
  actionLabel: "Mở rương",
  ariaLabel: "Kho báu Sự sống. Đã sẵn sàng. Bấm để mở rương.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 1,
  waypoint: 17,
};

const mockClearedTreasure: MapNode = {
  ...mockCurrentTreasure,
  state: "cleared",
  status: "Đã mở rương",
};

describe("MapNodeButton", () => {
  it("renders with aria-label and aria-disabled='false' when current", () => {
    render(<MapNodeButton node={mockCurrentChapter1} />);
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
    render(<MapNodeButton node={mockCurrentChapter1} onClick={onClick} />);
    const btn = screen.getByRole("button", { name: /Chương 1: Vương quốc Máu/ });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not have nested buttons or interactive tags inside the button", () => {
    const { container } = render(<MapNodeButton node={mockCurrentChapter1} />);
    const button = container.querySelector("button");
    expect(button).toBeInTheDocument();
    expect(button?.querySelectorAll("button").length).toBe(0);
    expect(button?.querySelectorAll("a").length).toBe(0);
  });

  it("renders chapter number in disc and puts glowing ring inside .disc for current chapter", () => {
    const { container } = render(<MapNodeButton node={mockCurrentChapter1} />);
    const disc = container.querySelector(".disc");
    expect(disc).toBeInTheDocument();

    // Chapter number 1 is in disc
    const num = disc?.querySelector(".num");
    expect(num).toBeInTheDocument();
    expect(num?.textContent).toBe("1");

    // Ring is a child of .disc (con của đĩa per F3)
    const ring = disc?.querySelector(".ring");
    expect(ring).toBeInTheDocument();

    // Bubble is present
    expect(container.querySelector(".bubble")).toBeInTheDocument();
  });

  it("renders relic badge and tick badge for cleared chapter, without ring or bubble", () => {
    const { container } = render(<MapNodeButton node={mockClearedChapter1} />);
    const disc = container.querySelector(".disc");
    expect(disc).toBeInTheDocument();

    // No number in disc
    expect(disc?.querySelector(".num")).toBeNull();

    // Relic svg with currentColor is present in disc
    const relicSvg = disc?.querySelector("svg");
    expect(relicSvg).toBeInTheDocument();
    const relicPath = relicSvg?.querySelector("path");
    expect(relicPath).toHaveAttribute("fill", "currentColor");

    // Checkmark badge is present with approved green background (tokens.success[500])
    const checkBadge = container.querySelector(".badge");
    expect(checkBadge).toBeInTheDocument();
    expect(checkBadge).toHaveStyle({ backgroundColor: tokens.success[500] });

    // No ring and no bubble
    expect(disc?.querySelector(".ring")).toBeNull();
    expect(container.querySelector(".bubble")).toBeNull();
  });

  it("renders lock icon in disc when node is locked", () => {
    const { container } = render(<MapNodeButton node={mockLockedNode} />);
    const disc = container.querySelector(".disc");
    expect(disc).toBeInTheDocument();

    const lockSvg = disc?.querySelector("svg");
    expect(lockSvg).toBeInTheDocument();
    // Has rect for the lock body
    expect(lockSvg?.querySelector("rect")).toBeInTheDocument();

    // No ring, no check badge, no bubble
    expect(disc?.querySelector(".ring")).toBeNull();
    expect(container.querySelector(".badge")).toBeNull();
    expect(container.querySelector(".bubble")).toBeNull();
  });

  it("renders arch icon for current and cleared gate node, with sm class", () => {
    const { container, rerender } = render(<MapNodeButton node={mockCurrentGate} />);
    const btn = container.querySelector("button");
    expect(btn).toHaveClass("sm");

    const disc = container.querySelector(".disc");
    const ring = disc?.querySelector(".ring");
    expect(ring).toBeInTheDocument();
    expect(disc?.querySelector("svg")).toBeInTheDocument();

    rerender(<MapNodeButton node={mockClearedGate} />);
    expect(container.querySelector(".badge")).toBeInTheDocument();
  });

  it("renders chest icon for current and cleared treasure node", () => {
    const { container, rerender } = render(<MapNodeButton node={mockCurrentTreasure} />);
    const disc = container.querySelector(".disc");
    const ring = disc?.querySelector(".ring");
    expect(ring).toBeInTheDocument();
    expect(disc?.querySelector("svg")).toBeInTheDocument();

    rerender(<MapNodeButton node={mockClearedTreasure} />);
    expect(container.querySelector(".badge")).toBeInTheDocument();
  });
});
