# Spec: Bản đồ đi cảnh `/ban-do` (giai đoạn 1.1)

- **Trạng thái:** ĐÃ DUYỆT (user, 2026-10-21)
- **Ngày:** 2026-10-21
- **Nguồn:** tổng hợp từ 4 vai SA / PM / BA / QA (Opus 5.5), bản xem thử Design canvas (artboard "Máy tính – bản đồ ngang" và "Điện thoại – bản đồ dọc") và các câu trả lời của user ngày 2026-10-21.
- **Phạm vi:** chỉ trang `/ban-do`. Bổ sung cho `docs/specs/2026-10-20-nextjs-migration-design.md`, không thay thế.
- **Quy ước:** "PT" = bản xem thử. Các toạ độ, màu và chữ dưới đây được chép từ PT vì thư mục tạm có thể mất.

---

## 1. Mục đích

Thay lưới 3 thẻ chương của `src/features/shell/MapBoard.tsx` bằng **bản đồ đi cảnh kiểu game**. Ba vùng đất là ba hòn đảo nằm giữa "Biển huyết tương". Đường đi là một mạch máu nối các điểm. Hồng Hồng (SVG) đứng ở chặng hiện tại và chạy tới điểm mới khi một chặng vừa mở khóa.

## 2. Goals / Non-goals / Anti-goals

**Goals**
1. Có 5 điểm: 3 chương, Cửa ải cuối, Kho báu. Trạng thái của mỗi điểm luôn khớp với `canAccess`.
2. Hai bố cục:
   - ngang (viewBox 1200×760) khi màn hình rộng từ `md` (900 px) trở lên;
   - dọc (viewBox 360×960) khi hẹp hơn, rộng tối đa 560 px, căn giữa.
3. Máy tính: hover hoặc focus vào điểm thì hiện thẻ xem trước, click thì vào. Cảm ứng: chạm lần 1 mở thẻ neo ở đáy màn hình, có nút để vào.
4. Hoạt ảnh mở khóa chạy đúng một lần cho mỗi mốc mới. Tôn trọng `prefers-reduced-motion`. Có âm thanh `success`/`error`.
5. Đạt chuẩn của repo: a11y, vùng chạm ≥ 44 px, không cuộn ngang ở 360 px, màu lấy từ token.

**Non-goals**
- Không đổi schema `Progress`, `ProgressRepository`, `canAccess` hay route guard.
- Không đổi HUD và các trang khác.
- Không thêm dependency, không làm pan/zoom, không dùng canvas.
- Không làm công tắc "tắt chuyển động" riêng: nút "Tắt hiệu ứng" hiện có chỉ tắt âm thanh.
- Không port bảng "Xem thử tiến độ" và hộp "Bản xem thử dừng ở đây" của PT.

**Anti-goals**
- Thêm field bắt buộc vào `Progress`. `parseProgress` sẽ trả `null` và người chơi mất toàn bộ tiến độ (`src/storage/progressSchema.ts:34-36`, `progressStore.ts:67`).
- Để hoạt ảnh nuốt thao tác người chơi.
- Deploy một bản đồ làm dở lên `main`.

## 3. Quyết định của user (2026-10-21)

