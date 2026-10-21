# Heart Quest: sửa nội dung theo góp ý giáo viên (đợt 2026-10-21)

**Trạng thái:** đã duyệt 2026-10-21.
**Nguồn:**
- góp ý của giáo viên và team (4 mục, lưu nguyên văn ở Phụ lục A);
- phân tích 4 vai BA, SA, PM, QA;
- user chốt 4 quyết định (mục 2).

**Plan thực thi:** `docs/plans/2026-10-21-teacher-content-fixes.md`.

## 1. Mục tiêu và phạm vi

Sửa 4 chỗ theo góp ý giáo viên:

- **A. Chương 1, huyết tương.** Màu vàng rơm thay cho giọt 💧 xanh; chức năng diễn đạt thống nhất.
- **B. Chương 2, nhiệm vụ 2 (Điều động bạch cầu).** Thể hiện rõ chỉ **một số** bạch cầu thực bào.
- **C. Chương 2, nhiệm vụ 3 (Giải mã kháng nguyên).** Đổi cơ chế từ "ký hiệu giống hệt" sang "khớp bổ sung" (chìa khóa – ổ khóa), có hình minh họa thật.
- **D. Chương 3, nhiệm vụ 3 (Sửa bản đồ tuần hoàn).** Đổi câu hỏi động mạch phổi.

Đợt này xử lý luôn ghi chú S1, S2, S3 của spec gốc `docs/specs/2026-10-20-nextjs-migration-design.md`.

**Không làm (non-goal):**

- Không đổi điểm (`raw`/`max` từng level), cách quy đổi, danh hiệu, điều kiện mở khóa, route, schema lưu trữ.
- Không sửa video (`public/media/video1.mp4`, YouTube) và ảnh chương. User tự xem video 1 có cảnh huyết tương màu xanh không.
- Không đổi bản đồ `/ban-do`. Biển đã dùng tông rơm.
- Không đổi hình mẫu ở chương 2, nhiệm vụ 1 (`SampleGlyph`).
- Không thêm hoạt ảnh bắt vi khuẩn mới ở chương 2, nhiệm vụ 2.
- Không thêm vòng hay level. Không đổi phương án nhiễu của các câu hỏi trắc nghiệm.

## 2. Quyết định của user (2026-10-21)

| # | Quyết định |
|---|---|
| U1 | **Phát hành gộp một đợt.** Làm đủ A–D, Claude review rồi push một lần. Làm sau khi xong plan G1–G5 của bản đồ. |
| U2 | **Vẽ SVG cả 4 thành phần máu** (hồng cầu, bạch cầu, tiểu cầu, huyết tương). Áp dụng ở mọi chỗ chương 1 đang dùng emoji thành phần máu: Giải mã tế bào, Nối mạch kiến thức, Vá thành mạch. |
| U3 | **Nhiệm vụ 3 chương 2 làm luôn** theo thiết kế ở mục 6. Không qua bước mock cho giáo viên duyệt. Giáo viên nghiệm thu bản hoàn chỉnh. |
| U4 | **Duyệt bản nháp câu chữ** cho những chỗ giáo viên chưa đưa câu (bảng ở mục 4, 5, 6). Giáo viên nghiệm thu lại sau khi lên Vercel. |

Mặc định đã trình bày, user không phản đối:

- token màu mới đặt trong `semantic.ts`;
- `TapOrDrag` chỉ thêm prop tùy chọn;
- nhiệm vụ 3 chỉ dùng chạm/nhấp, không kéo thả;
- mỗi vòng có 3 kháng thể;
- kháng thể có 2 vùng gắn giống nhau;
- hiệu ứng khớp nằm trong khoảng nghỉ 650 ms;
- mỗi lần chọn sai tính 1 lỗi;
- sửa `LevelShell` để phản hồi giống hệt nhau vẫn được đọc lại;
- chương 3 không thêm nhãn A/B/C.

## 3. Nguyên tắc chung

