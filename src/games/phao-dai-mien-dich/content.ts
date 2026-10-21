// Data ported from _baseline/games/game2.html (g2:31-37, 70-71).
// Updated 2026-10-21 per teacher feedback: level 3 uses lock-and-key complementary shapes (triangle, circle, square distractor).

import { Shape } from "./bindingShapes";

export const LEVEL_NAMES = [
  "Báo động xâm nhập",
  "Điều động bạch cầu",
  "Giải mã kháng nguyên",
  "Trí nhớ miễn dịch",
  "Lá chắn vaccine",
] as const;

export interface LevelTexts {
  instruction: string;
  guide: string;
  hint: string;
}

/** (instruction, guide, hint) per level, g2:33-37 (instruction = the short line the baseline shows). */
export const TEXTS: readonly LevelTexts[] = [
  {
    instruction: "Tìm 3 vi khuẩn và giải thích đường xâm nhập.",
    guide: "Chạm vào vi khuẩn 🦠, tránh tế bào thường.",
    hint: "Hãy ưu tiên các mẫu nằm gần vết thương và có hình trực khuẩn, cầu khuẩn hoặc vi khuẩn xoắn.",
  },
  {
    instruction: "Điều khiển bạch cầu bắt 3 vi khuẩn.",
    guide: "Chạm ô cạnh nhau để di chuyển.",
    hint: "Chọn ô kề cạnh theo chiều ngang/dọc; khi bạch cầu đứng sát vi khuẩn, chạm trực tiếp lên vi khuẩn.",
  },
  {
    instruction: "Ghép kháng thể khớp với kháng nguyên. Vòng cuối có đồng hồ!",
    guide:
      "Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa.",
    hint: "Phần nhô của kháng nguyên phải lọt vừa vùng gắn lõm ở đầu kháng thể, giống chìa khóa vừa ổ khóa.",
  },
  {
    instruction: "Sắp xếp sự kiện và đọc đồ thị.",
    guide: "Chạm các thẻ theo trình tự.",
    hint: "Thứ tự logic: gặp kháng nguyên → hoạt hóa tế bào miễn dịch → tạo tế bào nhớ → gặp lại cùng kháng nguyên.",
  },
  {
    instruction: "Chọn mọi nhận định đúng về vaccine.",
    guide: "Có thể chọn nhiều đáp án, không đoán mò.",
    hint: "Vaccine giúp cơ thể chuẩn bị đáp ứng miễn dịch; không bảo đảm hiệu quả tuyệt đối và không phải là kháng sinh.",
  },
];

export const START_FEEDBACK = "⚡ Bắt đầu nào!";

export const LESSONS: readonly string[] = [
  "Da là hàng rào bảo vệ ban đầu.",
  "Một số bạch cầu có khả năng thực bào: bao lấy và tiêu hóa tác nhân gây bệnh.",
  "Kháng thể nhận diện kháng nguyên đặc hiệu.",
  "Tế bào nhớ hỗ trợ đáp ứng khi gặp lại kháng nguyên.",
  "Vaccine giúp tạo hoặc củng cố miễn dịch phòng bệnh.",
];

// ---- Level 1 (g2:35) ----

export type SampleKind =
  "bacteria-rod" | "bacteria-cocci" | "bacteria-spiral" | "rbc" | "body" | "platelet" | "debris";

export interface Sample {
  kind: SampleKind;
  bacterium: boolean;
}

/** Position of each of the 16 slots, in % of the field: [left, top]. */
export const SLOTS: readonly (readonly [number, number])[] = [
  [12, 22],
  [24, 18],
  [35, 27],
  [49, 21],
  [63, 24],
  [77, 19],
  [17, 50],
  [31, 46],
  [44, 53],
  [58, 48],
  [73, 52],
  [84, 44],
  [23, 71],
  [38, 74],
  [54, 70],
  [69, 73],
];

const s = (kind: SampleKind, bacterium = false): Sample => ({ kind, bacterium });

