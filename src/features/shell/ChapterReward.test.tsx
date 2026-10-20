import { describe, expect, it } from "vitest";
import { screen, userEvent } from "../../../test/render";
import ChapterReward from "./ChapterReward";
import Confetti from "./Confetti";
import { renderShell, withChapter1Cleared, withPlayer } from "./shellTestUtils";

describe("ChapterReward", () => {
  it("shows relic, score '⭐ 89 / 100 điểm' and Hồng Hồng quote", async () => {
    const { router } = await renderShell(<ChapterReward slug="vuong-quoc-mau" />, {
      progress: withChapter1Cleared(withPlayer()),
    });
    expect(
      await screen.findByRole("heading", { level: 1, name: "TINH THỂ MÁU" }),
    ).toBeInTheDocument();
    expect(screen.getByText("💎")).toBeInTheDocument();
    expect(screen.getByText("⭐ 89 / 100 điểm")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Hồng Hồng: “Tuyệt quá! Vương quốc Máu đã được khôi phục. Tinh thể Máu sẽ soi sáng con đường đến Pháo đài Miễn dịch!”",
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /TRỞ VỀ BẢN ĐỒ/ }));
    expect(router.push).toHaveBeenCalledWith("/ban-do");
  });
});

describe("Confetti", () => {
  it("renders `count` decorative pieces", async () => {
    const { container } = await renderShell(<Confetti count={32} />);
    expect(container.querySelectorAll("[data-confetti]")).toHaveLength(32);
  });

  it("renders nothing when reduced motion is preferred", async () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: q.includes("reduce"),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as never;
    try {
      const { container } = await renderShell(<Confetti count={32} />);
      expect(container.querySelectorAll("[data-confetti]")).toHaveLength(0);
    } finally {
      window.matchMedia = original;
    }
  });
});
