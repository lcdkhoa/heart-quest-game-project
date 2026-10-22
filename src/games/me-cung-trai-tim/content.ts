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

// "Hành trình không lạc lối": the ten stations in the order blood visits them, starting and ending
// at the right atrium. `hint` explains the next step and is shown after a wrong tap while standing
// on that station; the hints for ĐM phổi, ĐM chủ and mao mạch cơ thể were written for the redesign
// and approved by Charlie on 2026-10-22, the rest come from the earlier ROUTE / FIXES copy.
export interface Station {
  name: string;
  sub: string;
  hint: string;
}

export const STATIONS: readonly Station[] = [
  {
    name: "Tâm nhĩ phải",
    sub: "Nhận máu TM chủ",
    hint: "Từ tâm nhĩ phải, máu qua van ba lá xuống tâm thất phải.",
  },
  {
    name: "Tâm thất phải",
    sub: "Bơm máu lên phổi",
    hint: "Động mạch phổi dẫn máu từ tâm thất phải đến phổi.",
  },
  {
    name: "Động mạch phổi",
    sub: "Máu đỏ thẫm (CO₂)",
    hint: "Động mạch phổi đưa máu tới mao mạch phổi để trao đổi khí.",
  },
  {
    name: "Mao mạch phổi",
    sub: "Nhận O₂, thải CO₂",
    hint: "Sau trao đổi khí, máu theo tĩnh mạch phổi về tim.",
  },
  {
    name: "Tĩnh mạch phổi",
    sub: "Máu đỏ tươi (O₂)",
    hint: "Tĩnh mạch phổi đưa máu giàu oxygen về tâm nhĩ trái.",
  },
  {
    name: "Tâm nhĩ trái",
    sub: "Nhận máu TM phổi",
    hint: "Từ tâm nhĩ trái, máu qua van hai lá xuống tâm thất trái.",
  },
  {
    name: "Tâm thất trái",
    sub: "Bơm ra ĐM chủ",
    hint: "Tâm thất trái đưa máu vào động mạch chủ, đến các cơ quan.",
  },
  {
    name: "Động mạch chủ",
    sub: "Máu giàu O₂",
    hint: "Động mạch chủ phân nhánh, đưa máu tới mao mạch ở các cơ quan.",
  },
  {
    name: "Mao mạch cơ thể",
    sub: "Nuôi tế bào & mô",
    hint: "Tại mao mạch cơ thể, máu nhường O₂, nhận CO₂ rồi theo tĩnh mạch về tim.",
  },
  {
    name: "Tĩnh mạch chủ",
    sub: "Máu nhiều CO₂",
    hint: "Tĩnh mạch chủ đưa máu từ các cơ quan trở về tâm nhĩ phải.",
  },
];

/** Segment j runs from STATIONS[j] to STATIONS[j + 1] (the last one back to the start). */
export const SEGMENTS = STATIONS.length;
/** Segments 3–7 (mao mạch phổi → … → mao mạch cơ thể) carry O₂-rich blood. */
export const segmentCarriesO2 = (j: number) => j >= 3 && j < 8;
/** Reaching Tâm nhĩ trái closes the pulmonary loop. */
export const PULMONARY_DONE = 5;
