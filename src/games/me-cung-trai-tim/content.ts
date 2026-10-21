// Data ported verbatim from _baseline/games/game3.html (g3:702-797, 941, 958, 1238).

export type ChamberId = "ra" | "rv" | "la" | "lv";

export interface AnatomyItem {
  id: ChamberId;
  name: string;
  q: string;
}

export const LEVEL_NAMES = [
  "Mở khóa trái tim",
  "Hành trình không lạc lối",
  "Sửa bản đồ tuần hoàn",
] as const;

export const ANATOMY: readonly AnatomyItem[] = [
  { id: "ra", name: "Tâm nhĩ phải", q: "Tìm ngăn nhận máu từ tĩnh mạch chủ!" },
  { id: "rv", name: "Tâm thất phải", q: "Ngăn nào đẩy máu đến phổi?" },
  { id: "la", name: "Tâm nhĩ trái", q: "Tìm ngăn nhận máu từ tĩnh mạch phổi!" },
  { id: "lv", name: "Tâm thất trái", q: "Ngăn nào đẩy máu đi khắp cơ thể?" },
];

export const HEART_WRONG_HINT =
  "Chưa đúng rồi! Hãy nhìn lại vị trí nhĩ ở trên, thất ở dưới và nhớ bên phải tim nằm ở phía trái hình.";

export interface FixItem {
  label: string;
  wrong: string;
  right: string;
  options: readonly string[];
  reason: string;
}

export const FIXES: readonly FixItem[] = [
  {
    label: "Động mạch phổi xuất phát từ ngăn tim nào?",
    wrong: "Tâm thất trái",
    right: "Tâm thất phải",
    options: ["Tâm thất trái", "Tâm nhĩ phải", "Tâm thất phải"],
    reason:
      "Động mạch phổi nhận máu từ tâm thất phải và đưa máu đến phổi để thực hiện trao đổi khí.",
  },
  {
    label: "Tĩnh mạch phổi đưa máu về ngăn nào?",
    wrong: "Tâm nhĩ phải",
    right: "Tâm nhĩ trái",
    options: ["Tâm thất trái", "Tâm nhĩ phải", "Tâm nhĩ trái"],
    reason: "Tĩnh mạch phổi đưa máu giàu oxygen về tâm nhĩ trái.",
  },
  {
    label: "Chiều máu trong tĩnh mạch chủ?",
    wrong: "Từ tâm nhĩ phải ra cơ thể",
    right: "Từ cơ thể về tâm nhĩ phải",
    options: [
      "Từ tâm nhĩ phải ra cơ thể",
      "Từ cơ thể về tâm nhĩ phải",
      "Từ phổi đến tâm thất phải",
    ],
    reason: "Tĩnh mạch chủ đưa máu từ các cơ quan trở về tâm nhĩ phải.",
  },
];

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
