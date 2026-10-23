// Data ported from _baseline/games/game1.html (g1:16, g1:20-25, g1:29, g1:34).
// Updated 2026-10-21 per teacher feedback: parts use vector icons, straw plasma copy & unified functions.
// `cases` (dead code in the baseline) is intentionally not ported.

export const LEVEL_NAMES = ["Giải mã tế bào", "Nối mạch kiến thức", "Vá thành mạch"] as const;

export interface BloodPartDef {
  name: string;
  icon: "rbc" | "wbc" | "platelet" | "plasma";
}

export const parts: readonly BloodPartDef[] = [
  { name: "Hồng cầu", icon: "rbc" },
  { name: "Bạch cầu", icon: "wbc" },
  { name: "Tiểu cầu", icon: "platelet" },
  { name: "Huyết tương", icon: "plasma" },
];

export interface Clue {
  q: string;
  /** index into `parts` */
  a: number;
  why: string;
}

export const clues: readonly Clue[] = [
  {
    q: "Quan sát thấy tế bào trưởng thành có dạng đĩa lõm hai mặt, không có nhân. Chọn mẫu phù hợp.",
    a: 0,
    why: "Đó là hồng cầu trưởng thành ở người.",
  },
  {
    q: "Một mẫu là phần chất lỏng màu vàng nhạt, chiếm hơn một nửa thể tích máu. Mẫu nào?",
    a: 3,
    why: "Huyết tương là thành phần dịch lỏng màu vàng nhạt của máu, có chức năng vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.",
  },
  {
    q: "Dưới kính hiển vi có một tế bào có nhân, có thể đổi hình dạng và tham gia bảo vệ cơ thể. Đó là gì?",
    a: 1,
    why: "Bạch cầu là tế bào có nhân, có vai trò bảo vệ cơ thể.",
  },
  {
    q: "Thành phần rất nhỏ, là mảnh tế bào, góp phần hình thành nút cầm máu?",
    a: 2,
    why: "Tiểu cầu là mảnh tế bào, tham gia cầm máu.",
  },
];

export const fns: readonly string[] = [
  "Vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng",
  "Tham gia tạo nút cầm máu tại vị trí tổn thương",
  "Vận chuyển oxygen nhờ hemoglobin",
  "Tham gia bảo vệ cơ thể trước tác nhân gây bệnh",
];

/** answers[functionIndex] = index into `parts` */
export const answers: readonly number[] = [3, 2, 0, 1];

export const clot: readonly string[] = [
  "Thành mạch bị tổn thương, máu có thể thoát ra",
  "Tiểu cầu bám dính và kết tập tại chỗ tổn thương",
  "Các yếu tố đông máu hoạt hóa, hình thành mạng fibrin",
  "Cục máu đông giúp hạn chế mất máu",
];

// Feedback / hint strings (g1:29, g1:34)
export const DECODE_GUIDE =
  "Đọc đặc điểm cấu tạo để nhận diện đúng mẫu. Đừng chỉ đoán theo màu sắc!";
export const DECODE_PICK_FIRST = "Chọn một mẫu trước khi kiểm tra.";
export const DECODE_WRONG = "Hãy đọc lại chi tiết đặc điểm của mẫu máu.";
export const DECODE_HINT = "Dựa vào cấu tạo: lõm hai mặt, có nhân, mảnh tế bào hay phần lỏng.";

export const MATCH_GUIDE =
  "Chọn một thành phần rồi chạm chức năng, hoặc kéo thả trực tiếp. Từng thẻ chỉ được ghép một chỗ.";
export const MATCH_INTRO =
  "Huyết tương cũng tham gia thử thách! Ghép 4 thành phần với chức năng tương ứng.";
export const MATCH_RIGHT = "Ghép đúng cả 4 cặp, bao gồm huyết tương.";
export const MATCH_HINT =
  "Nối vai trò vận chuyển khí, vận chuyển các chất và duy trì máu ở trạng thái lỏng, bảo vệ và cầm máu.";
export const matchWrong = (failed: number[]) =>
  `Vị trí ${failed.join(", ")} chưa đúng. Ô màu đỏ cần chỉnh lại.`;

// Level 3 — repair vessel (g1:23, g1:31-32, g1:34)
export const REPAIR_GUIDE =
  "Ba loại thành phần hữu hình đang trôi trong mạch máu. Hãy tự xác định thành phần tham gia cầm máu, kéo đúng loại vào vết thương và hoàn thiện quy trình đông máu.";
export const REPAIR_PROMPT =
  "Trong 3 loại dưới đây, em sẽ chọn loại nào để sửa chữa thành mạch? Kéo thả lên vết thương; trên điện thoại có thể chạm chọn loại rồi chạm vào vết thương.";
export const REPAIR_WOUND_HINT = "Chọn đúng loại tế bào/mảnh tế bào và đưa vào vết thương.";
export const REPAIR_ORDER_PROMPT = "Sau đó sắp xếp các giai đoạn cầm máu:";
export const REPAIR_PLUGS_GOAL = 4;
export const REPAIR_INITIAL_ORDER: readonly number[] = [2, 0, 3, 1];
export const REPAIR_WRONG_RED = "Hồng cầu có chức năng chủ yếu là vận chuyển khí.";
export const REPAIR_WRONG_WHITE = "Bạch cầu chủ yếu tham gia bảo vệ cơ thể.";
export const REPAIR_WRONG_SUFFIX = "Hãy tìm thành phần trực tiếp tạo nút cầm máu.";
export const REPAIR_PLUGGED =
  "Chính xác! Tiểu cầu tập trung tại vùng tổn thương, tạo nút cầm máu ban đầu. Tiếp tục sắp xếp trình tự đông máu.";
export const REPAIR_NEED_PLUGS =
  "Em hãy lựa chọn đúng thành phần máu và đưa đến vết thương đủ 4 lượt.";
export const REPAIR_RIGHT =
  "Đúng! Tiểu cầu tạo nút ban đầu và fibrin tạo mạng giúp cục máu đông bền hơn.";
export const REPAIR_WRONG_ORDER =
  "Trình tự đúng bắt đầu từ tổn thương, rồi đến nút tiểu cầu, sau đó là mạng fibrin và cuối cùng là cục máu đông.";
export const REPAIR_HINT = "Đặt tiểu cầu trước, sau đó tìm tiến trình từ tổn thương đến fibrin.";
export const REPAIR_PICK_FIRST = "Hãy chọn một trong ba loại trước khi đưa tới vết thương.";
