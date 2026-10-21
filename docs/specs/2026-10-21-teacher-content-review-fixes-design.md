# Heart Quest: sửa sau review đợt K1–K8 (2026-10-21)

**Trạng thái:** user yêu cầu lập và giao thực thi ngay, 2026-10-21.
**Nguồn:**
- review 4 vai SA, PM, BA, QA trên HEAD `8c064d2` (đợt K1–K8);
- Claude (orchestrator) kiểm chứng lại bằng tính toán và ảnh chụp.

**Plan thực thi:** `docs/plans/2026-10-21-teacher-content-review-fixes.md`.
**Spec gốc của đợt K:** `docs/specs/2026-10-21-teacher-content-fixes-design.md`. Mọi điều spec gốc nói mà tài liệu này không sửa thì **vẫn giữ nguyên**.

## 1. Bối cảnh: vì sao chưa nghiệm thu K1–K8

- **Lỗi chặn (spec gốc §6.2, góp ý giáo viên 3.4).** Hình phần nhô và khe lõm ở nhiệm vụ 3 chương 2 vẫn sai khái niệm.
  - Khe vuông (16×12) chứa trọn phần nhô tam giác (14×11) và phần nhô tròn (r = 7).
  - Phần nhô tròn đặt vào khe tam giác chỉ cao hơn khớp đúng khoảng 0,6 đơn vị.
  - Học sinh thấy kháng nguyên "lọt vừa" mà bị báo sai. Khe vuông lại là phương án nhiễu ở cả 2 vòng.
- **Quy trình.**
  - K1–K8 lên `main` trước khi Claude review.
  - Bước "Claude duyệt ảnh K6 trước K7" bị bỏ qua.
  - Decision Log D-44, D-45, D-46 ghi sai một số chi tiết.
- **Phần đạt, giữ nguyên:**
  - câu chữ khớp từng ký tự với góp ý giáo viên;
  - điểm, đáp án, `max` không đổi;
  - golden path ra 300/300;
  - phạm vi file của từng commit đúng plan.

## 2. Mục tiêu và phạm vi

| # | Việc | Nguồn |
|---|---|---|
| A | Dựng lại hình học khớp bổ sung: mỗi phần nhô chỉ lọt khe của chính nó; mọi cặp sai bị chặn rõ ràng phía trên miệng khe. | BA #1, SA N1/N2, QA C2 |
| B | Hiệu ứng rung sai dừng đúng chỗ chạm, và chạy lại ở mỗi lần chọn sai. | SA, QA |
| C | `AntigenLevel` vẽ trạng thái khớp bằng kháng thể học sinh đã chọn; guard chọn đúng dùng ref đặt ngay lúc bấm. | SA, BA #11, QA C3 |
| D | Phản hồi trong `LevelShell` không bị đọc hai lần (alert lồng trong status). | SA |
| E | Tải PDF giấy chứng nhận không hỏng khi máy thiếu font dự phòng. | QA C1 (lỗi có từ trước, ảnh hưởng học sinh) |
| F | Làm chặt các test yếu mà review chỉ ra. | BA #5/#6, QA |
| G | Đính chính Decision Log và bổ sung bằng chứng (ảnh chụp) còn thiếu của đợt K. | BA #2–#4, PM |

**Không làm (non-goal):**

- Không đổi câu chữ, kể cả `MATCH_HINT`.
- Không đổi phương án nhiễu hay phản hồi sai ở nhiệm vụ 2 chương 2.
- Không đổi dòng "Bản đồ sai: …" ở chương 3, không thống nhất "hemoglobin / huyết sắc tố".
  - Các mục trên chờ giáo viên quyết (mục 9).
- Không đổi điểm, `max`, `scoring.ts`, `useImmuneLevel.ts`, `ANTIGEN_ROUNDS`, `fits`, `SHAPE_NAME`.
- Không đổi route, guard, storage, `Progress`, bản đồ `src/features/map/*`, `SampleGlyph.tsx`.
- Không thêm dependency.
- Không gom hex `#8E7CC3` trong `semantic.ts` (góp ý SA, để đợt khác).

