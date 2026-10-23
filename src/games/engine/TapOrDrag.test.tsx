import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import TapOrDrag from "./TapOrDrag";

const ITEMS = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
];
const TARGETS = [
  { id: "t1", label: "Slot 1" },
  { id: "t2", label: "Slot 2" },
];

function setup() {
  const onPlace = vi.fn();
  renderWithProviders(<TapOrDrag items={ITEMS} targets={TARGETS} onPlace={onPlace} />);
  return onPlace;
}

describe("TapOrDrag", () => {
  it("tap item then tap target calls onPlace", async () => {
    const onPlace = setup();
    await userEvent.click(screen.getByRole("button", { name: /Beta/ }));
    expect(screen.getByRole("button", { name: /Beta/ })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: /Slot 2/ }));
    expect(onPlace).toHaveBeenCalledTimes(1);
    expect(onPlace).toHaveBeenCalledWith("b", "t2");
    expect(screen.getByRole("button", { name: /Beta/ })).toHaveAttribute("aria-pressed", "false");
  });

  it("tapping a target with nothing picked does nothing", async () => {
    const onPlace = setup();
    await userEvent.click(screen.getByRole("button", { name: /Slot 1/ }));
    expect(onPlace).not.toHaveBeenCalled();
  });

  it("keyboard Space to pick, arrows + Space to drop calls onPlace", async () => {
    const onPlace = setup();
    screen.getByRole("button", { name: /Alpha/ }).focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("button", { name: /Slot 2/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getByRole("button", { name: /Slot 1/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard(" ");
    expect(onPlace).toHaveBeenCalledWith("a", "t2");
  });

  it("Escape cancels a pick", async () => {
    const onPlace = setup();
    screen.getByRole("button", { name: /Alpha/ }).focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: /Alpha/ })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(screen.getByRole("button", { name: /Slot 1/ }));
    expect(onPlace).not.toHaveBeenCalled();
  });

  it("items are draggable (dnd-kit) with accessible names and targets show their state", () => {
    renderWithProviders(
      <TapOrDrag
        items={ITEMS}
        targets={[{ id: "t1", label: "Slot 1", filled: "Alpha", state: "bad" }, TARGETS[1]]}
        onPlace={() => {}}
      />,
    );
    const item = screen.getByRole("button", { name: /^Alpha/ });
    expect(item).toHaveAttribute("aria-roledescription", "draggable");
    expect(screen.getByRole("button", { name: /Slot 1.*Alpha/ })).toHaveAttribute(
      "data-state",
      "bad",
    );
  });

  it("keepSelection keeps the item picked so it can be placed repeatedly", async () => {
    const onPlace = vi.fn();
    renderWithProviders(
      <TapOrDrag items={ITEMS} targets={TARGETS} onPlace={onPlace} keepSelection />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    await userEvent.click(screen.getByRole("button", { name: /Slot 1/ }));
    await userEvent.click(screen.getByRole("button", { name: /Slot 1/ }));
    expect(onPlace).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: /Alpha/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("onTargetWithoutPick fires when a target is tapped with nothing picked", async () => {
    const onPlace = vi.fn();
    const without = vi.fn();
    renderWithProviders(
      <TapOrDrag items={ITEMS} targets={TARGETS} onPlace={onPlace} onTargetWithoutPick={without} />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Slot 2/ }));
    expect(without).toHaveBeenCalledWith("t2");
    expect(onPlace).not.toHaveBeenCalled();
  });

  it("renders item icon in aria-hidden span before label and preserves accessible name", () => {
    renderWithProviders(
      <TapOrDrag
        items={[{ id: "x", label: "Huyết tương", icon: <span data-testid="test-icon">ICON</span> }]}
        targets={TARGETS}
        onPlace={() => {}}
      />,
    );
    const button = screen.getByRole("button", { name: "Huyết tương" });
    expect(button).toBeInTheDocument();
    const iconSpan = button.querySelector('[aria-hidden="true"]');
    expect(iconSpan).toBeInTheDocument();
    expect(iconSpan).toHaveTextContent("ICON");
  });

  it("renders target filledIcon in aria-hidden span before filled text", () => {
    renderWithProviders(
      <TapOrDrag
        items={ITEMS}
        targets={[
          {
            id: "t1",
            label: "Vị trí 1",
            filled: "4 tiểu cầu",
            filledIcon: <span data-testid="target-icon">TC</span>,
          },
        ]}
        onPlace={() => {}}
      />,
    );
    const button = screen.getByRole("button", { name: /Vị trí 1.*4 tiểu cầu/ });
    expect(button).toBeInTheDocument();
    const iconSpan = button.querySelector('[aria-hidden="true"]');
    expect(iconSpan).toBeInTheDocument();
    expect(iconSpan).toHaveTextContent("TC");
  });

  it("selection status line only contains label even when item has icon", async () => {
    renderWithProviders(
      <TapOrDrag
        items={[{ id: "x", label: "Tiểu cầu", icon: <span>icon-x</span> }]}
        targets={TARGETS}
        onPlace={() => {}}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Tiểu cầu" }));
    const status = screen.getByText(/Đang chọn:/);
    expect(status).toHaveTextContent("Đang chọn: Tiểu cầu — chọn vị trí để đặt");
    expect(status).not.toHaveTextContent("icon-x");
  });

  it("renders prominent badge when item.note is present", () => {
    renderWithProviders(
      <TapOrDrag
        items={[
          {
            id: "x",
            label: "Hồng cầu",
            note: "Đã ghép",
            noteIcon: <span data-testid="note-icon" />,
          },
        ]}
        targets={TARGETS}
        onPlace={() => {}}
      />,
    );
    const badge = screen.getByText("Đã ghép");
    expect(badge).toBeInTheDocument();
    // Verify badge element is styled as a prominent pill badge
    expect(badge).toHaveStyle({
      backgroundColor: "var(--lh-quest-done)",
      color: "#FFFFFF",
    });
  });

  it("renders paired grid layout with matching row indices when items and targets have equal length", () => {
    renderWithProviders(
      <TapOrDrag
        itemsTitle="Thành phần máu"
        targetsTitle="Chức năng"
        items={ITEMS}
        targets={TARGETS}
        onPlace={() => {}}
      />,
    );
    const itemA = screen.getByRole("button", { name: /^Alpha/ });
    const target1 = screen.getByRole("button", { name: /^Slot 1/ });
    expect(itemA).toBeInTheDocument();
    expect(target1).toBeInTheDocument();
    // Alpha and Slot 1 share row index 2 in grid
    expect(itemA).toHaveAttribute("data-row", "2");
    expect(itemA).toHaveAttribute("data-col", "1");
    expect(target1).toHaveAttribute("data-row", "2");
    expect(target1).toHaveAttribute("data-col", "2");
  });

  it("renderTarget draws custom art inside one named target and reports the armed state", async () => {
    const onPlace = vi.fn();
    renderWithProviders(
      <TapOrDrag
        layout="scene"
        items={ITEMS}
        targets={[{ id: "w", label: "Vết thương", filled: "lượt vá 1/4" }]}
        renderTarget={(_, { armed }) => <span data-testid="art" data-armed={armed} />}
        onPlace={onPlace}
      />,
    );
    const target = screen.getByRole("button", { name: "Vết thương, lượt vá 1/4" });
    expect(screen.getByTestId("art")).toHaveAttribute("data-armed", "false");
    await userEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    expect(screen.getByTestId("art")).toHaveAttribute("data-armed", "true");
    await userEvent.click(target);
    expect(onPlace).toHaveBeenCalledWith("a", "w");
  });
});
