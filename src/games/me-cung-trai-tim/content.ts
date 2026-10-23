// Data ported verbatim from _baseline/games/game3.html (g3:702-797, 941, 958, 1238); the rescue
// level (level 3) follows Charlie's Chương 3 HTML, redesigned with Charlie on 2026-10-22.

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

/** Shown for every wrong move in chapter 3 levels 2 and 3; per Charlie the game never spells out the answer. */
export const WRONG_TEXT = "Chưa đúng, xin chọn lại.";

export type Gas = "O₂" | "CO₂";

export interface RescueStage {
  /** Decorative art for the stage tab (public path). */
  image: string;
  tab: string;
  sub: string;
  title: string;
  intro: string;
  /** "Cách chơi": three steps, also ticked off live while playing. */
  steps: readonly [string, string, string];
  tip: string;
  done: string;
}

// "Đại giải cứu" redesign approved by Charlie on 2026-10-22 (prototype artifact WVtR5p723nfPiaJ7DpquPK).
export const RESCUE_STAGES: readonly RescueStage[] = [
  {
    image: "/images/rescue/phe-nang.webp",
    tab: "Trạm phế nang",
    sub: "Trao đổi khí ở phổi",
    title: "Chặng 1 · Trạm phế nang",
    intro:
      "Bấm Hít vào để đưa không khí vào phế nang. Máu tới phổi đang chở nhiều CO₂. Chạm vào những bóng khí sẽ khuếch tán qua thành mỏng, rồi Thở ra nhé!",
    steps: [
      "Bấm nút Hít vào để không khí tràn vào phế nang.",
      "Chạm vào bóng khí cần đi qua thành mỏng. Mỗi lần chạm, bóng bay sang phía bên kia.",
      "Khi hồng cầu đã đỏ tươi, bấm nút Thở ra. Làm như vậy với 2 hồng cầu.",
    ],
    tip: "Gợi nhớ: khí luôn khuếch tán từ nơi có nhiều sang nơi có ít.",
    done: "Tuyệt! Hai hồng cầu đã nạp đầy O₂ ở phổi và thải hết CO₂. +10 điểm",
  },
  {
    image: "/images/rescue/te-bao.webp",
    tab: "Giao O₂",
    sub: "Trao đổi khí ở tế bào",
    title: "Chặng 2 · Giao O₂ cho tế bào",
    intro:
      "Các tế bào đang thiếu O₂, thanh O₂ tụt dần! Kéo hoặc chạm O₂ từ hồng cầu vào tế bào, rồi đưa CO₂ mà tế bào thải ra vào máu.",
    steps: [
      "Chạm vào một bóng O₂ quanh hồng cầu. Bóng có viền vàng là đang được chọn.",
      "Chạm vào tế bào đang thiếu O₂ để giao (trên máy tính có thể kéo thả bóng vào tế bào).",
      "Tế bào nhận O₂ xong sẽ thải CO₂: chạm vào CO₂ rồi chạm vào mạch máu. Làm đủ 3 tế bào.",
    ],
    tip: "Thanh dưới mỗi tế bào là lượng O₂. Tế bào cơ đang vận động nên dùng O₂ nhanh nhất.",
    done: "Ba tế bào đã đủ O₂! Máu giờ đỏ thẫm, chở CO₂ theo tĩnh mạch về tim. +10 điểm",
  },
  {
    image: "/images/rescue/nhip-tim.webp",
    tab: "Nhịp tim",
    sub: "Chu kì co dãn của tim",
    title: "Chặng 3 · Nhịp tim chiến thắng",
    intro:
      "Tim co dãn theo chu kì. Bấm Nhĩ co hoặc Thất co đúng lúc đầu khối màu chạm vạch nhịp. Cần 3 chu kì trọn vẹn!",
    steps: [
      "Bấm nút Bắt đầu. Các khối màu sẽ trôi dần về vạch nhịp.",
      "Khối hồng (Nhĩ) chạm vạch thì bấm Nhĩ co (phím F).",
      "Khối đỏ (Thất co) chạm vạch thì bấm Thất co (phím J). Khối xám là lúc tim nghỉ, không bấm. Đủ 3 chu kì là thắng!",
    ],
    tip: "Chu kì đầu tiên, nút cần bấm sẽ sáng viền vàng để bạn làm quen nhịp.",
    done: "Tim đập khỏe, máu lại chảy khắp cơ thể! +10 điểm",
  },
];

/** Stage 1: two red cells pass the alveolus. */
export const ALVEOLUS_ROUNDS = 2;
// Blood reaching the lungs is rich in CO₂ but still carries some O₂, and alveolar air always keeps
// a little CO₂: those bubbles are the decoys (tapping them, or sending a bubble back, is wrong).
export const ARRIVING_CELL: readonly Gas[] = ["CO₂", "CO₂", "O₂"];
export const BREATH_IN: readonly Gas[] = ["O₂", "O₂"];
/** Left in the alveolus from the previous breath, from the second red cell on. */
export const ALVEOLAR_LEFTOVER: Gas = "CO₂";