## 3. Mặc định Claude đã chọn (user có thể bác trước khi merge)

| # | Mặc định | Lý do |
|---|---|---|
| M1 | Mỗi hình có **kích thước riêng**: khe vuông hẹp và sâu, khe tròn rộng và nông, khe tam giác sâu vừa. Mọi số sinh từ một bảng hằng. | Cùng một bề rộng thì hình hẹp luôn lọt khe rộng. Đã thử tìm theo lưới: chỉ khi khác kích thước mới chặn được cả 6 cặp sai. |
| M2 | Bỏ `stroke` trên `Antibody`. | Stroke ăn 0,5 đơn vị vào khe, làm khe hở thực còn 0,5 thay vì 1. |
| M3 | `ModernAlert` thêm prop tùy chọn `role` (mặc định vẫn `"alert"`). `LevelShell` truyền `role="none"`; vùng `role="status" aria-live="polite"` bên ngoài là vùng đọc duy nhất. | Không lồng hai live region. Phản hồi sai đọc "polite" thay vì "assertive", phù hợp trò chơi. |
| M4 | Sửa lỗi tải PDF ngay trong đợt này. | Học sinh có thể không tải được giấy chứng nhận trên máy thiếu Arial / Times New Roman (Android). |
| M5 | Thực thi trên **nhánh riêng**; Claude review; user đồng ý thì mới merge vào `main`. | Tránh lặp lại việc push bản chưa nghiệm thu lên `main` (Vercel deploy tự động). |

## 4. A. Hình học khớp bổ sung (`bindingShapes.ts`)

### 4.1 Bảng kích thước (đơn vị viewBox)

Phần nhô (bump) của kháng nguyên:

| Hình | Dạng | Rộng | Sâu |
|---|---|---|---|
| `square` | chữ nhật | 6 | 13 |
| `circle` | nửa hình tròn, r = 8 | 16 | 8 |
| `triangle` | chữ V, đỉnh hướng xuống | 12 | 13 |

Khe lõm (notch) của kháng thể **sinh từ phần nhô với khe hở `CLEARANCE = 1`**:

| Hình | Khe |
|---|---|
| `square` | rộng `w + 2`, sâu `h + 1` → 8 × 14 |
| `circle` | nửa hình tròn r + 1 → r = 9 (rộng 18, sâu 9) |
| `triangle` | chữ V đáy `w + 2`, sâu `h + 1` → 14 × 14 |

- Đầu nhánh kháng thể rộng 24 (x 12..36 và 64..88), tâm khe ở `ARM_CX = [24, 76]`, miệng khe ở `ARM_TOP_Y = 20`.
  - Khe rộng nhất 18 ⇒ mỗi bên còn thành ≥ 3.
  - Khe hẹp nhất 8 = 1/3 đầu nhánh, đúng tối thiểu của spec gốc §6.2.
- Kháng nguyên: thân `rect x=8 y=6 w=84 h=22 rx=11`, đáy thân `ANTIGEN_BASE_Y = 28`; phần nhô đặt ở `ARM_CX`. Phần nhô sâu nhất 13 ⇒ tới y = 41, vẫn trong viewBox cao 48.

### 4.2 Khoảng hở khi chọn sai (`restGap`)

**Định nghĩa.** Thả kháng nguyên thẳng xuống kháng thể. `restGap(e, p)` là khoảng cách (đơn vị viewBox) từ đáy thân kháng nguyên tới miệng khe khi phần nhô `e` vừa chạm thân kháng thể có khe `p`.

- Khớp đúng: `restGap(s, s) = 0`. Đáy thân áp sát miệng khe; phần nhô cách đáy và hai bên khe 1 đơn vị.
- **Bất biến bắt buộc:** với mọi cặp `e ≠ p`, `restGap(e, p) ≥ MIN_REJECT_GAP = 3.5`.