- **Câu chữ.** Câu do giáo viên đưa phải chép **từng ký tự**: dấu câu, emoji, chữ hoa. Mỗi câu phải có test so khớp chính xác.
- **Màu.** Component đọc màu qua `var(--lh-*)`. Không viết hex hay `rgba()` thẳng trong component.
- **A11y.**
  - Hình minh họa để `aria-hidden`; tên truy cập nằm trên nút.
  - Vùng chạm tối thiểu 44 px.
  - Giữ `focus-visible`.
  - Phần đồ họa có ý nghĩa phải đạt tương phản ≥ 3:1.
  - Đúng/sai không được phân biệt chỉ bằng màu.
- **Chuyển động.** Tắt mọi animation và transition mới khi `useReducedMotion()` trả `true` (hook ở `src/components/icons/useReducedMotion.ts`). Kết quả và thời điểm chuyển bước không đổi.
- **Điện thoại.** Ở 360 và 390 px không có cuộn ngang. Câu dài phải xuống dòng.

## 4. A. Chương 1: thành phần máu và huyết tương

### 4.1 Token màu mới

Thêm vào khối "Game accents" của `src/styles/semantic.ts`, ngay sau `--lh-blood-red`:

| Token | Giá trị | Ghi chú |
|---|---|---|
| `--lh-plasma` | `"#F5D76E"` | Màu giáo viên đưa. Không có trong ramp nên ghi hex trực tiếp, kèm comment "teacher-specified straw". |
| `--lh-plasma-stroke` | `premium[700]` (`#82591D`) | 6,18:1 trên nền trắng; 4,95:1 trên nền ô đang chọn `#D9EAE0`. |
| `--lh-rbc-core` | `accent[300]` (`#E68D6F`) | Tâm hồng cầu nhạt hơn viền, đúng quy ước U8 của bản đồ. |
| `--lh-wbc-stroke` | `neutral[600]` (`#6B6557`) | Viền bạch cầu thân trắng. |
| `--lh-wbc-nucleus` | `"#8E7CC3"` | Cùng màu nhân bạch cầu trên bản đồ (`mapPalette.leukocyteNucleus`). |
| `--lh-platelet` | `error[200]` (`#EAA7B3`) | Tiểu cầu **không** dùng vàng hay vàng kim, tránh nhầm với huyết tương. |
| `--lh-platelet-stroke` | `error[600]` (`#A62839`) | |

Hồng cầu dùng `--lh-blood-red` có sẵn (`accent[600]`). `theme.test.ts` phải kiểm cả 7 token.

### 4.2 Component `BloodPartIcon`

File mới: `src/games/vuong-quoc-mau/BloodPartIcon.tsx`.

- Props `{ part: "rbc" | "wbc" | "platelet" | "plasma" }`.
- SVG `viewBox="0 0 48 48"`, `width="1em" height="1em"` để co giãn theo `fontSize` như emoji.
- `aria-hidden="true" focusable="false"`; thêm `data-part={part}` để test bám vào.

Hình vẽ:

| part | Hình | Màu |
|---|---|---|
| `rbc` | Đĩa lõm hai mặt nhìn nghiêng ¾: ellipse ngoài, ellipse tâm nhỏ hơn và lệch nhẹ. | ngoài `--lh-blood-red`, tâm `--lh-rbc-core` |
| `wbc` | Tế bào tròn, viền hơi gợn. Nhân 3 thùy. | thân trắng `--lh-surface-card`, viền `--lh-wbc-stroke` dày 2, nhân `--lh-wbc-nucleus` |
| `platelet` | 3 mảnh nhỏ hình dạng không đều (mảnh tế bào), không phải ngôi sao. | `--lh-platelet`, viền `--lh-platelet-stroke` dày 1.5 |
| `plasma` | Giọt chất lỏng, có một vệt sáng. | `--lh-plasma`, viền `--lh-plasma-stroke` dày 2, vệt sáng trắng |

- Mọi viền phải liền, kể cả ở trạng thái disabled (opacity 0.7).
- Phải có ảnh chụp phóng to 400 % để Claude duyệt hình.

### 4.3 Dữ liệu và câu chữ (`src/games/vuong-quoc-mau/content.ts`)

- `parts` đổi từ tuple sang `{ name: string; icon: "rbc" | "wbc" | "platelet" | "plasma" }[]`. Thứ tự giữ nguyên: Hồng cầu, Bạch cầu, Tiểu cầu, Huyết tương. Không còn emoji trong dữ liệu.
- Comment đầu file ghi rõ những chỗ lệch baseline theo góp ý giáo viên 2026-10-21.