| # | Chủ đề | Quyết định |
|---|---|---|
| U1 | Hồng Hồng | Vẽ lại bằng SVG, chân cử động khi chạy. `public/images/hong-hong.webp` là VP8 không có kênh alpha, nền xám. |
| U2 | Điện thoại | Bản đồ dọc riêng (đảo xếp từ dưới lên), không cuộn ngang. |
| U3 | Cảm ứng | Chạm lần 1 mở thẻ có nút vào. Chuột: hover để xem, click để vào. |
| U4 | Cửa ải & Kho báu | Thành 2 điểm cuối trên bản đồ, bỏ thẻ "Rương kho báu". Khi đã có giấy chứng nhận, Kho báu dẫn tới `/giay-chung-nhan`. |
| U5 | Chú thích cuối trang | Bỏ. Ý "chơi lại để cải thiện điểm" chuyển vào thẻ của chương đã xong. |
| U6 | Tên chương | Viết kiểu thường ("Vương quốc Máu"), chỉ dùng ở trang này. |
| U7 | Hạt level | Sáng theo nhiệm vụ đã qua thật (`levels[i]`). Chương 3 cũng có hạt. Thẻ hiện "Đã qua m / n nhiệm vụ". |
| U8 | Sinh học | Vẽ hồng cầu (cả Hồng Hồng) với **tâm nhạt hơn viền**, đúng hình đĩa lõm hai mặt và không có nhân. Bỏ các chấm vàng không chú thích. |
| U9 | Đầu trang | h1 "Bản đồ phiêu lưu" viết thường, bỏ overline "HỒNG HỒNG CHÀO ĐÓN BẠN". Dùng lời chào mới. Bỏ chip "Đã giải cứu N / 3" và chip tổng điểm. Bỏ dòng "🔒 Hoàn thành vùng đất trước…" và câu "Tiến độ của bạn được lưu tự động." |
| U10 | Biểu tượng bảo vật | Dùng SVG của giấy chứng nhận (`BADGE_PATHS` trong `src/features/certificate/badges.ts`): giọt máu, khiên, trái tim. |
| U11 | Sau khi giải Cửa ải | Hồng Hồng chạy tới Kho báu, mạch máu đầy hết. Cửa ải đã giải vẫn bấm vào được (`/cua-ai-cuoi`, chế độ `alreadySolved`). |
| U12 | Âm thanh | Phát `success` khi Hồng Hồng tới điểm mới, `error` khi bấm điểm khóa. Tuân theo công tắc "Tắt hiệu ứng". |
| U13 | Thẻ trên điện thoại | Neo ở đáy màn hình (bottom sheet). |
| U14 | Deploy | Commit từng task. Agent thực thi không push; Claude review toàn bộ rồi mới push lên `main` (D-12). Không tạo tag. |
| U15 | Thực thi | Giao Antigravity đóng vai senior-dev làm trọn T1–T6; Claude review sau. |

## 4. Quy tắc nghiệp vụ

### 4.1 Trạng thái và đích của từng điểm

**MAP-R0.** Một điểm chỉ "mở" khi route đích của nó qua được `canAccess(p, route).ok` (`src/domain/progression.ts:33-66`). Thứ tự xét: Khóa, rồi Đã xong, rồi Đang chơi.

| Điểm | Khóa | Đang chơi | Đã xong | Đích khi bấm |
|---|---|---|---|---|
| Chương k | `!isChapterUnlocked` | mở và `clearedAt === null` | `clearedAt !== null` | `/<slug>` (giữ như hiện tại, `MapBoard.tsx:91`) |
| Cửa ải cuối | chưa đủ 3 chương | đủ 3 chương, `gateSolvedAt === null` | `gateSolvedAt !== null` | `/cua-ai-cuoi` |
| Kho báu | `gateSolvedAt === null` | `gateSolvedAt`, chưa có `certificateIssuedAt` | `certificateIssuedAt !== null` | Đang chơi → `/kho-bau`; Đã xong → `/giay-chung-nhan` |

- Dữ liệu bị sửa tay không nhất quán (ví dụ chương 3 xong nhưng chương 2 chưa): mỗi điểm vẫn theo MAP-R0.
- **Mốc** (`milestone`) là **tiền tố dài nhất** của chuỗi chương 1 → chương 2 → chương 3 → gate → giấy chứng nhận, tính từ 0 đến 5. Không phải phép đếm.

### 4.2 Vị trí Hồng Hồng

Hồng Hồng đứng ở `restingWaypoint(milestone)`:

| Mốc | Vị trí |
|---|---|
| 0 | Chương 1 |
| 1 | Chương 2 |
| 2 | Chương 3 |
| 3 | Cửa ải cuối |
| 4, 5 | Kho báu |

- Khi đứng yên ở một điểm, Hồng Hồng đứng lệch sang trái điểm để không che điểm.
- Chương đang chơi dở: Hồng Hồng vẫn đứng ở điểm chương. Các hạt đã sáng thể hiện tiến độ.

### 4.3 Hạt, mạch máu, mây

- **Hạt:** đoạn sau mỗi chương có `levels.length` hạt (3, 5, 3), đặt tại `t = i/(n+1)` trên đường cong. Hạt thứ i của chương sáng khi `p.chapters[slug].levels[i] !== undefined`. Hạt chỉ để trang trí (`aria-hidden`).
- **Mạch đỏ:**
  - đoạn 1 đầy khi chương 1 xong;
  - đoạn 2 đầy khi chương 2 xong;
  - đoạn 3 (chương 3 → Kho báu, có Cửa ải ở giữa) đầy một nửa khi chương 3 xong, đầy hết khi có `gateSolvedAt`.
