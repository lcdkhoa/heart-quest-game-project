import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "../../../test/render";
import LevelShell, { type LevelFeedback } from "./LevelShell";

describe("LevelShell", () => {
  it("shows step heading, live feedback without nested alert role, and actions", () => {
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
    // Nested alert role must NOT exist inside the live status region
    expect(status.querySelector('[role="alert"]')).toBeNull();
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

  it("preserves alert node on rerender with SAME feedback reference, remounts on NEW object reference", () => {
    const feedbackObj: LevelFeedback = { tone: "error", text: "Chưa đúng" };

    const { rerender } = renderWithProviders(
      <LevelShell
        title="t"
        step={1}
        total={1}
        errors={0}
        hints={0}
        feedback={feedbackObj}
        actions={null}
      >
        x
      </LevelShell>,
    );
    const status = screen.getByRole("status");
    const node1 = status.firstElementChild;
    expect(node1).not.toBeNull();

    // Rerender with SAME reference: node must be preserved
    rerender(
      <LevelShell
        title="t"
        step={1}
        total={1}
        errors={0}
        hints={0}
        feedback={feedbackObj}
        actions={null}
      >
        x
      </LevelShell>,
    );
    const node2 = screen.getByRole("status").firstElementChild;
    expect(node2).toBe(node1);

    // Rerender with NEW object reference (same content): fresh node mounted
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
    const node3 = screen.getByRole("status").firstElementChild;
    expect(node3).not.toBe(node1);
  });
});
