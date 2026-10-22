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
    instruction: "Tìm 3 vi khuẩn xâm nhập qua vết thương.",
    guide: "Chạm vào vi khuẩn 🦠, tránh các thành phần của máu.",
    hint: "Hãy ưu tiên các mẫu nằm gần vết thương và có hình trực khuẩn, cầu khuẩn hoặc vi khuẩn xoắn.",
  },
  {
    instruction: "Điều khiển bạch cầu bắt 3 vi khuẩn.",
    guide: "Chạm ô cạnh nhau để di chuyển.",
    hint: "Chọn ô kề cạnh theo chiều ngang/dọc; khi bạch cầu đứng sát vi khuẩn, chạm trực tiếp lên vi khuẩn.",
  },
  {
    instruction: "Ghép kháng thể khớp với kháng nguyên. Mỗi mẫu có đồng hồ 15 giây!",
    guide:
      "Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa.",
    hint: "Phần nhô của kháng nguyên phải lọt vừa vùng gắn lõm ở đầu kháng thể, giống chìa khóa vừa ổ khóa.",
  },
  {
    instruction: "Đọc đồ thị và trả lời 2 câu hỏi.",
    guide: "Quan sát hai đường cong rồi chọn đáp án phù hợp.",
    hint: "So sánh độ dốc và độ cao của hai đường cong. Lần gặp lại, cơ thể đã có sẵn tế bào nhớ đặc hiệu.",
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
// Updated 2026-10-22: non-bacteria use the chapter-1 blood-part icons; the follow-up MCQ was removed.

export type SampleKind =
  "bacteria-rod" | "bacteria-cocci" | "bacteria-spiral" | "rbc" | "wbc" | "platelet" | "plasma";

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
  s("wbc"),
  s("wbc"),
  s("wbc"),
  s("platelet"),
  s("platelet"),
  s("plasma"),
  s("plasma"),
  s("wbc"),
  s("rbc"),
  s("platelet"),
];

export const INTRUSION_SIDE = "Đừng chọn vội. Chọn sai sẽ bị trừ điểm thưởng.";
export const INTRUSION_LEGEND = "🔬 Có 16 mẫu quan sát • chỉ 3 mẫu là vi khuẩn xâm nhập thật sự";
export const INTRUSION_FOUND_SOME = "📡 Đúng một mẫu vi khuẩn! Hãy tiếp tục rà soát.";
export const INTRUSION_WRONG_SAMPLE =
  "Mẫu này là thành phần của máu (hồng cầu, bạch cầu, tiểu cầu hoặc huyết tương), không phải vi khuẩn. Hãy quan sát lại hình dạng.";
export const INTRUSION_WIN =
  "Đã tìm đủ 3 vi khuẩn! Da là hàng rào bảo vệ đầu tiên. Khi da bị tổn thương, vi khuẩn có thể xâm nhập vào mô qua vết thương.";

// ---- Level 2 (g2:37) ----
// Updated 2026-10-22: white-cell icon with a phagocytosis animation; the follow-up MCQ was removed.

export const GRID_SIZE = 5;
export const GRID_START = 22;
export const GRID_TARGETS: readonly number[] = [6, 13, 18];
export const DISPATCH_LEGEND =
  "🧬 Chạm ô cạnh bạch cầu (⬆ ⬇ ⬅ ➡). Vị trí tế bào được cập nhật chính xác trên lưới.";
export const DISPATCH_EAT = "✨ Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn!";
export const DISPATCH_JUMP =
  "Bạch cầu chỉ di chuyển tới ô liền kề. Hãy hoạch định lộ trình thay vì nhảy ô!";
export const DISPATCH_WIN =
  "Thực bào là hiện tượng một số bạch cầu nhận diện, bao lấy và tiêu hóa tác nhân gây bệnh. Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào.";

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

/** Seconds allowed per round; every round is timed since 2026-10-22. */
export const SPEED_SECONDS = 15;
/** Pause between the end of round 1 and round 2 (g2:63). */
export const ROUND_PAUSE_MS = 650;
export const ANTIGEN_NOTE = "Quan sát kỹ vùng gắn ở đầu mỗi kháng thể.";
export const ANTIGEN_MATCHED =
  "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp.";
