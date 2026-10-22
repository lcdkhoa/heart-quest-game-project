// Data ported verbatim from _baseline/games/game3.html (g3:702-797, 941, 958, 1238); the rescue
// level (level 3) comes from Charlie's Chương 3 HTML (`gasTasks`, `renderCells`, `renderPulse`).

export type ChamberId = "ra" | "rv" | "la" | "lv";

export interface AnatomyItem {
  id: ChamberId;
  name: string;
  q: string;
}

export const LEVEL_NAMES = [
  "Mở khóa trái tim",
  "Hành trình không lạc lối",
  "Đại giải cứu – Tiếp sức sự sống",
] as const;

export const ANATOMY: readonly AnatomyItem[] = [
  { id: "ra", name: "Tâm nhĩ phải", q: "Tìm ngăn nhận máu từ tĩnh mạch chủ!" },
  { id: "rv", name: "Tâm thất phải", q: "Ngăn nào đẩy máu đến phổi?" },
  { id: "la", name: "Tâm nhĩ trái", q: "Tìm ngăn nhận máu từ tĩnh mạch phổi!" },
  { id: "lv", name: "Tâm thất trái", q: "Ngăn nào đẩy máu đi khắp cơ thể?" },
];

export const HEART_WRONG_HINT =
  "Chưa đúng rồi! Hãy nhìn lại vị trí nhĩ ở trên, thất ở dưới và nhớ bên phải tim nằm ở phía trái hình.";

export type GasPlace = "lung" | "blood";

export interface GasToken {
  id: string;
  gas: "O₂" | "CO₂";
  /** Where the bubble starts. */
  place: GasPlace;
  /** Where it has to go. */
  target: GasPlace;
}

export const GAS_TOKENS: readonly GasToken[] = [
  { id: "o2-a", gas: "O₂", place: "lung", target: "blood" },
  { id: "co2-a", gas: "CO₂", place: "blood", target: "lung" },
  { id: "o2-b", gas: "O₂", place: "lung", target: "blood" },
  { id: "co2-b", gas: "CO₂", place: "blood", target: "lung" },
];

export const GAS_PLACE_LABEL: Record<GasPlace, string> = {
  lung: "trong phế nang",
  blood: "trong mao mạch máu",
};

export const GAS_TARGET_LABEL: Record<GasPlace, string> = {
  blood: "Đưa vào máu",
  lung: "Đưa ra phế nang",
};

export const BODY_CELLS = [
  { id: "muscle", icon: "💪", name: "Tế bào cơ" },
  { id: "brain", icon: "🧠", name: "Tế bào não" },
  { id: "skin", icon: "🔬", name: "Tế bào da" },
] as const;

export const RESCUE_STAGES = [
  {
    icon: "🫁",
    tab: "Trao đổi khí",
    title: "Nạp năng lượng tại phổi",
    sub: "Chạm vào bóng khí rồi chọn nơi khí cần đến. Có thể kéo thả trên máy tính.",
    done: "✅ Hoàn thành! O₂ đi từ phế nang vào máu, CO₂ đi từ máu ra phế nang. +10 điểm",
  },
  {
    icon: "✨",
    tab: "Tiếp sức tế bào",
    title: "Tiếp sức tế bào",
    sub: "Chọn hoặc kéo O₂ từ Hồng Hồng đến từng tế bào đang thiếu khí.",
    done: "✅ Ba tế bào đã được cung cấp O₂ để duy trì hoạt động sống! +10 điểm",
  },
  {
    icon: "💗",
    tab: "Nhịp tim chiến thắng",
    title: "Kích hoạt nhịp tim chiến thắng",
    sub: "Canh lúc vòng nhịp sáng xanh, bấm CO TIM đủ 3 lần.",
    done: "Cơ thể đã được tiếp sức! Bạn hoàn thành cả ba chặng giải cứu!",
  },
] as const;

export const GAS_WRONG = "Chưa đúng. Hãy nghĩ xem mỗi khí khuếch tán theo hướng nào ở phổi.";
export const PULSE_WRONG = "Chưa đúng nhịp! Hãy bấm khi vòng nhịp chuyển sang màu xanh.";

/** One heartbeat cycle; CO TIM counts only while the ring is green (38%–88% of the cycle). */
export const PULSE_CYCLE_MS = 2600;
export const PULSE_WINDOW = [0.38, 0.88] as const;
export const PULSE_TARGET = 3;

export const RESCUE_WIN = {
  title: "GIẢI CỨU THÀNH CÔNG!",
  text: "Bạn đã giúp Hồng Hồng trao đổi khí, tiếp sức cho 3 tế bào và kích hoạt 3 nhịp tim.",
  fact: "🫁 O₂ đi từ phổi vào máu rồi đến tế bào. 💗 Hai tâm thất co để đẩy máu vào động mạch phổi và động mạch chủ.",
};