Giá trị kỳ vọng với bảng 4.1 (Claude tính bằng lấy mẫu dày; test cho sai số ±0,15):

| phần nhô ↓ / khe → | square | circle | triangle |
|---|---|---|---|
| **square** | 0 | 4,52 | 5,00 |
| **circle** | 6,90 | 0 | 3,86 |
| **triangle** | 4,29 | 4,00 | 0 |

Các cặp sai đang dùng trong game:
- vòng 1 (tam giác): 4,00 và 4,29;
- vòng 2 (tròn): 6,90 và 3,86.

So với bản K6:
- tròn → vuông và tam giác → vuông đều là 0 (lọt hẳn);
- tròn → tam giác là 0,62.

**Thuật toán (hàm thuần, xác định):**

1. Lấy mẫu biên phần nhô `e`, đặt đáy ở y = 0 và hướng xuống y dương. Lấy ≥ 400 điểm trên chu vi, gồm cả các đỉnh.
2. Một điểm `(x, y)` sau khi dời xuống thêm `t` gọi là **va chạm** khi `y + t > 0` (dưới miệng khe) và điểm đó nằm ngoài khe `p`.
   - Khe `p` là vùng `notch(p)` đã nới `CLEARANCE`, như bảng 4.1.
3. Tìm `t` lớn nhất trong `[-30, 0]` sao cho không điểm nào va chạm, bằng chặt nhị phân 30 vòng. Khi đó `restGap = -t`.
   - Lấy mẫu chu vi là đủ: phần thân rắn của kháng thể liền khối và trải ra ngoài khe, nên nếu nó lấn vào phần nhô thì biên phần nhô cũng phải cắt qua nó.
4. Ghi nhớ kết quả trong một bảng `Record<Shape, Record<Shape, number>>`, tính **lười** ở lần gọi đầu, không tính lúc import.

### 4.3 API của `bindingShapes.ts`

Giữ nguyên `Shape`, `SHAPE_NAME`, `fits`. Thay phần còn lại:

```ts
export const CLEARANCE = 1;
export const BUMP: Record<Shape, { w: number; h: number }>; // bảng 4.1; circle: w = 2r, h = r
export const ARM_CX = [24, 76] as const;
export const ARM_TOP_Y = 20;
export const ANTIGEN_BASE_Y = 28;
export const ANTIBODY_OFFSET_Y = 32;               // vị trí kháng thể trong BindingStage
export const DOCK_OFFSET = ANTIBODY_OFFSET_Y + ARM_TOP_Y - ANTIGEN_BASE_Y; // = 24
export const MIN_REJECT_GAP = 3.5;
export function bumpPath(shape: Shape): string;    // tâm (0,0), hướng xuống, sinh từ BUMP
export function notchPath(shape: Shape): string;   // tâm (0,0), mở lên, sinh từ BUMP + CLEARANCE
export function notchSegment(shape: Shape, cx: number, cy: number): string; // dựng từ cùng hàm sinh của notchPath
export function antibodyOutline(paratope?: Shape): string; // outline chữ Y; không có paratope = đầu nhánh phẳng (ô trống)
export function restGap(epitope: Shape, paratope: Shape): number;
```

- **Không còn số cứng** 7/8/11/12/14/16 trong path; mọi số suy ra từ các hằng trên.
- `notchPath` và `notchSegment` dùng chung một hàm sinh. Test hình học phải kiểm đúng thứ được render.
- `antibodyOutline` thay outline viết tay trong `ImmuneGlyphs.tsx` và path ô trống trong `BindingStage.tsx`.
  - Phần thân chữ Y (các đường cong) giữ nguyên toạ độ hiện tại.
- Xoá `NOTCH_WIDTH`, `NOTCH_DEPTH`, `BUMP_WIDTH`, `BUMP_DEPTH`.

## 5. B. Hiệu ứng (`BindingStage.tsx`, `ImmuneGlyphs.tsx`)

