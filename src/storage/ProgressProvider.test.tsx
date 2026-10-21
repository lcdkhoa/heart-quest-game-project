import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "../../test/render";
import { MemoryProgressRepository } from "./MemoryProgressRepository";
import type { ProgressRepository } from "./ProgressRepository";
import { ProgressProvider, useProgress } from "./ProgressProvider";

function Probe() {
  const s = useProgress();
  return <p>{s.status}</p>;
}

const TEXT = "Tiến độ sẽ không được lưu trên thiết bị này.";

describe("ProgressProvider", () => {
  it("shows the warning banner when persistent is false", async () => {
    renderWithProviders(
      <ProgressProvider repo={new MemoryProgressRepository()}>
        <Probe />
      </ProgressProvider>,
    );
    expect(await screen.findByText(TEXT)).toBeInTheDocument();
    expect(screen.getByText(TEXT).closest(".no-print")).not.toBeNull();
    expect(screen.getByText("ready")).toBeInTheDocument();
  });

  it("hides the banner when storage is persistent", async () => {
    const repo: ProgressRepository = {
      load: async () => null,
      save: async () => {},
      reset: async () => {},
      persistent: true,
    };
    renderWithProviders(
      <ProgressProvider repo={repo}>
        <Probe />
      </ProgressProvider>,
    );
    expect(await screen.findByText("ready")).toBeInTheDocument();
    expect(screen.queryByText(TEXT)).not.toBeInTheDocument();
  });
});
