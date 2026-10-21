import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DOCK_OFFSET, restGap } from "./bindingShapes";
import { BIND_MS, BindingStage, BOUNCE_MS } from "./BindingStage";

let mockReducedMotion = false;
vi.mock("@/components/icons/useReducedMotion", () => ({
  useReducedMotion: () => mockReducedMotion,
}));

describe("BindingStage", () => {
  it("exports timing bounds per spec §6.3", () => {
    expect(BIND_MS).toBeLessThanOrEqual(450);
    expect(BOUNCE_MS).toBeLessThanOrEqual(550);
  });

  it("renders role='img' and accessible label", () => {
    mockReducedMotion = false;
    render(
      <BindingStage
        epitope="triangle"
        paratope="triangle"
        state="idle"
        label="Kháng nguyên A, phần nhô hình tam giác"
      />,
    );
    const stage = screen.getByRole("img", {
      name: "Kháng nguyên A, phần nhô hình tam giác",
    });
    expect(stage).toBeInTheDocument();
    expect(stage).toHaveAttribute("data-state", "idle");
    expect(stage).toHaveAttribute("data-motion", "standard");
    expect(stage).toHaveAttribute("data-epitope", "triangle");
    expect(stage).toHaveAttribute("data-paratope", "triangle");
  });

  it("renders placeholder when paratope is not provided in idle state", () => {
    mockReducedMotion = false;
    const { container } = render(
      <BindingStage epitope="circle" state="idle" label="Kháng nguyên B, phần nhô hình tròn" />,
    );
    expect(screen.getByText("Kháng thể")).toBeInTheDocument();
    expect(container.querySelector('[data-shape="circle"]')).toBeInTheDocument();
  });

  it("applies docked visual state and translation", () => {
    mockReducedMotion = false;
    const { container } = render(
      <BindingStage epitope="triangle" paratope="triangle" state="docked" label="Đã khớp" />,
    );
    const stage = screen.getByRole("img", { name: "Đã khớp" });
    expect(stage).toHaveAttribute("data-state", "docked");
    const antigenGroup = container.querySelector('[data-testid="antigen-group"]');
    expect(antigenGroup).toHaveStyle({ transform: `translateY(${DOCK_OFFSET}px)` });
  });

  it("sets data-stop and --hq-reject-y for rejected state (triangle onto circle)", () => {
    mockReducedMotion = false;
    const { container } = render(
      <BindingStage epitope="triangle" paratope="circle" state="rejected" label="Không khớp" />,
    );
    const antigenGroup = container.querySelector('[data-testid="antigen-group"]');
    expect(antigenGroup).toBeInTheDocument();

    const expectedGap = restGap("triangle", "circle"); // 4.00
    const expectedStop = DOCK_OFFSET - expectedGap; // 24 - 4.00 = 20
    const actualStop = Number(antigenGroup?.getAttribute("data-stop"));

    expect(Math.abs(actualStop - expectedStop)).toBeLessThanOrEqual(0.15);
    const styleAttr = antigenGroup?.getAttribute("style") ?? "";
    expect(styleAttr).toContain("--hq-reject-y");
  });

  it("rerender with increased attempt creates a new antigen group DOM node", () => {
    mockReducedMotion = false;
    const { container, rerender } = render(
      <BindingStage
        epitope="triangle"
        paratope="square"
        state="rejected"
        attempt={0}
        label="Lần 1"
      />,
    );
    const firstGroup = container.querySelector('[data-testid="antigen-group"]');

    rerender(
      <BindingStage
        epitope="triangle"
        paratope="square"
        state="rejected"
        attempt={1}
        label="Lần 2"
      />,
    );
    const secondGroup = container.querySelector('[data-testid="antigen-group"]');

    expect(firstGroup).not.toBe(secondGroup);
  });

  it("respects reduced-motion by disabling animations and transitions", () => {
    mockReducedMotion = true;
    const { container, rerender } = render(
      <BindingStage epitope="square" paratope="circle" state="rejected" label="Không khớp" />,
    );
    const stage = screen.getByRole("img", { name: "Không khớp" });
    expect(stage).toHaveAttribute("data-motion", "reduced");

    const antigenGroup = container.querySelector('[data-testid="antigen-group"]');
    const stopY = DOCK_OFFSET - restGap("square", "circle");
    expect(antigenGroup).toHaveStyle({
      animation: "none",
      transition: "none",
      transform: `translateY(${stopY}px)`,
    });

    // Rerender as docked with reduced-motion
    rerender(<BindingStage epitope="square" paratope="square" state="docked" label="Đã khớp" />);
    expect(antigenGroup).toHaveStyle({
      transform: `translateY(${DOCK_OFFSET}px)`,
      transition: "none",
    });
  });

  it("does not use id-based mask or clipPath elements", () => {
    mockReducedMotion = false;
    const { container } = render(
      <BindingStage epitope="triangle" paratope="square" state="rejected" label="Kiểm tra SVG" />,
    );
    expect(container.querySelectorAll("mask, clipPath")).toHaveLength(0);
  });
});