- `docked`: `translateY(${DOCK_OFFSET}px)`, giữ `BIND_MS = 400`.
- `rejected`: kháng nguyên trượt xuống tới `stop = DOCK_OFFSET − restGap(epitope, paratope)`, rung ±4 px **tại `stop`**, rồi bật về 0. Giữ `BOUNCE_MS = 500`.
  - Truyền `stop` qua biến CSS `--hq-reject-y` đặt inline trên nhóm kháng nguyên. Keyframes dùng `translateY(var(--hq-reject-y))`.
  - Không sinh keyframes theo từng cặp.
- **Chạy lại khi chọn sai liên tiếp:** thêm prop `attempt: number`. Nhóm kháng nguyên có `key={attempt}`, nên mỗi lần chọn sai đều mount lại và rung lại, kể cả khi bấm trong lúc đang rung.
- Reduced-motion: giữ như hiện tại, không animation hay transition.
  - Trạng thái cuối của `rejected` khi reduced: kháng nguyên **đứng ở `stop`**, để thấy rõ bị chặn.
  - Thêm `data-stop` trên nhóm kháng nguyên làm hook cho test.
- `Antibody`: bỏ `stroke`/`strokeWidth`/`strokeLinejoin` (M2).
- Ô trống: path lấy từ `antibodyOutline()`. Chữ "Kháng thể" dùng `--lh-text-secondary`, bỏ `opacity` ở phần chữ (viền đứt vẫn mờ).
- `BindingStage.tsx` và `ImmuneGlyphs.tsx`:
  - thêm `"use client"` ở `BindingStage.tsx`;
  - đổi `import * as React` sang import có tên;
  - dùng `import type { Shape }`, theo idiom của repo (`AntigenLevel.tsx`, `Choices.tsx`).

## 6. C. `AntigenLevel.tsx`

- **Giữ chỉ số kháng thể đã chọn:** thêm state `pickedIdx`. Khi khớp, `BindingStage` nhận `paratope = r.paratopes[pickedIdx]`, không dùng `r.epitope`.
- **Guard bằng ref:** `lockRef = useRef(false)`.
  - Đặt `true` đồng bộ ngay khi chọn đúng, trước mọi `setState`.
  - `choose` kiểm `lockRef.current || timedOut` ngay đầu hàm.
  - Đặt lại `false` khi sang vòng mới. `matched` (state) vẫn dùng để render.
  - Hệ quả: hai lần `.click()` trong cùng một `act` chỉ tạo 1 âm thanh, 1 timer nghỉ, 1 lần sang vòng.
- **Bộ đếm chọn sai:** `attempt` tăng ở mỗi lần chọn sai, truyền vào `BindingStage`.
- Không đổi:
  - câu chữ, điểm, `ROUND_PAUSE_MS`, `SPEED_SECONDS`;
  - luồng hết giờ và "Thử lại";
  - `aria-label`, `data-fit`, bố cục nút.

## 7. D. Phản hồi không đọc hai lần

- `src/components/ModernAlert/index.tsx`: thêm prop tùy chọn `role?: "alert" | "status" | "none"`, mặc định `"alert"`. Không đổi gì khác.
- `LevelShell.tsx`: truyền `role="none"` cho `ModernAlert`. Giữ `key` tăng dần của K3: node mới trong vùng `role="status" aria-live="polite"` vẫn được đọc lại.
- Thêm JSDoc cho prop `feedback` của `LevelShell`:
  - mỗi lần đặt object mới thì phản hồi được đọc lại;
  - không tạo object inline mỗi lần render.
- Kiểm tay trên VoiceOver hoặc NVDA nếu có. Không có thì ghi "chưa kiểm trên trình đọc màn hình thật" vào ledger, không được ghi "đã kiểm".

## 8. E. Tải PDF khi thiếu font

- `src/features/certificate/download.ts`, hàm `loadCertFonts`: dùng `Promise.allSettled` thay `Promise.all`. Hàm **không bao giờ reject** vì lỗi tải font.
  - Canvas sẽ dùng font sẵn có. Đây đúng là hành vi "no-op" mà comment của hàm đã hứa.