export type TissueId = "muscle" | "brain" | "skin";

export interface Tissue {
  id: TissueId;
  name: string;
  sub?: string;
  /** O₂ level when the stage starts, 0–1. */
  start: number;
  /** O₂ used per second while waiting; the exercising muscle uses it fastest. */
  rate: number;
}

export const TISSUES: readonly Tissue[] = [
  { id: "muscle", name: "Tế bào cơ", sub: "đang vận động", start: 0.5, rate: 0.045 },
  { id: "brain", name: "Tế bào não", start: 0.68, rate: 0.026 },
  { id: "skin", name: "Tế bào da", start: 0.82, rate: 0.014 },
];
/** The bar never empties completely: the countdown only adds urgency, the stage cannot be lost. */
export const TISSUE_FLOOR = 0.06;

export type HeartPhaseId = "nhi" | "that" | "dan";

/** One cardiac cycle (SGK Sinh học 8): 0,8 giây = nhĩ co 0,1 + thất co 0,3 + dãn chung 0,4. */
export const HEART_PHASES: readonly { id: HeartPhaseId; name: string; sec: number }[] = [
  { id: "nhi", name: "Nhĩ co", sec: 0.1 },
  { id: "that", name: "Thất co", sec: 0.3 },
  { id: "dan", name: "Dãn chung", sec: 0.4 },
];
/** The rhythm track plays the cycle 4 times slower than real life. */
export const HEART_SLOWDOWN = 4;
export const BEATS_TO_WIN = 3;
/** Seconds of one slowed-down cycle on the track. */
export const HEART_CYCLE_S = HEART_PHASES.reduce((s, p) => s + p.sec, 0) * HEART_SLOWDOWN;
/** The first block reaches the line this long after pressing Bắt đầu. */
export const HEART_LEAD_S = 2.2;
/** A press counts when it is this close (seconds) to the start of the block. */
export const HEART_HIT_WINDOW_S = 0.3;
/** Where a phase starts within one slowed-down cycle (seconds). */
export function heartPhaseOffset(id: HeartPhaseId): number {
  let t = 0;
  for (const p of HEART_PHASES) {
    if (p.id === id) break;
    t += p.sec;
  }
  return t * HEART_SLOWDOWN;
}

export const RESCUE_WIN = {
  title: "GIẢI CỨU THÀNH CÔNG!",
  facts: [
    "Ở phổi, O₂ khuếch tán từ phế nang vào máu, CO₂ từ máu ra phế nang.",
    "Ở các cơ quan, O₂ từ máu vào tế bào, CO₂ từ tế bào vào máu. Máu đỏ tươi thành đỏ thẫm.",
    "Mỗi chu kì tim khoảng 0,8 giây: nhĩ co 0,1 giây, thất co 0,3 giây, dãn chung 0,4 giây.",
  ],
} as const;

// "Hành trình không lạc lối": the ten stations in the order blood visits them, starting and ending
// at the right atrium. A wrong tap only asks to choose again; per Charlie (2026-10-22) the game
// never spells out the next station.
export interface Station {
  name: string;
  sub: string;
}

export const STATIONS: readonly Station[] = [
  {
    name: "Tâm nhĩ phải",
    sub: "Nhận máu TM chủ",
  },
  {
    name: "Tâm thất phải",
    sub: "Bơm máu lên phổi",
  },
  {
    name: "Động mạch phổi",
    sub: "Máu đỏ thẫm (CO₂)",
  },
  {
    name: "Mao mạch phổi",
    sub: "Nhận O₂, thải CO₂",
  },
  {
    name: "Tĩnh mạch phổi",
    sub: "Máu đỏ tươi (O₂)",
  },
  {
    name: "Tâm nhĩ trái",
    sub: "Nhận máu TM phổi",
  },
  {
    name: "Tâm thất trái",
    sub: "Bơm ra ĐM chủ",
  },
  {
    name: "Động mạch chủ",
    sub: "Máu giàu O₂",
  },
  {
    name: "Mao mạch cơ thể",
    sub: "Nuôi tế bào & mô",
  },
  {
    name: "Tĩnh mạch chủ",
    sub: "Máu nhiều CO₂",
  },
];

/** Segment j runs from STATIONS[j] to STATIONS[j + 1] (the last one back to the start). */
export const SEGMENTS = STATIONS.length;
/** Segments 3–7 (mao mạch phổi → … → mao mạch cơ thể) carry O₂-rich blood. */
export const segmentCarriesO2 = (j: number) => j >= 3 && j < 8;
/** Reaching Tâm nhĩ trái closes the pulmonary loop. */
export const PULMONARY_DONE = 5;