/** Unshuffled objects; the level shuffles them into SLOTS. */
export const SAMPLES: readonly Sample[] = [
  s("bacteria-rod", true),
  s("bacteria-cocci", true),
  s("bacteria-spiral", true),
  s("rbc"),
  s("rbc"),
  s("rbc"),
  s("body"),
  s("body"),
  s("body"),
  s("platelet"),
  s("platelet"),
  s("debris"),
  s("debris"),
  s("body"),
  s("rbc"),
  s("platelet"),
];

export const INTRUSION_SIDE = "Đừng chọn vội. Chọn sai sẽ bị trừ điểm thưởng.";
export const INTRUSION_LEGEND = "🔬 Có 16 mẫu quan sát • chỉ 3 mẫu là vi khuẩn xâm nhập thật sự";
export const INTRUSION_FOUND_SOME = "📡 Đúng một mẫu vi khuẩn! Hãy tiếp tục rà soát.";
export const INTRUSION_FOUND_ALL =
  "🧪 Đã xác định đủ 3 vị trí xâm nhập. Giờ hãy giải thích vì sao vi khuẩn có thể vào cơ thể.";
export const INTRUSION_WRONG_SAMPLE =
  "Mẫu này là thành phần của cơ thể hoặc mảnh vụn mô, chưa đủ dấu hiệu của vi khuẩn. Hãy quan sát lại hình dạng.";
export const INTRUSION_WHY_TITLE = "Vì sao vi khuẩn dễ xâm nhập ở vị trí này?";
export const INTRUSION_WHY: readonly string[] = [
  "Vết thương làm gián đoạn hàng rào da, tạo đường cho vi khuẩn đi vào mô.",
  "Hồng cầu thoát ra ngoài nên tự biến thành vi khuẩn gây bệnh.",
  "Mọi tế bào có nhân trong vùng mô đều là tác nhân lạ.",
];
export const INTRUSION_WHY_ANSWER = 0;
export const INTRUSION_WIN =
  "Chính xác! Da là hàng rào bảo vệ đầu tiên. Khi da bị tổn thương, vi khuẩn có thể xâm nhập vào mô qua vết thương.";
export const INTRUSION_WHY_WRONG =
  "Chưa đúng. Hồng cầu không biến thành vi khuẩn, và không phải mọi tế bào có nhân đều là tác nhân gây bệnh.";

// ---- Level 2 (g2:37) ----

export const GRID_SIZE = 5;
export const GRID_START = 22;
export const GRID_TARGETS: readonly number[] = [6, 13, 18];
export const DISPATCH_LEGEND =
  "🧬 Chạm ô cạnh bạch cầu (⬆ ⬇ ⬅ ➡). Vị trí tế bào được cập nhật chính xác trên lưới.";
export const DISPATCH_EAT = "🛡️ Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn!";
export const DISPATCH_JUMP =
  "Bạch cầu chỉ di chuyển tới ô liền kề. Hãy hoạch định lộ trình thay vì nhảy ô!";
export const DISPATCH_Q_TITLE = "🧠 Báo cáo chiến thuật";
export const DISPATCH_Q = "Phát biểu nào mô tả đúng hiện tượng thực bào?";
export const DISPATCH_OPTIONS: readonly string[] = [
  "Một số bạch cầu có khả năng nhận diện, dùng chân giả bao lấy và tiêu hóa tác nhân gây bệnh.",
  "Bạch cầu tiết huyết sắc tố làm vi khuẩn biến mất ngay.",
  "Bạch cầu biến vi khuẩn thành hồng cầu để tái sử dụng.",
];
export const DISPATCH_ANSWER = 0;
export const DISPATCH_WIN =
  "Thực bào là hiện tượng một số bạch cầu nhận diện, bao lấy và tiêu hóa tác nhân gây bệnh. Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào.";
export const DISPATCH_WRONG =
  "Chưa đúng. Huyết sắc tố thuộc hồng cầu, không phải phương tiện thực bào.";

