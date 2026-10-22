import { describe, expect, it } from "vitest";
import { screen, userEvent, waitFor } from "../../../test/render";
import { renderShell, withAllCleared, withPlayer } from "../shell/shellTestUtils";
import TreasureChest from "./TreasureChest";

const solved = () => ({
  ...withAllCleared(withPlayer()),
  gateSolvedAt: "2026-10-20T08:00:00.000Z",
});

describe("TreasureChest", () => {
  it("opening dispatches issueCertificate and returns to the map", async () => {
    const { repo, router } = await renderShell(<TreasureChest />, { progress: solved() });
    await userEvent.click(await screen.findByRole("button", { name: "Mở rương kho báu" }));
    await waitFor(async () => expect((await repo.load())?.certificateIssuedAt).toBeTruthy());
    expect(router.push).toHaveBeenCalledWith("/ban-do");
  });

  it("the '✨ MỞ KHO BÁU' button does the same, with confetti", async () => {
    const { router, container } = await renderShell(<TreasureChest />, { progress: solved() });
    await userEvent.click(await screen.findByRole("button", { name: "✨ MỞ KHO BÁU" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/ban-do"));
    expect(container.ownerDocument.querySelectorAll("[data-confetti]")).toHaveLength(75);
  });

  it("when the certificate already exists, opening goes straight to /giay-chung-nhan", async () => {
    const issued = "2026-10-19T08:00:00.000Z";
    const { repo, router } = await renderShell(<TreasureChest />, {
      progress: { ...solved(), certificateIssuedAt: issued },
    });
    await userEvent.click(await screen.findByRole("button", { name: "✨ MỞ KHO BÁU" }));
    expect(router.push).toHaveBeenCalledWith("/giay-chung-nhan");
    expect((await repo.load())?.certificateIssuedAt).toBe(issued);
  });
});