- **Mây che và đảo xám:**
  - đảo 2 mở khi chương 2 mở; đảo 3 mở khi chương 3 mở;
  - đảo Cửa ải và đảo Kho báu cùng tan mây khi đủ 3 chương.
- **Thứ tự lúc chạy:** mạch máu đầy dần trong lúc Hồng Hồng chạy. Mây tan và điểm mới bật lên khi Hồng Hồng tới nơi.

### 4.4 Hoạt ảnh mở khóa

- "Mốc đã thấy" lưu trong localStorage key riêng **`heart_quest_map_seen`** (số nguyên 0..5), theo pattern của `src/audio/settings.ts` (storage được inject). Giá trị hỏng hoặc storage ném lỗi thì coi như `null`.
- Quy tắc theo `seen` (mốc đã thấy) và `now` (mốc hiện tại):
  - `seen === null` (lần đầu, máy mới): không chạy hoạt ảnh, ghi `seen = now`.
  - `seen < now`: chạy liền một mạch từ `restingWaypoint(seen)` tới `restingWaypoint(now)`, tổng thời gian không quá 6 giây. Chỉ nói câu của mốc cuối.
  - `seen > now` (đổi người chơi hoặc reset): nhảy thẳng về, ghi `seen = now`.
  - `seen === now`: đứng yên.
- Ghi `seen` **ngay khi bắt đầu chạy**, để F5 không chạy lại. Phải an toàn với StrictMode: đọc `seen` một lần khi mount (lazy init), effect chỉ ghi idempotent.
- Chỉ lập kế hoạch khi store `ready`, có người chơi, và `document.visibilityState === "visible"`. Tiến độ đổi từ tab khác thì áp dụng cùng quy tắc.
- **Click hoặc phím bấm trong lúc chạy:** tua tới trạng thái cuối rồi xử lý hành động như bình thường. Không bao giờ nuốt thao tác.
- **Reduced-motion:** bỏ timeline, hiện ngay trạng thái cuối, vẫn đặt câu nói vào live region. Các vòng lặp (vòng sáng, nhún, bong bóng) chỉ chạy trong `@media (prefers-reduced-motion: no-preference)`.
- Chơi lại chương đã xong không chạy lại hoạt ảnh, vì `clearedAt` được giữ nguyên.

### 4.5 Tương tác

- **Phân biệt chạm và chuột:** ghi `pointerType` từ `pointerdown` vào ref.
  - `touch`/`pen`: chạm lần 1 mở thẻ đáy, chạm lại chính điểm đó thì vào.
  - Chuột hoặc bàn phím: vào ngay.
  - Style `:hover` chỉ áp dụng trong `@media (hover: hover) and (pointer: fine)`.
- **Thẻ xem trước trên máy tính:** chỉ có một thẻ, đặt **ngoài** `<button>`, hiện khi hover/focus. Escape ẩn thẻ mà không làm mất focus. Rê chuột từ điểm sang thẻ thì thẻ không biến mất.
- **Thẻ đáy trên cảm ứng:**
  - gồm ảnh, dòng đầu, tiêu đề, mô tả, trạng thái, gợi ý, nút hành động và nút "Đóng";
  - đóng bằng chạm ra ngoài, nút Đóng hoặc Escape, rồi trả focus về điểm;
  - điểm khóa: thẻ không có nút; điểm rung, Hồng Hồng nhắc và phát `error`.
- **Điểm khóa:** dùng `aria-disabled="true"`, không dùng `disabled`. Vẫn focus được. Enter/Space thì rung và nhắc, không điều hướng.
- **Bàn phím:** thứ tự Tab theo DOM: h1, Chương 1, 2, 3, Cửa ải, Kho báu. Mọi viewport chỉ có **đúng 5** nút điểm, bọc trong `<nav aria-label="Bản đồ phiêu lưu"><ol>`.
- **Cuộn:** trước khi chạy hoạt ảnh trên bản dọc, `scrollIntoView({ block: "center" })` tới điểm đích. Reduced-motion thì dùng `behavior: "auto"`.

## 5. Nội dung chữ (tiếng Việt)

**Đầu trang**
- h1 (`PageHeading`): "Bản đồ phiêu lưu".
- Lời chào: "Xin chào {tên}! Đưa Hồng Hồng đi qua ba vùng đất trong cơ thể và mang về đủ ba bảo vật."
- Túi: "Túi bảo vật" kèm "{n} / 3 bảo vật". aria-label từng ô: "{relic}: đã có" hoặc "{relic}: chưa có".
- Nhãn trên biển (`aria-hidden`): "Biển huyết tương".

