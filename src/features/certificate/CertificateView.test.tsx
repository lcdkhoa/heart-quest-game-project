import { beforeEach, describe, expect, it, vi } from "vitest";
import { SnackbarProvider } from "@/contexts/SnackbarContext";
import type { Progress } from "@/domain/progress";
import { screen, userEvent, waitFor } from "../../../test/render";
import { renderShell, withAllCleared, withPlayer } from "../shell/shellTestUtils";
import CertificateView from "./CertificateView";
import { CSV_FILENAME } from "./csv";
import { certificateData } from "./data";
import * as download from "./download";
import { PDF_FILENAME } from "./pdf";

vi.mock("@/app/fonts", () => ({
  certFonts: {
    title: { style: { fontFamily: "TitleFont" } },
    body: { style: { fontFamily: "BodyFont" } },
  },
}));

vi.mock("./download", async (orig) => ({
  ...(await orig<typeof import("./download")>()),
  downloadBlob: vi.fn(),
}));

vi.mock("./draw", async (orig) => ({
  ...(await orig<typeof import("./draw")>()),
  drawCertificate: vi.fn(),
}));

const ISSUED = "2026-10-20T08:00:00.000Z";
const done = (): Progress => ({
  ...withAllCleared(withPlayer("Nguyễn Lan", "8A1")),
  certificateIssuedAt: ISSUED,
});

const view = (progress: Progress = done()) =>
  renderShell(
    <SnackbarProvider>
      <CertificateView />
    </SnackbarProvider>,
    { progress },
  );

describe("CertificateView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as never);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/jpeg;base64,/9j/AAA=",
    );
  });

  it("shows upper-cased name, class, rank, score and date", async () => {
    await view();
    expect(await screen.findByText("NGUYỄN LAN")).toBeInTheDocument();
    expect(screen.getByText("Lớp 8A1")).toBeInTheDocument();
    expect(screen.getByText(certificateData(done()).rank)).toBeInTheDocument();
    expect(screen.getByText("300 / 300 điểm")).toBeInTheDocument();
    expect(screen.getByText(/Ngày hoàn thành: 20\/10\/2026/)).toBeInTheDocument();
  });

  it("draws the three badges as svg, with no emoji", async () => {
    const { container } = await view();
    await screen.findByText("NGUYỄN LAN");
    const badges = container.querySelector(".cert-badges");
    expect(badges?.querySelectorAll("svg")).toHaveLength(3);
    expect(badges?.textContent).not.toMatch(/[💎🛡💖]/u);
  });

  it("hides the date line when there is no completion date", async () => {
    await view({ ...done(), certificateIssuedAt: null });
    await screen.findByText("NGUYỄN LAN");
    expect(screen.queryByText(/Ngày hoàn thành/)).not.toBeInTheDocument();
  });

  it("downloads a PDF blob", async () => {
    await view();
    await userEvent.click(
      await screen.findByRole("button", { name: "📥 TẢI GIẤY CHỨNG NHẬN PDF" }),
    );
    await waitFor(() => expect(download.downloadBlob).toHaveBeenCalledTimes(1));
    const [blob, name] = vi.mocked(download.downloadBlob).mock.calls[0];
    expect(blob.type).toBe("application/pdf");
    expect(name).toBe(PDF_FILENAME);
  });

  it("shows a snackbar when PDF creation fails", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(() => {
      throw new Error("tainted");
    });
    await view();
    await userEvent.click(
      await screen.findByRole("button", { name: "📥 TẢI GIẤY CHỨNG NHẬN PDF" }),
    );
    expect(
      await screen.findByText(
        "Không thể tạo PDF trên trình duyệt này. Bạn có thể bấm In và chọn Lưu thành PDF.",
      ),
    ).toBeInTheDocument();
    expect(download.downloadBlob).not.toHaveBeenCalled();
  });

  it("exports the CSV", async () => {
    await view();
    await userEvent.click(await screen.findByRole("button", { name: "📊 Xuất kết quả CSV" }));
    const [blob, name] = vi.mocked(download.downloadBlob).mock.calls[0];
    expect(name).toBe(CSV_FILENAME);
    expect(blob.type).toBe("text/csv;charset=utf-8");
    expect(blob.size).toBeGreaterThan(10);
    const buffer = await new Promise<ArrayBuffer>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(blob);
    });
    const bytes = new Uint8Array(buffer);
    expect(Array.from(bytes.slice(0, 4))).toEqual([0xef, 0xbb, 0xbf, 0x22]);
  });

  it("prints and returns to the map", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    const { router } = await view();
    await userEvent.click(await screen.findByRole("button", { name: "🖨️ IN A4 NGANG" }));
    expect(print).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "🗺️ XEM BẢN ĐỒ" }));
    expect(router.push).toHaveBeenCalledWith("/ban-do");
  });
});
