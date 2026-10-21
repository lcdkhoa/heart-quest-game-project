import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import { renderWithProviders, screen, userEvent } from "../../../test/render";
import { clues, parts } from "./content";
import DecodeCellsLevel from "./DecodeCellsLevel";

function setup() {
  const onComplete = vi.fn();
  renderWithProviders(
    <AudioProvider>
      <DecodeCellsLevel onComplete={onComplete} />
    </AudioProvider>,
  );
  return onComplete;
}

const pick = (i: number) =>
  userEvent.click(screen.getByRole("button", { name: new RegExp(parts[i].name) }));
const check = () => userEvent.click(screen.getByRole("button", { name: "Kiểm tra" }));

async function answerFrom(from: number) {
  for (const [i, c] of clues.slice(from).entries()) {
    await pick(c.a);
    await check();
    if (from + i < clues.length - 1) {
      await userEvent.click(screen.getByRole("button", { name: "Tiếp tục →" }));
    }
  }
}

describe("DecodeCellsLevel", () => {
  it("4 correct answers → 40/40", async () => {
    const onComplete = setup();
    await answerFrom(0);
    expect(screen.getByText(/Tiểu cầu là mảnh tế bào, tham gia cầm máu/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ raw: 40, max: 40, errors: 0, hints: 0 });
  });

  it("after a correct answer the question stays, hint and check are gone until Tiếp tục →", async () => {
    setup();
    await pick(clues[0].a);
    await check();
    expect(screen.getByText(clues[0].q)).toBeInTheDocument();
    expect(screen.getByText(/Đó là hồng cầu trưởng thành ở người/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Gợi ý/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kiểm tra" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục →" }));
    expect(screen.getByText(clues[1].q)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gợi ý/ })).toBeInTheDocument();
  });

  it("check with nothing selected asks to pick a sample", async () => {
    setup();
    await check();
    expect(screen.getByText("Chọn một mẫu trước khi kiểm tra.")).toBeInTheDocument();
  });

  it("wrong at 0 points costs nothing (floor 0 per level), then correct → 40, errors 1", async () => {
    const onComplete = setup();
    await pick(1);
    await check();
    expect(screen.getByText(/Hãy đọc lại chi tiết đặc điểm của mẫu máu/)).toBeInTheDocument();
    expect(screen.getByText(clues[0].q)).toBeInTheDocument();
    await answerFrom(0);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 40, max: 40, errors: 1, hints: 0 });
  });

  it("wrong after points costs 3", async () => {
    const onComplete = setup();
    await pick(clues[0].a);
    await check();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục →" }));
    await pick((clues[1].a + 1) % 4);
    await check();
    await answerFrom(1);
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 37, max: 40, errors: 1, hints: 0 });
  });

  it("hint costs 2 and counts hints", async () => {
    const onComplete = setup();
    await pick(clues[0].a);
    await check();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục →" }));
    await userEvent.click(screen.getByRole("button", { name: /Gợi ý/ }));
    expect(screen.getByText(/Dựa vào cấu tạo/)).toBeInTheDocument();
    await answerFrom(1);
    expect(screen.queryByRole("button", { name: /Gợi ý/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục ➜" }));
    expect(onComplete).toHaveBeenCalledWith({ raw: 38, max: 40, errors: 0, hints: 1 });
  });

  it("sample 2 (plasma) displays exact teacher copy upon correct selection", async () => {
    setup();
    // Advance past sample 1 (clues[0])
    await pick(clues[0].a);
    await check();
    await userEvent.click(screen.getByRole("button", { name: "Tiếp tục →" }));

    // Now on sample 2 (clues[1])
    await pick(clues[1].a);
    await check();
    expect(
      screen.getByText(
        `✅ Huyết tương là thành phần dịch lỏng màu vàng nhạt của máu, có chức năng vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.`,
      ),
    ).toBeInTheDocument();
  });
});