export const ANTIGEN_ROUND1_DONE =
  "✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. Chuẩn bị mẫu tiếp theo!";
export const ANTIGEN_WRONG_PICK =
  "Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé!";
export const ANTIGEN_TIMEOUT = "Hết giờ! Bạn có thể làm lại mẫu này.";
export const ANTIGEN_WIN = "Chính xác! Vùng gắn quyết định tính đặc hiệu của kháng thể.";

// ---- Level 4 (g2:68) ----
// Updated 2026-10-22: the event-ordering step and its MCQ became 2 A/B/C questions on the chart.

export const MEMORY_CHART_LABEL =
  "Biểu đồ mô phỏng đáp ứng miễn dịch lần đầu chậm và thấp, lần hai nhanh và mạnh";
export const MEMORY_CHART_NOTE = "Đây là đồ thị định tính, không thể hiện trị số đo thực tế.";
export const MEMORY_TITLE = "🔎 Thử thách: Giải mã đồ thị";

export interface MemoryQuestion {
  question: string;
  options: readonly string[];
  answer: number;
  /** Shown after a wrong pick (without the leading ❌). */
  wrong: string;
}

export const MEMORY_QUESTIONS: readonly MemoryQuestion[] = [
  {
    question:
      "So với lần đầu, khi gặp lại cùng kháng nguyên, đáp ứng miễn dịch thường như thế nào?",
    options: ["Nhanh hơn và mạnh hơn.", "Chậm hơn và yếu hơn.", "Hoàn toàn không có đáp ứng."],
    answer: 0,
    wrong:
      'Chưa đúng. Hãy so sánh hai đường cong: đường "Gặp lại" đi lên sớm hơn và lên cao hơn đường "Lần đầu".',
  },
  {
    question: "Vì sao cơ thể có thể phản ứng như vậy?",
    options: [
      "Vì có tế bào nhớ đặc hiệu đã được hình thành.",
      "Vì hồng cầu có thể tự tạo kháng thể.",
      "Vì lần gặp lại, kháng nguyên chắc chắn yếu hơn.",
    ],
    answer: 0,
    wrong:
      "Chưa đúng. Hồng cầu không tạo kháng thể, và kháng nguyên lần sau không chắc yếu hơn. Hãy nghĩ tới trí nhớ miễn dịch.",
  },
];
export const MEMORY_Q1_RIGHT = '✅ Chính xác! Đường "Gặp lại" đi lên sớm hơn và cao hơn hẳn.';
export const MEMORY_WIN =
  "Tế bào nhớ đặc hiệu giúp đáp ứng miễn dịch thứ cấp thường nhanh và hiệu quả hơn.";

// ---- Level 5 texts (g2:70) ----
// Updated 2026-10-22: the follow-up "Bảo vệ kết luận" MCQ was removed; its lesson moved into VACCINE_WIN.

export const VACCINE_KICKER = "HỘI ĐỒNG CHUYÊN GIA NHÍ • PHIÊN 1/1";
export const VACCINE_SIDE =
  "Hãy cân nhắc từng phương án. Chọn sai, Hồng Hồng sẽ giải thích để bạn sửa.";
export const VACCINE_VERIFY = "🔍 Trình bày kết luận hội đồng";
export const VACCINE_EMPTY = "Hội đồng cần lựa chọn các nhận định trước khi kết luận.";
export const VACCINE_RIGHT = "Các nhận định hội đồng chọn đều phù hợp.";
export const VACCINE_WIN =
  "Vì vậy, đã tiêm vaccine vẫn cần kết hợp các biện pháp phòng bệnh khác như giữ vệ sinh và bảo vệ da.";
export const vaccineSelectionWrong = (missed: number, wrong: number) =>
  `Chưa chính xác: có ${missed} nhận định đúng chưa được chọn và ${wrong} nhận định chưa đúng đang được chọn. Hãy đọc lại, không chọn bằng cách đoán mò.`;

export const LESSONS_TITLE = "5 BÀI HỌC CỦA BIỆT ĐỘI MIỄN DỊCH";
