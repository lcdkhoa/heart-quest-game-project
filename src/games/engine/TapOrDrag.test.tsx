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
});