// ---- Level 5, tình huống 1 only (g2:70) ----

export const VACCINE_CASE = {
  title: "Tình huống 1: Trước đợt tiêm chủng",
  context:
    "Lớp 8A chuẩn bị tham gia buổi truyền thông về vaccine. Hội đồng cần chọn tất cả nhận định khoa học phù hợp.",
  opts: [
    "Vaccine có thể kích thích cơ thể tạo đáp ứng miễn dịch đặc hiệu và trí nhớ miễn dịch.",
    "Tiêm vaccine đồng nghĩa chắc chắn không bao giờ mắc bệnh.",
    "Vaccine giúp giảm nguy cơ mắc một số bệnh và/hoặc giảm nguy cơ bệnh nặng, tùy loại vaccine.",
    "Vaccine có tác dụng điều trị tức thời mọi bệnh nhiễm khuẩn.",
    "Tiêm chủng theo hướng dẫn chuyên môn góp phần bảo vệ sức khỏe cộng đồng.",
  ],
  ans: [0, 2, 4],
  explain:
    "Vaccine chuẩn bị hệ miễn dịch nhận diện tác nhân gây bệnh; mức độ bảo vệ không tuyệt đối và phụ thuộc từng vaccine, bệnh và người được tiêm.",
} as const;

// ---- Level 3 (g2:39-66) ----

export interface AntigenRound {
  /** Shape of the antigen's protruding part (epitope). */
  epitope: Shape;
  /** Shape of the recessed binding site at the arm tips of each antibody. */
  paratopes: readonly Shape[];
}

export const ANTIGEN_ROUNDS: readonly AntigenRound[] = [
  { epitope: "triangle", paratopes: ["triangle", "circle", "square"] },
  { epitope: "circle", paratopes: ["square", "circle", "triangle"] },
];

export const SPEED_SECONDS = 15;
/** Pause between the end of round 1 and the speed round (g2:63). */
export const ROUND_PAUSE_MS = 650;
export const ANTIGEN_NOTE = "Quan sát kỹ vùng gắn ở đầu mỗi kháng thể.";
export const ANTIGEN_MATCHED =
  "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp.";
export const ANTIGEN_ROUND1_DONE =
  "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. Chuẩn bị vòng tốc độ!";
export const ANTIGEN_WRONG_PICK =
  "Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé!";
export const ANTIGEN_TIMEOUT = "Hết giờ! Bạn có thể làm lại vòng tốc độ.";
export const ANTIGEN_Q_TITLE = "🧠 Giải thích nhanh";
export const ANTIGEN_Q = "Vì sao kháng thể chỉ gắn đặc hiệu với những kháng nguyên phù hợp?";
export const ANTIGEN_OPTIONS: readonly string[] = [
  "Vì vùng gắn của kháng thể có cấu trúc phù hợp với những vị trí nhất định trên kháng nguyên.",
  "Vì kháng thể vận chuyển oxygen.",
  "Vì mọi kháng thể đều giống nhau.",
];
export const ANTIGEN_ANSWER = 0;
export const ANTIGEN_WIN = "Chính xác! Vùng gắn quyết định tính đặc hiệu của kháng thể.";
export const ANTIGEN_WRONG = "Chưa đúng. Hãy suy nghĩ về vùng gắn đặc hiệu của kháng thể.";

// ---- Level 4 (g2:68) ----

export interface MemoryEvent {
  id: number;
  text: string;
}

/** Display order is deliberately scrambled; the correct order is by `id` 0..3. */
export const MEMORY_EVENTS: readonly MemoryEvent[] = [
  { id: 2, text: "Hình thành quần thể tế bào nhớ" },
  { id: 0, text: "Kháng nguyên lần đầu xâm nhập" },
  { id: 3, text: "Cùng kháng nguyên xâm nhập lần hai" },
  { id: 1, text: "Tế bào miễn dịch đặc hiệu được hoạt hóa" },
];
export const MEMORY_ORDER = [0, 1, 2, 3] as const;
export const MEMORY_CHART_LABEL =
  "Biểu đồ mô phỏng đáp ứng miễn dịch lần đầu chậm và thấp, lần hai nhanh và mạnh";
