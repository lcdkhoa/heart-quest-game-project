import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { MapNode } from "./mapModel";
import MapPreviewCard from "./MapPreviewCard";

const mockChapter1: MapNode = {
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

const mockLockedChapter2: MapNode = {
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

const mockChapter3: MapNode = {
  id: "me-cung-trai-tim",
  kind: "chapter",
  state: "locked",
  href: null,
  title: "Mê cung Trái tim",
  kicker: "Chương 3, 4 nhiệm vụ",
  label: "Đường đi của máu",
  plate: "Mê cung Trái tim",
  plateSub: "Chương 3",
  status: "Chưa mở khóa",
  hint: "Hoàn thành Pháo đài Miễn dịch để mở khóa",
  actionLabel: null,
  ariaLabel: "Chương 3: Mê cung Trái tim. Chưa mở khóa.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 4,
  waypoint: 10,
};

const mockGate: MapNode = {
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
  ariaLabel: "Cửa ải cuối. Đã sẵn sàng.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 1,
  waypoint: 14,
};

const mockTreasure: MapNode = {
  id: "treasure",
  kind: "treasure",
  state: "locked",
  href: null,
  title: "Kho báu Sự sống",
  kicker: "Đích đến",
  label: "Mở rương và nhận giấy chứng nhận",
  plate: "Kho báu",
  plateSub: null,
  status: "Chưa mở khóa",
  hint: "Vượt Cửa ải cuối để mở rương",
  actionLabel: null,
  ariaLabel: "Kho báu Sự sống. Chưa mở khóa.",
  lockedSay: null,
  score: null,
  levelsPassed: 0,
  levelCount: 1,
  waypoint: 17,
};

describe("MapPreviewCard", () => {
  it("renders with aria-hidden='false' and shows kicker, title, label, status and hint when visible", () => {
    const { container } = render(<MapPreviewCard node={mockChapter1} visible={true} />);
    const card = container.querySelector(".card");
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute("aria-hidden", "false");

    expect(screen.getByText("Chương 1, 3 nhiệm vụ")).toBeInTheDocument();
    expect(screen.getByText("Vương quốc Máu")).toBeInTheDocument();
    expect(screen.getByText("Ai là ai trong dòng máu?")).toBeInTheDocument();
    expect(screen.getByText("Đang chờ bạn")).toBeInTheDocument();
    expect(screen.getByText("Bấm để xem video mở đầu")).toBeInTheDocument();
  });

  it("sets aria-hidden='true' and opacity 0 when visible is false", () => {
    const { container } = render(<MapPreviewCard node={mockChapter1} visible={false} />);
    const card = container.querySelector(".card");
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute("aria-hidden", "true");
    expect(card).toHaveStyle({ opacity: "0", visibility: "hidden" });
  });

  it("renders 16:9 image for chapter nodes and applies grayscale filter when locked", () => {
    const { container, rerender } = render(<MapPreviewCard node={mockChapter1} visible={true} />);
    const imgCurrent = container.querySelector("img");
    expect(imgCurrent).toBeInTheDocument();
    expect(imgCurrent).toHaveAttribute("src", "/images/chapter1.jpg");
    expect(imgCurrent).toHaveStyle({ filter: "none" });

    rerender(<MapPreviewCard node={mockLockedChapter2} visible={true} />);
    const imgLocked = container.querySelector("img");
    expect(imgLocked).toBeInTheDocument();
    expect(imgLocked).toHaveAttribute("src", "/images/chapter2.jpg");
    expect(imgLocked).toHaveStyle({ filter: "grayscale(1) contrast(.92)" });
  });

  it("renders card-art with arch icon for gate node and down class", () => {
    const { container } = render(<MapPreviewCard node={mockGate} visible={true} />);
    const card = container.querySelector(".card");
    expect(card).toHaveClass("down");
    expect(card).not.toHaveClass("right");

    const cardArt = container.querySelector(".card-art");
    expect(cardArt).toBeInTheDocument();
    expect(cardArt?.querySelector("svg")).toBeInTheDocument();
  });

  it("renders card-art with chest icon for treasure node and both down and right classes", () => {
    const { container } = render(<MapPreviewCard node={mockTreasure} visible={true} />);
    const card = container.querySelector(".card");
    expect(card).toHaveClass("down");
    expect(card).toHaveClass("right");

    const cardArt = container.querySelector(".card-art");
    expect(cardArt).toBeInTheDocument();
    expect(cardArt?.querySelector("svg")).toBeInTheDocument();
  });

  it("assigns down class to Chapter 3 (Mê cung Trái tim) per PT", () => {
    const { container } = render(<MapPreviewCard node={mockChapter3} visible={true} />);
    const card = container.querySelector(".card");
    expect(card).toHaveClass("down");
    expect(card).not.toHaveClass("right");
  });

  it("does not contain any button or link elements inside the preview card", () => {
    const { container } = render(<MapPreviewCard node={mockChapter1} visible={true} />);
    expect(container.querySelectorAll("button").length).toBe(0);
    expect(container.querySelectorAll("a").length).toBe(0);
  });
});
