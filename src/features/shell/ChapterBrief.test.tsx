import { describe, expect, it } from "vitest";
import { screen, userEvent } from "../../../test/render";
import ChapterBrief from "./ChapterBrief";
import { renderShell, withChapter1Cleared, withPlayer } from "./shellTestUtils";

describe("ChapterBrief", () => {
  it("renders banner with theme, name, and 3 chips (AC-C1)", async () => {
    await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: withPlayer(),
    });

    expect(await screen.findByText("CHƯƠNG 1 · KHÁM PHÁ DÒNG MÁU")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "VƯƠNG QUỐC MÁU" })).toBeInTheDocument();
    expect(screen.getByText("3 nhiệm vụ")).toBeInTheDocument();
    expect(screen.getByText("Điểm chương tối đa: 100")).toBeInTheDocument();
    expect(screen.getByText("Bảo vật: 💎 Tinh thể Máu")).toBeInTheDocument();
  });

  it("renders Hong Hong guide with speech bubble", async () => {
    await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: withPlayer(),
    });

    expect(await screen.findByText("Hồng Hồng")).toBeInTheDocument();
    expect(screen.getByAltText("Hồng Hồng")).toBeInTheDocument();
    expect(
      screen.getByText(/Hồng Hồng đã khám phá những thành phần quan trọng của máu/i),
    ).toBeInTheDocument();
  });

  it("renders quest trail in new chapter state (AC-C2, AC-C3)", async () => {
    const { router } = await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: withPlayer(),
    });

    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(4); // 3 levels + 1 relic

    expect(items[0]).toHaveAttribute("aria-label", "Nhiệm vụ 1: Giải mã tế bào, đang chờ bạn");
    expect(items[1]).toHaveAttribute("aria-label", "Nhiệm vụ 2: Nối mạch kiến thức, chưa mở khóa");
    expect(items[2]).toHaveAttribute("aria-label", "Nhiệm vụ 3: Vá thành mạch, chưa mở khóa");
    expect(items[3]).toHaveAttribute("aria-label", "Bảo vật: Tinh thể Máu, chưa nhận");

    expect(screen.getByText("0 / 3 nhiệm vụ hoàn thành")).toBeInTheDocument();
    expect(screen.queryByText(/Điểm chương:/)).not.toBeInTheDocument();

    const cta = screen.getByRole("button", { name: /VƯỢT THỬ THÁCH 1/i });
    expect(cta).toBeInTheDocument();
    await userEvent.click(cta);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-1");
  });

  it("renders quest trail in partial progress state (AC-C2, AC-C3)", async () => {
    const base = withPlayer();
    const progressWithL1 = {
      ...base,
      chapters: {
        ...base.chapters,
        "vuong-quoc-mau": {
          ...base.chapters["vuong-quoc-mau"],
          levels: {
            1: {
              raw: 38,
              max: 40,
              errors: 0,
              hints: 0,
              elapsedMs: 15000,
              completedAt: "2026-10-21T00:00:00.000Z",
            },
          },
        },
      },
    };

    const { router } = await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: progressWithL1,
    });

    const items = await screen.findAllByRole("listitem");
    expect(items[0]).toHaveAttribute(
      "aria-label",
      "Nhiệm vụ 1: Giải mã tế bào, đã hoàn thành, 38 trên 40 điểm",
    );
    expect(items[0]).toHaveTextContent("✓ 38/40 điểm");

    expect(items[1]).toHaveAttribute("aria-label", "Nhiệm vụ 2: Nối mạch kiến thức, đang chờ bạn");
    expect(items[1]).toHaveTextContent("Sẵn sàng");

    expect(items[2]).toHaveAttribute("aria-label", "Nhiệm vụ 3: Vá thành mạch, chưa mở khóa");
    expect(items[2]).toHaveTextContent("Chưa mở");

    expect(screen.getByText("1 / 3 nhiệm vụ hoàn thành")).toBeInTheDocument();

    const cta = screen.getByRole("button", { name: /TIẾP TỤC: THỬ THÁCH 2/i });
    expect(cta).toBeInTheDocument();
    await userEvent.click(cta);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-2");
  });

  it("renders quest trail in cleared chapter state (AC-C4)", async () => {
    const cleared = withChapter1Cleared(withPlayer());
    const { router } = await renderShell(<ChapterBrief slug="vuong-quoc-mau" />, {
      progress: cleared,
    });

    const items = await screen.findAllByRole("listitem");
    expect(items[0]).toHaveTextContent("✓ 40/40 điểm");
    expect(items[1]).toHaveTextContent("✓ 15/15 điểm");
    expect(items[2]).toHaveTextContent("✓ 12/20 điểm");

    expect(items[3]).toHaveAttribute("aria-label", "Bảo vật: Tinh thể Máu, đã nhận");
    expect(items[3]).toHaveTextContent("Đã nhận");

    expect(screen.getByText("3 / 3 nhiệm vụ hoàn thành")).toBeInTheDocument();
    expect(screen.getByText(/Điểm chương: 89 \/ 100/)).toBeInTheDocument();

    const cta = screen.getByRole("button", { name: /CHƠI LẠI THỬ THÁCH 1/i });
    expect(cta).toBeInTheDocument();
    await userEvent.click(cta);
    expect(router.push).toHaveBeenCalledWith("/vuong-quoc-mau/nhiem-vu-1");
  });
});