export const MEMORY_CHART_NOTE = "Đây là đồ thị định tính, không thể hiện trị số đo thực tế.";
export const MEMORY_STEP_TITLE = "1. Sắp xếp chuỗi sự kiện";
export const MEMORY_EMPTY = "Chạm từng sự kiện theo thứ tự...";
export const MEMORY_UNDO = "↶ Bỏ bước cuối";
export const MEMORY_RESET = "↻ Làm lại";
export const MEMORY_WRONG_ORDER =
  "Thứ tự chưa hợp lý. Hãy bắt đầu từ lần đầu gặp kháng nguyên và chỉ sau đó mới có tế bào nhớ.";
export const MEMORY_Q_TITLE = "2. Giải thích đồ thị";
export const MEMORY_Q = "Yếu tố chính làm đáp ứng lần hai thường nhanh và mạnh hơn là gì?";
export const MEMORY_OPTIONS: readonly string[] = [
  "Cơ thể đã có tế bào nhớ đặc hiệu với kháng nguyên đó.",
  "Hồng cầu sản xuất kháng thể nhiều gấp đôi.",
  "Mọi vi khuẩn trong lần thứ hai đều yếu đi.",
];
export const MEMORY_ANSWER = 0;
export const MEMORY_WIN =
  "Tế bào nhớ đặc hiệu giúp đáp ứng miễn dịch thứ cấp thường nhanh và hiệu quả hơn.";
export const MEMORY_WRONG =
  "Hồng cầu không sản xuất kháng thể. Sự khác biệt gắn với trí nhớ miễn dịch đặc hiệu.";

// ---- Level 5 texts (g2:70) ----

export const VACCINE_KICKER = "HỘI ĐỒNG CHUYÊN GIA NHÍ • PHIÊN 1/1";
export const VACCINE_SIDE =
  "Hãy cân nhắc từng phương án. Chọn sai, Hồng Hồng sẽ giải thích để bạn sửa.";
export const VACCINE_VERIFY = "🔍 Trình bày kết luận hội đồng";
export const VACCINE_EMPTY = "Hội đồng cần lựa chọn các nhận định trước khi kết luận.";
export const VACCINE_REASON_TITLE = "🎤 Bảo vệ kết luận";
export const VACCINE_REASON_Q =
  "Một bạn hỏi: “Tiêm vaccine rồi có cần phòng bệnh nữa không?”. Đâu là cách lý giải thuyết phục?";
export const VACCINE_REASON_OPTIONS: readonly string[] = [
  "Vẫn cần, vì vaccine không bảo vệ tuyệt đối trong mọi trường hợp và cần kết hợp biện pháp phòng bệnh khác.",
  "Không cần, vaccine thay thế hoàn toàn hàng rào da và vệ sinh.",
  "Không cần, vì vaccine loại bỏ mọi tác nhân gây bệnh trong môi trường.",
];
export const VACCINE_REASON_ANSWER = 0;
export const VACCINE_REASON_WRONG =
  "Lý giải chưa chính xác. Hãy liên hệ đến mức bảo vệ và trí nhớ miễn dịch.";
export const VACCINE_WIN =
  "Vaccine kích thích miễn dịch nhưng không thay thế mọi biện pháp phòng bệnh.";
export const vaccineSelectionWrong = (missed: number, wrong: number) =>
  `Chưa chính xác: có ${missed} nhận định đúng chưa được chọn và ${wrong} nhận định chưa đúng đang được chọn. Hãy đọc lại, không chọn bằng cách đoán mò.`;

export const LESSONS_TITLE = "5 BÀI HỌC CỦA BIỆT ĐỘI MIỄN DỊCH";