| Hằng | Cũ | Mới |
|---|---|---|
| `clues[1].why` | Huyết tương là phần lỏng của máu. | **Huyết tương là thành phần dịch lỏng màu vàng nhạt của máu, có chức năng vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.** (câu của giáo viên) |
| `fns[0]` | Vận chuyển nhiều chất hòa tan và nhiệt trong cơ thể | **Vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng** (bản ngắn của giáo viên, bỏ tiền tố "Huyết tương:" vì lộ đáp án, bỏ dấu chấm cho đồng bộ 3 thẻ còn lại) |
| `MATCH_HINT` | Nối vai trò vận chuyển khí, vận chuyển chất hòa tan, bảo vệ và cầm máu. | **Nối vai trò vận chuyển khí, vận chuyển các chất và duy trì máu ở trạng thái lỏng, bảo vệ và cầm máu.** (bản nháp đã duyệt) |

Giữ nguyên:
- `clues[1].q` (đã nói "màu vàng nhạt");
- `MATCH_INTRO`, `MATCH_RIGHT`, `answers = [3, 2, 0, 1]`;
- `relicRole` trong `src/content/chapters.ts`.

### 4.4 Engine `TapOrDrag` (thay đổi bổ sung, không phá vỡ)

- `TapOrDragItem.icon?: ReactNode` và `TapOrDragTarget.filledIcon?: ReactNode`. `label` và `filled` vẫn là `string`.
- Icon nằm trong `<span aria-hidden="true">`, đứng trước label hoặc `filled`, có `flex-shrink: 0`. Label vẫn xuống dòng được.
- Không truyền icon thì DOM giữ nguyên như cũ. Mọi test hiện có của `TapOrDrag` phải pass mà không sửa.
- Dòng trạng thái "Đang chọn: …" chỉ dùng `label`.

### 4.5 Áp dụng ở 3 level

| Level | Chỗ | Mới |
|---|---|---|
| Giải mã tế bào (`DecodeCellsLevel.tsx`) | ô chọn mẫu đang hiện emoji 42 px | `<BloodPartIcon>` cỡ 42 px |
| Nối mạch kiến thức (`MatchFunctionsLevel.tsx`) | `label: "${emoji} ${name}"`, `filled: "${emoji} ${name}"` | `label: name` + `icon`; `filled: name` + `filledIcon` |
| Vá thành mạch (`RepairVesselLevel.tsx`) | `CELLS` có `"🔴 Hồng cầu"`…; `filled: "✨".repeat(plugs)` | `label` chỉ còn tên + `icon`. `filled` giữ chữ cho tên truy cập, ví dụ `` `${plugs} tiểu cầu` ``, kèm `filledIcon` là `plugs` icon tiểu cầu. |

**Hệ quả:** tên truy cập của các thẻ đổi từ "💧 Huyết tương" thành "Huyết tương". Đây là cải thiện a11y. Test và e2e đang tìm theo emoji phải sửa theo.

## 5. B. Chương 2, nhiệm vụ 2: Điều động bạch cầu

`src/games/phao-dai-mien-dich/content.ts`:

| Hằng | Mới | Nguồn |
|---|---|---|
| `DISPATCH_EAT` | 🛡️ Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn! | giáo viên |
| `DISPATCH_Q` | Phát biểu nào mô tả đúng hiện tượng thực bào? | giáo viên |
| `DISPATCH_OPTIONS[0]` | Một số bạch cầu có khả năng nhận diện, dùng chân giả bao lấy và tiêu hóa tác nhân gây bệnh. | giáo viên |
| `DISPATCH_OPTIONS[1..2]` | giữ nguyên | |
| `DISPATCH_ANSWER` | giữ `0` | |
| `DISPATCH_WIN` | Thực bào là hiện tượng một số bạch cầu nhận diện, bao lấy và tiêu hóa tác nhân gây bệnh. Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào. | nháp đã duyệt, câu sau là thông tin mở rộng của giáo viên |
| `DISPATCH_WRONG` | Chưa đúng. Huyết sắc tố thuộc hồng cầu, không phải phương tiện thực bào. | nháp đã duyệt |
| `LESSONS[1]` | Một số bạch cầu có khả năng thực bào: bao lấy và tiêu hóa tác nhân gây bệnh. | nháp đã duyệt |

