import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { clot } from "./content";
import RepairVesselLevel from "./RepairVesselLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <RepairVesselLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const click = (name: RegExp | string) => userEvent.click(screen.getByRole("button", { name }));
const dropOnWound = async (name: RegExp) => {
  await click(name);
  await click(/^Vết thương/);
};
// pick the platelet ONCE, then tap the wound 4 times (selection persists as in the baseline)
const plugAll = async () => {
  await click(/^Tiểu cầu/);
  for (let i = 0; i < 4; i++) await click(/^Vết thương/);
};
const stepTexts = () =>
  Array.from(document.querySelectorAll("ol li")).map((li) => li.textContent ?? "");
const check = () => click("Kiểm tra");

// initial order [2,0,3,1] -> [0,1,2,3] with ↑ presses
const sortOrder = async () => {
  await click(`Đưa lên: ${clot[0]}`); // [0,2,3,1]
  await click(`Đưa lên: ${clot[1]}`); // [0,2,1,3]
  await click(`Đưa lên: ${clot[1]}`); // [0,1,2,3]
};

describe("RepairVesselLevel", () => {
  it("starts from order [2,0,3,1]", () => {
    setup();
    const t = stepTexts();
    [2, 0, 3, 1].forEach((v, i) => expect(t[i]).toContain(clot[v]));
  });

  it("4 platelets then correct order → 20/20", async () => {
    const onComplete = setup();
    await plugAll();
    expect(screen.getByText("Lượt vá: 4/4")).toBeInTheDocument();
    await sortOrder();
    await check();
    expect(screen.getByText(/Tiểu cầu tạo nút ban đầu và fibrin/)).toBeInTheDocument();
    await click("Tiếp tục");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 0 });
  });

  it("dropping red/white cell counts an error with baseline feedback", async () => {
    const onComplete = setup();
    await dropOnWound(/^Hồng cầu/);
    expect(
      screen.getByText(/Hồng cầu có chức năng chủ yếu là vận chuyển khí\./),
    ).toBeInTheDocument();
    await dropOnWound(/^Bạch cầu/);
    expect(screen.getByText(/Bạch cầu chủ yếu tham gia bảo vệ cơ thể\./)).toBeInTheDocument();
    await plugAll();
    await sortOrder();
    await check();
    await click("Tiếp tục");
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 2, hints: 0 });
  });

  it("wrong order counts one error, keeps the order, allows retry", async () => {
    const onComplete = setup();
    await plugAll();
    await check();
    expect(screen.getByText(/Trình tự đúng bắt đầu từ tổn thương/)).toBeInTheDocument();
    expect(stepTexts()[0]).toContain(clot[2]);
    await sortOrder();
    await check();
    await click("Tiếp tục");
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 1, hints: 0 });
  });

  it("tapping the wound with nothing selected shows the baseline prompt, no error", async () => {
    const onComplete = setup();
    await click(/^Vết thương/);
    expect(
      screen.getByText("Hãy chọn một trong ba loại trước khi đưa tới vết thương."),
    ).toBeInTheDocument();
    await plugAll();
    await sortOrder();
    await check();
    await click("Tiếp tục");
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 0 });
  });

  it("check before 4 plugs shows guidance and no error", async () => {
    setup();
    await check();
    expect(screen.getByText(/đưa đến vết thương đủ 4 lượt/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kiểm tra" })).toBeInTheDocument();
  });

  it("up/down arrow buttons have accessible names", () => {
    setup();
    expect(screen.getByRole("button", { name: `Đưa xuống: ${clot[2]}` })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: `Đưa lên: ${clot[1]}` })).toBeInTheDocument();
  });

  it("hint counts and shows the baseline hint", async () => {
    const onComplete = setup();
    await click(/Gợi ý/);
    expect(screen.getByText(/Đặt tiểu cầu trước/)).toBeInTheDocument();
    await plugAll();
    await sortOrder();
    await check();
    await click("Tiếp tục");
    expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 1 });
  });

  it("wound scene names the plug count and bleeding level and draws one cluster per drop", async () => {
    setup();
    await click(/^Tiểu cầu/);
    await click(/^Vết thương/);
    await click(/^Vết thương/);
    const wound = screen.getByRole("button", {
      name: /^Vết thương.*lượt vá 2\/4, máu chỉ còn rỉ nhẹ/,
    });
    expect(wound.querySelectorAll('[data-part="plug"]')).toHaveLength(2);
    expect(wound.querySelector("[data-bleeding]")).toHaveAttribute("data-bleeding", "light");
  });

  it("4 drops stop the bleeding; solving the order adds the fibrin mesh", async () => {
    setup();
    await plugAll();
    const wound = screen.getByRole("button", { name: /máu đã ngừng chảy/ });
    expect(wound.querySelector("[data-bleeding]")).toHaveAttribute("data-bleeding", "stopped");
    expect(wound.querySelector('[data-part="fibrin"]')).toBeNull();
    await sortOrder();
    await check();
    expect(wound.querySelector('[data-part="fibrin"]')).not.toBeNull();
  });

  it("up/down arrow buttons explain themselves in a tooltip", async () => {
    setup();
    await userEvent.hover(screen.getByRole("button", { name: `Đưa lên: ${clot[0]}` }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Đưa bước này lên trên một bậc");
  });
});