**Field nội dung mới trong `ChapterDef`** (bất biến: `mapName.toLocaleUpperCase("vi") === name`)

| slug | `mapName` | `mapLabel` | `mapRelicName` |
|---|---|---|---|
| vuong-quoc-mau | Vương quốc Máu | Ai là ai trong dòng máu? | Tinh thể Máu |
| phao-dai-mien-dich | Pháo đài Miễn dịch | Biệt đội Miễn dịch | Lá chắn Bảo vệ |
| me-cung-trai-tim | Mê cung Trái tim | Giải mã mê cung trái tim | Trái tim Năng lượng |

**Biển tên dưới điểm:** "{mapName}" kèm "Chương {k}"; "Cửa ải cuối"; "Kho báu". Bong bóng trên điểm Đang chơi: "Vào chơi".

**Thẻ chương.** Dòng đầu: "Chương {k}, {n} nhiệm vụ". Tiêu đề: `mapName`. Mô tả: `mapLabel`.

| Trạng thái | Dòng trạng thái | Gợi ý | Nút (cảm ứng) |
|---|---|---|---|
| Đã xong | Đã giải cứu, {điểm} / 100 điểm | Bấm để chơi lại và cải thiện điểm | Chơi lại |
| Đang chơi, chưa xem video | Đang chờ bạn | Bấm để xem video mở đầu | Vào chương |
| Đang chơi, đã xem video, chưa qua level nào | Đang chờ bạn | Bấm để bước vào nhiệm vụ | Vào chương |
| Đang chơi, đã qua m level | Đã qua {m} / {n} nhiệm vụ | Bấm để chơi tiếp | Vào chương |
| Khóa | Chưa mở khóa | Hoàn thành {mapName chương trước} để mở khóa | (không có) |

`{điểm}` = `chapterScore(p, slug)` (`src/domain/scoring.ts:14-19`).

**Thẻ Cửa ải cuối.** Dòng đầu: "Chặng cuối". Tiêu đề: "Cửa ải cuối". Mô tả: "Ghép ba bảo vật với vai trò của chúng".

| Trạng thái | Dòng trạng thái | Gợi ý | Nút |
|---|---|---|---|
| Khóa | Cần đủ 3 bảo vật | Còn {3−n} bảo vật nữa | — |
| Đang chơi | Đã sẵn sàng | Bấm để vào Cửa ải cuối | Vào cửa ải |
| Đã xong | Đã giải mã | Bấm để xem lại cửa ải | Xem lại |

**Thẻ Kho báu.** Dòng đầu: "Đích đến". Tiêu đề: "Kho báu Sự sống". Mô tả: "Mở rương và nhận giấy chứng nhận".

| Trạng thái | Dòng trạng thái | Gợi ý | Nút |
|---|---|---|---|
| Khóa | Chưa mở khóa | Vượt Cửa ải cuối để mở rương | — |
| Đang chơi | Rương đang chờ bạn | Bấm để mở rương | Mở kho báu |
| Đã xong | Đã nhận giấy chứng nhận | Bấm để xem giấy chứng nhận | Xem giấy chứng nhận |

**Lời Hồng Hồng** (bong bóng, đồng thời đặt vào live region `aria-live="polite"` có sẵn trong DOM từ đầu; nói lại cùng một câu vẫn phải được đọc lại)

| Khi nào | Câu |
|---|---|
| Tới chương mới | Đã mở khóa {mapName}! |
| Mốc 3 | Đủ ba bảo vật rồi! Vào Cửa ải cuối thôi! |
| Mốc 4 | Rương kho báu đã mở! |
| Mốc 5 | Không chạy hoạt ảnh, không nói gì |
| Bấm chương khóa | Mình phải qua {mapName chương trước} trước đã! |
| Bấm Cửa ải khóa | Cần đủ ba bảo vật mới mở được cửa ải này. |
| Bấm Kho báu khóa | Rương kho báu nằm sau Cửa ải cuối đó! |

**aria-label của điểm:** "{Chương k: mapName | Cửa ải cuối | Kho báu Sự sống}. {trạng thái}. {gợi ý}." Thẻ trên máy tính để `aria-hidden`, nên mọi thông tin của thẻ cũng phải có trong aria-label.

## 6. Kiến trúc

**Thư mục `src/features/map/`.** Xóa `src/features/shell/MapBoard.tsx` và `MapBoard.test.tsx`.