- Thông tin mở rộng nằm trong phản hồi hoàn thành. Không chấm điểm, học sinh không phải nhớ tên.
- Không đổi luật di chuyển, lưới, điểm.

## 6. C. Chương 2, nhiệm vụ 3: Giải mã kháng nguyên (khớp bổ sung)

### 6.1 Mô hình dữ liệu

`Shape`, `SHAPE_NAME` và `fits` đặt ở `bindingShapes.ts` (mục 6.2). `AntigenRound` và `ANTIGEN_ROUNDS` đặt ở `content.ts`.

```ts
export type Shape = "triangle" | "circle" | "square";
/** Spoken shape name (aria only, never in visible text). */
export const SHAPE_NAME: Record<Shape, string> = { triangle: "tam giác", circle: "tròn", square: "vuông" };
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
/** Complementary fit: a recess of shape S accepts only a protrusion of the same shape S. */
export function fits(epitope: Shape, paratope: Shape): boolean { … }
```

- `Symbol3`, `SYMBOL_NAME`, `antigenMismatch` bị xoá.
- **Chọn đúng/sai và tô màu "đúng" phải gọi chung `fits`.** Không so sánh ở chỗ nào khác.
- **Bất biến** (có test unit): mỗi vòng có đúng 1 paratope khớp; các paratope trong một vòng khác nhau; có đúng 2 vòng.

### 6.2 Hình học (`bindingShapes.ts`, hàm thuần)

- Phần nhô (`bumpPath(shape)`) và vùng lõm (`notchPath(shape)`) sinh từ **cùng một bộ kích thước**. Khe hở giữa hai bên là 1 đơn vị viewBox. Phần nhô phải lọt vừa khe của chính hình đó.
- Hình không khớp phải trông rõ ràng là không khớp: nhô tam giác không lọt khe tròn hay vuông, và ngược lại.
- Kích thước tối thiểu: khe lõm rộng ≥ 1/3 bề ngang đầu nhánh. Ở cỡ nút 96 px trên điện thoại vẫn phải phân biệt được 3 hình.
- Khe được cắt sẵn trong path. **Không** dùng `<mask>` hay `clipPath` theo id.
- Hình dạng:
  - tam giác: chữ V, đỉnh hướng xuống;
  - tròn: nửa hình tròn;
  - vuông: hình chữ nhật.

### 6.3 Component

**`ImmuneGlyphs.tsx`**

- `Antigen({ epitope })`:
  - thân tròn hoặc khối, màu `--lh-feedback-success` (4,9:1 trên trắng, cùng màu với vi khuẩn ở nhiệm vụ 1);
  - **2 phần nhô giống nhau** hướng xuống, khoảng cách bằng khoảng cách hai đầu nhánh kháng thể.
- `Antibody({ paratope })`:
  - chữ Y màu `--lh-feedback-info` (5,6:1 trên trắng);
  - đoạn cuối mỗi nhánh dựng đứng, khe lõm mở thẳng lên trên;
  - **2 vùng gắn giống nhau**.
- Cả hai đều `aria-hidden`.

**`BindingStage.tsx`** thay hộp đích hiện tại (`AntigenLevel.tsx:194-210`). Kháng nguyên và kháng thể vừa chọn nằm chung một viewBox. Ba trạng thái:

| Trạng thái | Hiển thị | Thời lượng |
|---|---|---|
| `idle` | kháng nguyên ở trên, ô trống phía dưới | |
| `docked` (đúng) | kháng nguyên trượt xuống, 2 phần nhô lọt vào 2 khe, sau đó viền thành công sáng lên | ≤ 450 ms |
| `rejected` (sai) | kháng nguyên trượt xuống, chạm mép khe thì dừng, rung ±4 px rồi bật lên | ≤ 550 ms |

- Khung có `role="img"`, `aria-label` là "Kháng nguyên A, phần nhô hình tam giác" (B cho vòng 2).
- Reduced-motion: không animation hay transition, hiện ngay trạng thái cuối. Thêm thuộc tính `data-motion="reduced"` để test.

### 6.4 Tương tác (`AntigenLevel.tsx`)

