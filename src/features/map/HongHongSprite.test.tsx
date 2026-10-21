import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HongHongSprite from "./HongHongSprite";

describe("HongHongSprite", () => {
  it("renders with aria-hidden and biological biconcave shape (pale center)", () => {
    const { container } = render(<HongHongSprite running={false} facing={1} atNode={false} />);
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");

    // Check that outer body circle and inner depression circle exist
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBeGreaterThanOrEqual(2);
  });

  it("applies flip transform when facing left (-1)", () => {
    const { container } = render(<HongHongSprite running={false} facing={-1} atNode={true} />);
    const flip = container.querySelector(".hh-flip");
    expect(flip).toHaveClass("left");
  });

  it("applies running class when running is true", () => {
    const { container } = render(<HongHongSprite running={true} facing={1} atNode={false} />);
    const hh = container.querySelector(".hh");
    expect(hh).toHaveClass("running");
  });
});
