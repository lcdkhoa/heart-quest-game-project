// Data ported verbatim from _baseline/games/game1.html (g1:16, g1:20-25, g1:29, g1:34).
// `cases` (dead code in the baseline) is intentionally not ported.

export const LEVEL_NAMES = ["Giải mã tế bào", "Nối mạch kiến thức", "Vá thành mạch"] as const;

/** [name, emoji] */
export const parts: readonly (readonly [string, string])[] = [
  ["Hồng cầu", "🔴"],
  ["Bạch cầu", "⚪"],
  ["Tiểu cầu", "✨"],
  ["Huyết tương", "💧"],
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
    why: "Huyết tương là phần lỏng của máu.",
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
  "Vận chuyển nhiều chất hòa tan và nhiệt trong cơ thể",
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
export const MATCH_NEED_ALL = "Hãy ghép đủ 4 cặp.";
export const MATCH_RIGHT = "Ghép đúng cả 4 cặp, bao gồm huyết tương.";
export const MATCH_HINT = "Nối vai trò vận chuyển khí, vận chuyển chất hòa tan, bảo vệ và cầm máu.";
export const matchWrong = (failed: number[]) =>
  `Vị trí ${failed.join(", ")} chưa đúng. Ô màu đỏ cần chỉnh lại.`;