- **Chạm/nhấp và bàn phím** trên 3 nút kháng thể, như hiện tại. Nút ≥ 96 px. `:hover` bọc trong `@media (hover: hover)`.
- Nút có `aria-label` là `Kháng thể N, vùng gắn lõm hình <tên>`. Thêm `data-fit="ok"|"bad"` làm hook cho test.
- **Chọn đúng:**
  - đặt "đã khớp" **ngay lúc bấm**: khóa nút và dừng đồng hồ ngay;
  - phát âm thanh thành công một lần;
  - hiệu ứng khớp nằm **trong** `ROUND_PAUSE_MS = 650`;
  - bấm lặp lại không tạo thêm timer hay âm thanh.
- **Chọn sai:**
  - +1 lỗi cho mỗi lần bấm sai, như hiện tại;
  - hiện phản hồi sai;
  - rung ≤ 550 ms;
  - **không khóa nút**;
  - mỗi lúc chỉ có 1 timer rung.
- **Hết giờ vòng 2** (giữ 15 s): +1 lỗi, màn "Hết giờ!". "Thử lại vòng tốc độ" đưa đồng hồ về 15 s và xoá trạng thái rung.
- **Chữ hiển thị không được chứa tên hình.**
  - Tiêu đề: `🧬 Kháng nguyên A` / `🧬 Kháng nguyên B`.
  - Bỏ dòng "CHỌN KHÁNG THỂ CÓ KÝ HIỆU …".
  - Tên hình chỉ nằm trong `aria-label`.
- **Giữ nguyên:**
  - 2 vòng, nhãn "Mẫu x/2";
  - nhãn "🔎 Nhận diện" và "⏳ Vòng tốc độ";
  - `useImmuneLevel`, `scoring.ts`;
  - câu hỏi cuối chỉ hiện sau khi khớp ở vòng 2.

### 6.5 Câu chữ

| Hằng | Mới | Nguồn |
|---|---|---|
| `TEXTS[2].instruction` | Ghép kháng thể khớp với kháng nguyên. Vòng cuối có đồng hồ! | nháp |
| `TEXTS[2].guide` | Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa. | giáo viên |
| `TEXTS[2].hint` | Phần nhô của kháng nguyên phải lọt vừa vùng gắn lõm ở đầu kháng thể, giống chìa khóa vừa ổ khóa. | nháp đã duyệt |
| `ANTIGEN_NOTE` (dòng dưới "Mẫu x/2" khi chưa khớp) | Quan sát kỹ vùng gắn ở đầu mỗi kháng thể. | nháp, tránh lặp `guide` |
| `ANTIGEN_ROUND1_DONE` (phản hồi khi khớp ở vòng 1) | ✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. Chuẩn bị vòng tốc độ! | giáo viên + nháp |
| `ANTIGEN_MATCHED` (khi khớp ở vòng 2) | ✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp. | giáo viên |
| `ANTIGEN_WRONG_PICK` (mới, thay `antigenMismatch`) | Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé! | giáo viên. Hằng **không** có "❌", vì `fail()` tự thêm "❌ " nên hiển thị đủ đúng câu giáo viên |
| `ANTIGEN_TIMEOUT` | giữ | |
| `ANTIGEN_Q` | Vì sao kháng thể chỉ gắn đặc hiệu với những kháng nguyên phù hợp? | giáo viên |
| `ANTIGEN_OPTIONS[0]` | Vì vùng gắn của kháng thể có cấu trúc phù hợp với những vị trí nhất định trên kháng nguyên. | giáo viên |
| `ANTIGEN_OPTIONS[1..2]`, `ANTIGEN_ANSWER = 0`, `ANTIGEN_WIN`, `ANTIGEN_WRONG` | giữ | |

Ở vòng 2, phản hồi trong `role="status"` là `ANTIGEN_MATCHED`. Dòng ghi chú dưới "Mẫu 2/2" cũng hiện `ANTIGEN_MATCHED`, như hiện tại.

### 6.6 Điểm (không đổi)

| Tình huống | Điểm |
|---|---|
| Không lỗi | 100 |
| 1 lỗi, hoặc 1 gợi ý | 85 |
| 2 lỗi, hoặc 1 lỗi + 1 gợi ý | 70 |
| Từ 5 lỗi trở lên | 35 (sàn) |