| File | Loại | Vai trò |
|---|---|---|
| `layout.ts` | thuần | Toạ độ cho `landscape` (1200×760) và `portrait` (360×960); `qb()`, `segPath()`, `buildWaypoints(layout, CHAPTERS)`. Bezier tính bằng toán vì jsdom không có `getTotalLength`. |
| `mapModel.ts` | thuần | `buildMapModel(p)` trả `MapNode[]` (`id, kind, state, href, score, levelsPassed, ariaLabel, card…`); `milestone(p)`; `restingWaypoint(m)`. |
| `reveal.ts` | thuần | `planReveal(seen, now)` và `buildHopTimeline(from, to, waypoints)`. Hạt 330 ms, bước ẩn 240 ms, trễ đầu 450 ms, có trần tổng thời gian. |
| `mapSeen.ts` | thuần | `loadMapSeen(storage)` / `saveMapSeen(storage, n)`. |
| `AdventureMap.tsx` | client | Đầu trang, khung bản đồ, nav điểm, thẻ, live region, `useMusicScene()`. Chỉ mount khi store `ready`. |
| `WorldArt.tsx` | client | Hai SVG trang trí (`aria-hidden`), bật/tắt bằng `display` theo breakpoint. |
| `MapNodeButton.tsx` / `MapPreviewCard.tsx` / `MapBottomSheet.tsx` | client | Nút điểm (ButtonBase), thẻ máy tính, thẻ đáy cảm ứng. |
| `HongHongSprite.tsx` | client | SVG Hồng Hồng: tâm nhạt hơn viền (U8), chân và tay cử động. |
| `RelicBag.tsx` | client | 3 ô bảo vật dùng `BADGE_PATHS`. |
| `useRevealAnimation.ts` | hook | Timer `setTimeout`, cleanup khi unmount, reduced-motion (`useReducedMotion`), tua tới cuối, `data-reveal="running|idle"` trên gốc bản đồ. |

**Chọn bố cục bằng CSS, không dùng `useMediaQuery`.**
- Mỗi điểm, hạt và sprite mang biến CSS `--xl/--yl` (ngang) và `--xp/--yp` (dọc). `sx` chọn cặp biến theo breakpoint `md`.
- Hồng Hồng giữ vị trí theo **chỉ số waypoint**, không theo px. Đổi hướng màn hình giữa lúc chạy vẫn đúng đường.
- Lớp artwork có `overflow: hidden`; lớp điểm và thẻ nằm ngoài để không bị cắt.

**Màu và font.**
- Chỉ dùng token (`theme.palette.*`, `var(--lh-*)`, ramp ở `brand.config.ts`), không có hex trong component.
- Hex của PT đã khớp với ramp, ví dụ:
  - `#1F5C43` = primary 600;
  - `#B93E22` = accent 600;
  - `#E1B966` = premium 300;
  - `#C99339` = premium 500;
  - `#23814B` = success 500.
- Font dùng `fonts.display` / `fonts.body` của theme.
- Màu trang trí không có trong theme (bạch cầu nhân tím, mạch xanh, đất đảo) đặt trong một bảng `mapPalette` của `src/styles/`, có ghi chú.

**Trình duyệt, rủi ro Safari** (CHƯA XÁC MINH, có dự phòng sẵn)
- Đảo xám: dùng `<filter>` SVG `feColorMatrix saturate`, không dùng CSS `filter` trên `<g>`.
- Mạch đầy dần: dasharray tính theo độ dài đường đo bằng toán trong `layout.ts`, không dựa vào `pathLength`.
- Sprite di chuyển bằng `transform`, không bằng `left/top`.

## 7. Tiêu chí chấp nhận (rút gọn từ QA; mã AC-MAP-xx)

- **Trạng thái và route (01–08):**
  - 6 fixture (player, ch1, ch1+ch2, đủ 3 chương, gate, giấy) cho đúng trạng thái và đích như §4.1.
  - Bất biến "điểm mở ⇔ `canAccess().ok`" đúng trên cả 32 tổ hợp cờ.
  - Bấm điểm khóa không bao giờ gọi `router.push`.
- **Thẻ (10–16):**
  - Hover, focus, Escape hoạt động trên máy tính.
  - Chạm lần 1 mở thẻ đáy (`aria-expanded`); chạm lần 2 hoặc bấm nút thì vào.
  - Hành vi chỉ phụ thuộc `pointerType`, không phụ thuộc breakpoint.
  - DOM không có `button button`, `button a`, `a button`.
  - Thẻ ở mép màn vẫn hiện trọn và không gây cuộn ngang.