- Không đổi `buildCertificatePdf`, `draw.ts`, `pdf.ts`.

## 9. Ngoài phạm vi, chờ giáo viên quyết (chỉ ghi nhận)

1. `MATCH_HINT` thiếu chữ "góp phần" so với câu giáo viên.
2. Hai câu nhiễu nhiệm vụ 2 chương 2 dùng chung phản hồi sai `DISPATCH_WRONG`.
3. Đáp án đúng mở đầu "Một số…", hai câu nhiễu mở đầu "Bạch cầu…", nên dễ đoán.
4. Chương 3 nhiệm vụ 3: dòng "Bản đồ sai: Tâm thất trái" loại sẵn 1 phương án.
5. "Hemoglobin" (chương 1) và "huyết sắc tố" (chương 2) chưa thống nhất.
6. Người dùng trình đọc màn hình nghe được tên hình trong `aria-label`, nên với họ bài quay về kiểu "ghép tên giống nhau". Spec gốc đã chấp nhận.

## 10. Tiêu chí chấp nhận

1. **Hình học** (test unit):
   - `restGap(s, s) === 0` với cả 3 hình;
   - `restGap(e, p) ≥ 3.5` với cả 6 cặp sai;
   - mỗi giá trị lệch bảng 4.2 không quá ±0,15;
   - path không có `NaN`, không có số cứng ngoài bảng hằng (kiểm bằng review).
2. **Hiệu ứng** (test DOM):
   - `rejected` đặt `--hq-reject-y` = `DOCK_OFFSET − restGap`;
   - chọn sai lần 2 tạo node nhóm kháng nguyên mới;
   - reduced-motion: không animation, `rejected` đứng ở `stop`.
3. **`AntigenLevel`:**
   - khớp thì `data-paratope` của stage bằng kháng thể đã chọn;
   - hai `.click()` đúng trong cùng một `act` thì `play("success")` gọi 1 lần;
   - mọi ca của plan K7 vẫn xanh.
4. **Không lộ tên hình:** `container.textContent` không chứa giá trị nào của `SHAPE_NAME` ở mọi trạng thái: idle, rung sai, đã khớp, vòng 2, hết giờ, câu hỏi cuối.
5. **`LevelShell`:**
   - không còn `role="alert"` bên trong `role="status"`;
   - rerender cùng tham chiếu `feedback` thì giữ node;
   - object mới thì node mới.
6. **PDF:** `loadCertFonts` resolve khi một lần `document.fonts.load` reject. Golden path e2e bắt được sự kiện `download` trên máy có đủ font và trên container thiếu font.
7. Không đổi `max`; golden path ra 300/300 "Huyền thoại Sự sống".
8. **Ảnh** (plan R6). Claude duyệt ảnh trước khi merge. Không cuộn ngang ở 360, 390 và 1280 px.
9. **Cổng:** `lint`, `typecheck`, `format:check`, `test`, `build`, `test:e2e` đều xanh, có đuôi output thật.

## 11. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Khe vuông hẹp (8 đơn vị ≈ 6 px ở nút 72 px) khó thấy trên điện thoại | Ảnh 360 px bắt buộc. Nếu Claude thấy khó phân biệt, đổi `size` của `<Antibody>` trong nút (`AntigenLevel.tsx:258`) từ 72 lên 88 px (vẫn trong nút ≥ 96 px). Ghi vào ledger, không tự đổi bảng 4.1. |
| `var()` trong keyframes không chạy trên trình duyệt cũ | Chỉ ảnh hưởng hiệu ứng; trạng thái cuối vẫn đúng. Kiểm trên Chromium và WebKit trong e2e (ảnh R6). |
| Sửa `ModernAlert` (component dùng chung) gây hồi quy | Prop tùy chọn, mặc định giữ nguyên. Chạy toàn bộ `npm run test`. |
| Lặp lại push sớm | Nhánh riêng `fix/teacher-content-review`; cấm push `main` trong plan. |
