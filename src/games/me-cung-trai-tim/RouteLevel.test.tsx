import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { STATIONS } from "./content";
import RouteLevel from "./RouteLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <RouteLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const tap = (name: string) => userEvent.click(screen.getByRole("button", { name }));
// From Tâm nhĩ phải round both loops and back.
const ORDER = [...STATIONS.slice(1), STATIONS[0]].map((s) => s.name);

describe("RouteLevel", () => {
  it("starts at Tâm nhĩ phải with no segment drawn and no numbers on the stations", () => {
    setup();
    expect(screen.getByText("Đã nối 0/10 đoạn", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Tâm nhĩ phải", { selector: "b" })).toBeInTheDocument();
    for (const s of STATIONS)
      expect(screen.getByRole("button", { name: s.name })).toBeInTheDocument();
    expect(document.querySelectorAll(".hq-edge")).toHaveLength(0);
  });

  it("tapping the ten stations in blood order completes with 50/50, 0 errors", async () => {
    const onComplete = setup();
    for (const [i, n] of ORDER.entries()) {
      await tap(n);
      expect(document.querySelectorAll(".hq-edge")).toHaveLength(i + 1);
    }
    expect(screen.getByText(/Hồng Hồng đã hoàn thành cả hai vòng tuần hoàn/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 50, max: 50, errors: 0, hints: 0 });
  });

  it("a wrong station adds an error, asks to choose again without spelling out the answer, draws nothing", async () => {
    const onComplete = setup();
    await tap("Động mạch chủ");
    expect(screen.getByText("Chưa đúng, xin chọn lại.")).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(STATIONS[0].hint))).not.toBeInTheDocument();
    expect(document.querySelectorAll(".hq-edge")).toHaveLength(0);
    for (const n of ORDER) await tap(n);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 50, max: 50, errors: 1, hints: 0 });
  });

  it("stations are operable with Enter and Space", async () => {
    setup();
    screen.getByRole("button", { name: "Tâm thất phải" }).focus();
    await userEvent.keyboard("{Enter}");
    screen.getByRole("button", { name: "Động mạch phổi" }).focus();
    await userEvent.keyboard(" ");
    expect(screen.getByText("Đã nối 2/10 đoạn", { exact: false })).toBeInTheDocument();
  });
});