// Route data for the "Hành trình không lạc lối" level (Task 11).
export interface RouteStep {
  node: string;
  loc: readonly [number, number];
  to: string;
  opts: readonly string[];
  hint: string;
}

export const ROUTE: readonly RouteStep[] = [
  {
    node: "Tâm nhĩ phải",
    loc: [102, 120],
    to: "Tâm thất phải",
    opts: ["Tâm thất phải", "Động mạch chủ", "Tâm nhĩ trái"],
    hint: "Từ tâm nhĩ phải, máu qua van ba lá xuống tâm thất phải.",
  },
  {
    node: "Tâm thất phải",
    loc: [102, 295],
    to: "Động mạch phổi",
    opts: ["Tĩnh mạch phổi", "Động mạch phổi", "Tĩnh mạch chủ"],
    hint: "Động mạch phổi dẫn máu từ tâm thất phải đến phổi.",
  },
  {
    node: "Mao mạch phổi",
    loc: [340, 120],
    to: "Tĩnh mạch phổi",
    opts: ["Động mạch chủ", "Tĩnh mạch chủ", "Tĩnh mạch phổi"],
    hint: "Sau trao đổi khí, máu theo tĩnh mạch phổi về tim.",
  },
  {
    node: "Tâm nhĩ trái",
    loc: [580, 120],
    to: "Tâm thất trái",
    opts: ["Tâm thất trái", "Tâm thất phải", "Tĩnh mạch chủ"],
    hint: "Từ tâm nhĩ trái, máu qua van hai lá xuống tâm thất trái.",
  },
  {
    node: "Tâm thất trái",
    loc: [580, 295],
    to: "Động mạch chủ",
    opts: ["Động mạch phổi", "Động mạch chủ", "Tĩnh mạch phổi"],
    hint: "Tâm thất trái đưa máu vào động mạch chủ, đến các cơ quan.",
  },
];

export interface PathNode {
  name: string;
  x: number;
  y: number;
  short: string;
  sub: string;
  side: "top" | "bottom";
}

export const PATH: readonly PathNode[] = [
  {
    name: "Tâm nhĩ phải",
    x: 102,
    y: 120,
    short: "Tâm nhĩ phải",
    sub: "Nhận máu TM chủ",
    side: "top",
  },
  {
    name: "Tâm thất phải",
    x: 102,
    y: 295,
    short: "Tâm thất phải",
    sub: "Bơm máu lên phổi",
    side: "bottom",
  },
  {
    name: "Động mạch phổi",
    x: 230,
    y: 235,
    short: "ĐM phổi",
    sub: "Máu đỏ thẫm (CO₂)",
    side: "bottom",
  },
  {
    name: "Mao mạch phổi",
    x: 340,
    y: 120,
    short: "Mao mạch phổi",
    sub: "Nhận O₂, thải CO₂",
    side: "top",
  },
  {
    name: "Tĩnh mạch phổi",
    x: 468,
    y: 235,
    short: "TM phổi",
    sub: "Máu đỏ tươi (O₂)",
    side: "bottom",
  },
  {
    name: "Tâm nhĩ trái",
    x: 580,
    y: 120,
    short: "Tâm nhĩ trái",
    sub: "Nhận máu TM phổi",
    side: "top",
  },
  {
    name: "Tâm thất trái",
    x: 580,
    y: 295,
    short: "Tâm thất trái",
    sub: "Bơm ra ĐM chủ",
    side: "bottom",
  },
  { name: "Động mạch chủ", x: 465, y: 375, short: "ĐM chủ", sub: "Máu giàu O₂", side: "top" },
  {
    name: "Mao mạch cơ thể",
    x: 338,
    y: 375,
    short: "Mao mạch cơ thể",
    sub: "Nuôi tế bào & mô",
    side: "top",
  },
  { name: "Tĩnh mạch chủ", x: 210, y: 375, short: "TM chủ", sub: "Máu nhiều CO₂", side: "top" },
  {
    name: "Tâm nhĩ phải",
    x: 102,
    y: 120,
    short: "Tâm nhĩ phải",
    sub: "Nhận máu TM chủ",
    side: "top",
  },
];

// Route level progress (g3:1010, 1197-1203): PATH index each fork leads to, and how many
// PATH segments a correct answer at each fork completes.
export const ROUTE_TARGETS = [1, 3, 5, 6, 10] as const;
export const ROUTE_ADVANCE = [1, 2, 2, 1, 1] as const;
