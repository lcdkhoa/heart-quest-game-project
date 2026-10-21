import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CirculationSvg from "./CirculationSvg";

function stubMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: reduce,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
}

describe("CirculationSvg", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("pulses the active node with SMIL by default", () => {
    stubMotion(false);
    const { container } = render(<CirculationSvg step={0} reached={0} complete={false} />);
    expect(container.querySelectorAll("animate").length).toBeGreaterThan(0);
  });

  it("renders no SMIL animation under prefers-reduced-motion", () => {
    stubMotion(true);
    const { container } = render(<CirculationSvg step={0} reached={0} complete={false} />);
    expect(container.querySelectorAll("animate")).toHaveLength(0);
  });
});