- **Hoạt ảnh (20–33):** đúng các quy tắc ở §4.4 (null, +1, nhiều bậc, F5, kéo về, chơi lại, tab khác, reduced-motion, unmount, store đang loading, StrictMode chạy đúng một hoạt ảnh và một âm thanh, click trong lúc chạy).
- **Bố cục (40–45):**
  - Đúng 5 nút ở mọi viewport.
  - `scrollWidth ≤ viewport` ở 360, 375, 390 px, với mốc 0/3/5, khi thẻ đang mở và khi bong bóng đang hiện.
  - Vùng chạm ≥ 44 px, các điểm không chồng nhau.
  - Tên 65 ký tự vẫn xuống dòng được.
  - Các lớp trang trí có `pointer-events: none`.
- **A11y (50–56):** h1 nhận focus, Tab order đúng, `aria-disabled`, aria-label đủ, live region có sẵn và đọc lại được câu trùng, focus-visible rõ, túi bảo vật dùng `role="img"`.
- **Âm thanh (60–63):** `success` đúng một lần khi tới nơi (không phát khi lần đầu vào, khi kéo về, khi mốc không đổi). `error` khi bấm điểm khóa. Tắt hiệu ứng thì im lặng. Nhạc nền vẫn theo `useMusicScene`.
- **Lưu trữ (70–71):** key riêng, không chạm `Progress`. Giá trị hỏng hoặc storage ném lỗi không làm vỡ trang.

## 8. Kế hoạch test

1. `npm run lint` → `npm run typecheck` → `npm run format:check`.
2. **Unit (node):** `mapModel` (bảng fixture + 32 tổ hợp + milestone tiền tố), `reveal`, `layout` (số hạt = số level, mọi điểm nằm trong viewBox, khoảng cách ≥ 44 px ở 360 px), `mapSeen`, `chapters.test.ts` (bất biến của `mapName`).
3. **Dom (jsdom):** viết lại thành `AdventureMap.test.tsx`.
   - Mock `@/audio/AudioProvider` (gồm cả `useAudio` và `useMusicScene`).
   - Chạm bằng `user.pointer({ keys: "[TouchA]" })`.
   - Fake timers; bọc `<StrictMode>`; stub reduced-motion; giả lập `StorageEvent` từ tab khác; repo load chậm.
   - Khẳng định khóa bằng `toHaveAttribute("aria-disabled", "true")`.
4. **E2e:**
   - Sửa `e2e/helpers/chapters.ts:23` thành regex neo `^Chương k: {mapName}`, và dòng 151 thành nút `^Cửa ải cuối`.
   - Sửa `e2e/golden-path.spec.ts:17,19,21` thành ô bảo vật "đã có" cộng câu trong live region.
   - Spec mới `e2e/map.spec.ts`: reload không chạy lại; reducedMotion; 360×640 `hasTouch` dùng `tap()`; tablet 1024×768 có chạm; không cuộn ngang khi thẻ đang mở.
   - Trước khi chạy e2e phải tắt dev server (do `reuseExistingServer`).
5. **Máy thật (user):** iPhone/iPad Safari, Android yếu, VoiceOver/TalkBack, âm thanh trên iOS, bật "Giảm chuyển động".

## 9. Thay đổi so với `/ban-do` giai đoạn 1 (cho Decision Log)

**Bỏ**
- Lưới 3 thẻ chương.
- Overline "HỒNG HỒNG CHÀO ĐÓN BẠN".
- h1 viết HOA có chữ đỏ.
- Chip "Đã giải cứu N / 3" và chip tổng điểm.
- Emoji bảo vật và tooltip.
- Dòng "🔒 Hoàn thành vùng đất trước…".
- Thẻ "Rương kho báu" cùng các nút của nó.
- Đoạn chú thích cuối trang.

**Đổi**
- Chương khóa: từ `disabled` thành `aria-disabled` (focus được, có lời nhắc).
- Kho báu khi đã giải gate mà chưa có giấy: đi `/kho-bau` (trước đây đi `/cua-ai-cuoi`).

**Thêm**
- Điểm số từng chương trên thẻ.
- Tiến độ level bằng hạt.
- Gate vẫn vào lại được sau khi đã có giấy.
- Key `heart_quest_map_seen`.
- Field `mapName`, `mapLabel`, `mapRelicName`.
- Âm thanh `success`/`error`.
