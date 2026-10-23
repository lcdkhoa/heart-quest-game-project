import { describe, expect, it } from "vitest";
import { screen, waitFor } from "../../../test/render";
import type { ProgressRepository } from "@/storage/ProgressRepository";
import RouteGuard from "./RouteGuard";
import { renderShell, withPlayer } from "./shellTestUtils";

describe("RouteGuard", () => {
  it("renders nothing secret while loading", async () => {
    const hanging: ProgressRepository = {
      persistent: true,
      load: () => new Promise(() => {}),
      save: async () => {},
      reset: async () => {},
    };
    const { router } = await renderShell(
      <RouteGuard route={{ kind: "map" }}>
        <p>BÍ MẬT</p>
      </RouteGuard>,
      { repo: hanging },
    );
    expect(screen.queryByText("BÍ MẬT")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it.each([
    [{ kind: "map" }, "stage"],
    [{ kind: "gate" }, "stage"],
    [{ kind: "video", chapter: "vuong-quoc-mau" }, "focus"],
  ] as const)("shows the loading skeleton in the %j page tier", async (route, tier) => {
    const hanging: ProgressRepository = {
      persistent: true,
      load: () => new Promise(() => {}),
      save: async () => {},
      reset: async () => {},
    };
    const { container } = await renderShell(
      <RouteGuard route={route}>
        <p>BÍ MẬT</p>
      </RouteGuard>,
      { repo: hanging },
    );
    expect(container.querySelector("[data-tier]")).toHaveAttribute("data-tier", tier);
  });

  it("renders children once the player may enter", async () => {
    await renderShell(
      <RouteGuard route={{ kind: "map" }}>
        <p>BÍ MẬT</p>
      </RouteGuard>,
      { progress: withPlayer() },
    );
    expect(await screen.findByText("BÍ MẬT")).toBeInTheDocument();
  });

  it("replaces to redirect and never renders children", async () => {
    const { router } = await renderShell(
      <RouteGuard route={{ kind: "map" }}>
        <p>BÍ MẬT</p>
      </RouteGuard>,
      { progress: null },
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
    expect(screen.queryByText("BÍ MẬT")).not.toBeInTheDocument();
  });

  it("redirects a returning player away from the welcome page", async () => {
    const { router } = await renderShell(
      <RouteGuard route={{ kind: "welcome" }}>
        <p>BÍ MẬT</p>
      </RouteGuard>,
      { progress: withPlayer() },
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/ban-do"));
    expect(screen.queryByText("BÍ MẬT")).not.toBeInTheDocument();
  });
});