## 7. D. Chương 3, nhiệm vụ 3: Sửa bản đồ tuần hoàn

`src/games/me-cung-trai-tim/content.ts`, phần tử `FIXES[0]`:

| Trường | Mới |
|---|---|
| `label` | Động mạch phổi xuất phát từ ngăn tim nào? |
| `reason` | Động mạch phổi nhận máu từ tâm thất phải và đưa máu đến phổi để thực hiện trao đổi khí. |
| `wrong`, `right`, `options` | giữ nguyên (`["Tâm thất trái", "Tâm nhĩ phải", "Tâm thất phải"]`, đúng là "Tâm thất phải") |

- Không thêm nhãn A/B/C vào `<select>`.
- `reason` vẫn hiện cả khi chọn sai (`💡 Chưa đúng! …`), như hiện tại.

## 8. Engine `LevelShell`: đọc lại phản hồi lặp

- Hiện tại khi phản hồi mới giống hệt phản hồi cũ, node `ModernAlert` được giữ nguyên, nên trình đọc màn hình không đọc lại. Ca thường gặp: câu sai cố định của nhiệm vụ 3, và `DISPATCH_EAT` lặp 3 lần.
- **Sửa:** mỗi lần `feedback` được đặt (kể cả cùng chữ) thì `ModernAlert` được mount lại. Ví dụ dùng `key` tăng dần trong `LevelShell`; không đổi API của các level. Cách này giống cách bản đồ đã làm (D-38).
- Test: đặt cùng một chữ hai lần thì có node DOM mới.

## 9. Tiêu chí chấp nhận (tóm tắt, chi tiết test ở plan)

1. Mọi câu ở mục 4.3, 5, 6.5, 7 khớp từng ký tự (test unit).
2. Không còn 🔴 ⚪ ✨ 💧 làm hình thành phần máu trong `src/games/vuong-quoc-mau/`. 4 thành phần hiện bằng `BloodPartIcon` ở cả 3 level. Tên truy cập không chứa emoji.
3. Viền icon huyết tương đạt ≥ 3:1 trên nền trắng và nền ô đang chọn. Không component nào viết hex của token mới.
4. Nhiệm vụ 3 chương 2:
   - chọn kháng thể khớp **không bao giờ** báo sai, kể cả khi đang rung sai hay ở 0,1 giây cuối của vòng tốc độ;
   - chữ hiển thị không có tên hình;
   - có hiệu ứng khớp và hiệu ứng sai; cả hai tắt khi reduced-motion.
5. `max` từng level và chương không đổi (`chapterMax` = `[75, 500, 100]`). Golden path e2e vẫn ra 300/300.
6. Phản hồi lặp được đọc lại (mục 8).
7. Ở 360, 390 và 1280 px không cuộn ngang. Đủ ảnh chụp theo plan, kèm bảng đối chiếu với spec.
8. Cổng: lint, typecheck, format:check, test, build, test:e2e đều xanh.

## 10. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Giọt vàng làm câu 2 của Giải mã tế bào dễ hơn ("màu vàng nhạt") | Chấp nhận, vì đúng Sinh học. Lời dặn "Đừng chỉ đoán theo màu sắc!" vẫn giữ. |
| Hình khớp/không khớp khó phân biệt trên điện thoại | Kích thước tối thiểu ở mục 6.2; ảnh 360 px bắt buộc; Claude duyệt hình trước khi chấp nhận task. |
| Sửa engine dùng chung (`TapOrDrag`, `LevelShell`) gây hồi quy | Chỉ thêm prop tùy chọn hoặc `key`. Chạy toàn bộ test của mọi level dùng engine. |
| Hai câu nhiễu của nhiệm vụ 2 mở đầu bằng "Bạch cầu…", còn đáp án đúng mở đầu "Một số…", nên dễ đoán | Giữ theo yêu cầu "không đổi câu đã chính xác". Ghi vào Decision Log để giáo viên cân nhắc. |
| Video chương 1 có thể còn cảnh huyết tương màu xanh | Ngoài phạm vi code. User tự kiểm. |

## Phụ lục A. Góp ý nguyên văn của giáo viên

Xem `docs/specs/2026-10-21-teacher-feedback.md`.
