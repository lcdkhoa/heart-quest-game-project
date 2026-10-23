import type { ChapterDef } from "./types";

export const CHAPTERS: readonly ChapterDef[] = [
  {
    slug: "vuong-quoc-mau",
    order: 1,
    name: "VƯƠNG QUỐC MÁU",
    label: "AI LÀ AI TRONG DÒNG MÁU?",
    mapName: "Vương quốc Máu",
    mapLabel: "Ai là ai trong dòng máu?",
    theme: "CHƯƠNG 1 · KHÁM PHÁ DÒNG MÁU",
    intro:
      "Hồng Hồng đã khám phá những thành phần quan trọng của máu. Hãy giúp bạn ấy khôi phục Vương quốc Máu bằng cách giải mã tế bào, ghép đúng chức năng và vá thành mạch!",
    rewardText:
      "Tuyệt quá! Vương quốc Máu đã được khôi phục. Tinh thể Máu sẽ soi sáng con đường đến Pháo đài Miễn dịch!",
    image: "/images/chapter1.jpg",
    mp4: "/media/video1.mp4",
    youtubeId: "N1_WoP59m6Y",
    durationLabel: "01:37",
    relicKind: "drop",
    relicName: "TINH THỂ MÁU",
    mapRelicName: "Tinh thể Máu",
    relicRole: "Vận chuyển các chất trong cơ thể",
    levels: [
      { index: 1, title: "Giải mã tế bào", max: 40 },
      { index: 2, title: "Nối mạch kiến thức", max: 15 },
      { index: 3, title: "Vá thành mạch", max: 20 },
    ],
  },
  {
    slug: "phao-dai-mien-dich",
    order: 2,
    name: "PHÁO ĐÀI MIỄN DỊCH",
    label: "BIỆT ĐỘI MIỄN DỊCH",
    mapName: "Pháo đài Miễn dịch",
    mapLabel: "Biệt đội Miễn dịch",
    theme: "CHƯƠNG 2 · BẢO VỆ CƠ THỂ",
    intro:
      "Báo động! Vi khuẩn đã xâm nhập. Bạn là chỉ huy Biệt đội Miễn dịch. Hãy phát hiện tác nhân gây bệnh, điều động bạch cầu, giải mã kháng nguyên và xây dựng lá chắn bảo vệ!",
    rewardText:
      "Phi thường! Biệt đội Miễn dịch đã hoàn thành nhiệm vụ. Lá chắn Bảo vệ sẽ giúp chúng mình đến được Mê cung Trái tim!",
    image: "/images/chapter2.jpg",
    mp4: "/media/video2.mp4",
    youtubeId: "ITP2NbVkh68",
    durationLabel: "01:10",
    relicKind: "shield",
    relicName: "LÁ CHẮN BẢO VỆ",
    mapRelicName: "Lá chắn Bảo vệ",
    relicRole: "Bảo vệ cơ thể trước tác nhân gây bệnh",
    levels: [
      { index: 1, title: "Báo động xâm nhập", max: 100 },
      { index: 2, title: "Điều động bạch cầu", max: 100 },
      { index: 3, title: "Giải mã kháng nguyên", max: 100 },
      { index: 4, title: "Trí nhớ miễn dịch", max: 100 },
      { index: 5, title: "Lá chắn vaccine", max: 100 },
    ],
  },
  {
    slug: "me-cung-trai-tim",
    order: 3,
    name: "MÊ CUNG TRÁI TIM",
    label: "GIẢI MÃ MÊ CUNG TRÁI TIM",
    mapName: "Mê cung Trái tim",
    mapLabel: "Giải mã mê cung trái tim",
    theme: "CHƯƠNG 3 · HỆ TUẦN HOÀN",
    intro:
      "Bản đồ tuần hoàn bị đảo lộn! Cùng Hồng Hồng mở khóa bốn ngăn tim, tìm đúng đường đi của máu và sửa những đường mạch bị xáo trộn!",
    rewardText:
      "Xuất sắc! Mê cung Trái tim đã được giải mã. Ba bảo vật đã hội tụ, chiếc rương kho báu Sự sống đang chờ bạn!",
    image: "/images/chapter3.jpg",
    mp4: "/media/video3.mp4",
    youtubeId: "fD-8glZygJM",
    durationLabel: "01:40",
    relicKind: "heart",
    relicName: "TRÁI TIM NĂNG LƯỢNG",
    mapRelicName: "Trái tim Năng lượng",
    relicRole: "Tạo lực đẩy giúp máu lưu thông",
    levels: [
      { index: 1, title: "Mở khóa trái tim", max: 20 },
      { index: 2, title: "Hành trình không lạc lối", max: 50 },
      { index: 3, title: "Đại giải cứu – Tiếp sức sự sống", max: 30 },
    ],
  },
];

export function getChapter(slug: string): ChapterDef | undefined {
  return CHAPTERS.find((c) => c.slug === slug);
}

export function chapterMax(c: ChapterDef): number {
  return c.levels.reduce((sum, l) => sum + l.max, 0);
}

export function parseLevelSegment(seg: string, c: ChapterDef): number | null {
  const m = /^nhiem-vu-(\d+)$/.exec(seg);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= c.levels.length ? n : null;
}
