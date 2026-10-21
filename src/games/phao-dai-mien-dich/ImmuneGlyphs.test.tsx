import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Shape } from "./bindingShapes";
import { Antibody, Antigen } from "./ImmuneGlyphs";

const SHAPES: readonly Shape[] = ["triangle", "circle", "square"];

describe("ImmuneGlyphs", () => {
  describe("Antigen", () => {
    it.each(SHAPES)("renders epitope %s with data-shape and aria-hidden", (shape) => {
      const { container } = render(<Antigen epitope={shape} />);
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("data-shape", shape);
      expect(container.querySelectorAll("mask, clipPath")).toHaveLength(0);
      expect(container.innerHTML).toContain("var(--lh-feedback-success)");
    });
  });

  describe("Antibody", () => {
    it.each(SHAPES)(
      "renders paratope %s with data-shape and aria-hidden without stroke attribute",
      (shape) => {
        const { container } = render(<Antibody paratope={shape} />);
        const svg = container.querySelector("svg");
        expect(svg).toBeInTheDocument();
        expect(svg).toHaveAttribute("aria-hidden", "true");
        expect(svg).toHaveAttribute("data-shape", shape);
        expect(container.querySelectorAll("mask, clipPath")).toHaveLength(0);
        expect(container.innerHTML).toContain("var(--lh-feedback-info)");

        // M2: No stroke on Antibody
        const path = container.querySelector("path");
        expect(path).not.toHaveAttribute("stroke");
        expect(path).not.toHaveAttribute("stroke-width");
      },
    );
  });
});
