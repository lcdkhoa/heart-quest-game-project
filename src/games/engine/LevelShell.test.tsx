import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "../../../test/render";
import LevelShell from "./LevelShell";

describe("LevelShell", () => {
  it("shows step heading, live feedback and actions", () => {
    renderWithProviders(
      <LevelShell
        title="Giải mã tế bào"
        step={2}
        total={3}
        errors={1}
        hints={2}
        feedback={{ tone: "error", text: "Chưa đúng" }}
        actions={<button>Tiếp</button>}
      >
        <p>nội dung</p>
      </LevelShell>,
    );
    expect(screen.getByText("NHIỆM VỤ 2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Giải mã tế bào" })).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Chưa đúng");
    expect(screen.getByRole("button", { name: "Tiếp" })).toBeInTheDocument();
    expect(screen.getByText("nội dung")).toBeInTheDocument();
  });

  it("keeps the live region mounted when there is no feedback", () => {
    renderWithProviders(
      <LevelShell title="t" step={1} total={1} errors={0} hints={0} feedback={null} actions={null}>
        x
      </LevelShell>,
    );
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("remounts ModernAlert with a fresh DOM node when feedback reference changes with the same text", () => {
    const { rerender } = renderWithProviders(
      <LevelShell
        title="t"
        step={1}
        total={1}
        errors={0}
        hints={0}
        feedback={{ tone: "error", text: "Chưa đúng" }}
        actions={null}
      >
        x
      </LevelShell>,
    );
    const alert1 = screen.getByRole("alert");
    rerender(
      <LevelShell
        title="t"
        step={1}
        total={1}
        errors={0}
        hints={0}
        feedback={{ tone: "error", text: "Chưa đúng" }}
        actions={null}
      >
        x
      </LevelShell>,
    );
    const alert2 = screen.getByRole("alert");
    expect(alert1).not.toBe(alert2);
  });
});
