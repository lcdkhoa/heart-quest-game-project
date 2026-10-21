# Heart Quest: đồng hồ thi đua, điều khiển video, bảng nhiệm vụ chương

> **Người thực thi:** subagent `senior-dev` (`.claude/agents/senior-dev.md`).
> **Đọc hết trước khi sửa dòng code đầu tiên:**
> - `AGENTS.md`;
> - spec `docs/specs/2026-10-21-race-clock-video-brief-design.md`, đặc biệt §2 và §3;
> - mockup đã duyệt: https://claude.ai/artifact/PbbkqvreFYAdfXYEtP8BAx.
>
> **Người review:** Claude (orchestrator), duyệt từng task trước khi giao task tiếp theo.

## 0. Nhánh

- Làm trên nhánh `claude/blissful-cray-g8u807`. Không đụng `main`.
- Author `lcdkhoa`. Kiểm `git config user.name` trước commit đầu.
- Không `Co-Authored-By`, không "Generated with…". Không force-push, không `--no-verify`.
- Mỗi task một commit. Không push: orchestrator push sau khi review.
- Cách đưa lên `main` (PR có Vercel preview hay push thẳng theo D-12): **chờ user chọn**.

## 1. Luật cứng

1. **Phạm vi file.** Chỉ sửa và stage các file liệt kê trong task. Cần thêm file thì dừng và báo.
   - Chỉ chạy `npx prettier --write <các file đã sửa>`.
2. **Không đổi:**
   - điểm, đáp án, `max`, nội dung học thuật, `src/content/*`;
   - route, guard (`progression.ts`), `src/games/*`;
   - `draw.ts`, `pdf.ts` của giấy chứng nhận;
   - `package.json`.
3. **Màu.** Không viết hex hay `rgba()` literal trong component. Chỉ dùng `var(--lh-*)` hoặc palette của theme.
4. **Động.** Mọi animation tắt khi `prefers-reduced-motion` (dùng `useReducedMotion` có sẵn hoặc media query).
5. **Decision Log.** Mỗi mảng một entry, ID cố định:
   - **D-52:** A, ghi ở T3;
   - **D-53:** B, ghi ở T4;
   - **D-54:** C, ghi ở T5.
   - Thêm ngay trước `];` của `DECISIONS` trong `docs/changelogs.html`. Tag phải nằm trong `TAG_ORDER`.
   - Nội dung đúng **cái code thật sự làm**, không chép lại spec.
6. **Không bịa.** API của MUI, React, Next, zod chưa chắc thì đọc `node_modules/` hoặc tài liệu chính thức.
7. **Mơ hồ thì dừng** và báo orchestrator. Không đoán.

**Cổng của mỗi task:** `npm run lint` → `npm run typecheck` → `npm run format:check` → `npx vitest run <file test của task>`.

Báo cáo phải kèm đuôi output thật của từng lệnh.

## 2. Tiêu chí chấp nhận

### A. Đồng hồ thi đua

- **AC-A1.** JSON đúng shape cũ (thiếu mọi field mới) → `parseProgress` không trả `null`; điểm và `levels` giữ nguyên; field mới nhận 0 hoặc `{}`.
- **AC-A2.** Cộng giờ T rồi hoàn thành lần đầu → `elapsedMs = T`, `pendingMs[n]` bị xoá.
- **AC-A3.** Chơi lại được điểm cao hơn → `raw` đổi, `elapsedMs` giữ nguyên.
- **AC-A4.** Stage đã khóa, hoặc `to <= start` → trả về đúng `p` (cùng identity), store không `save`.
- **AC-A5.** Hai lần cộng có khoảng chồng nhau → mỗi mili-giây chỉ tính một lần. Trường hợp `clockCoveredUntil > to` xử lý theo O12.
- **AC-A6.** `recordLevel`/`solveGate` có `fromMs` → đoạn cuối được tính vào giờ đã chốt.
- **AC-A7.** Ở nhiệm vụ chưa qua hoặc cửa ải chưa giải → HUD tăng. Ở mọi màn khác, kể cả nhiệm vụ đã qua → HUD đứng yên.
- **AC-A8.** Reload giữa nhiệm vụ → tổng sau ≥ tổng trước − 5 giây, và không vượt thời gian thực.
- **AC-A9.** Tab ẩn 60 giây → được cộng khoảng 60 giây.
- **AC-A10.** Định dạng `mm:ss` / `h:mm:ss`, làm tròn xuống. Render đầu hiện `--:--`, không có hydration warning.
- **AC-A11.** `role="timer"`, aria-label "Đồng hồ thi đua". Không có `aria-live` theo giây. Reduced-motion thì không nhấp nháy.
- **AC-A12.** CSV có `Tổng thời gian (giây)` (kiểu số) và `Tổng thời gian` (`0:12:34`) ngay sau "Tổng điểm"; 4 cột thời gian ở cuối hàng. PDF không có thời gian.
- **AC-A13.** Đổi tên giữa nhiệm vụ → hồ sơ mới không nhận giờ của người cũ.

### B. Màn video (lần xem đầu)

- **AC-B1.** Các nút có aria-label "Phát video"/"Tạm dừng video", "Lùi 10 giây", "Xem lại từ đầu"; icon `aria-hidden`.
- **AC-B2.** Nút ▶ lớn chỉ hiện trước lần phát đầu.
- **AC-B3.** Thời gian `mm:ss / mm:ss`; trước khi có metadata dùng `durationLabel`.
- **AC-B4.** Video kết thúc → end-card hiện, focus vào CTA, status báo "Đã mở khóa nhiệm vụ!", `onEnded` gọi một lần.
- **AC-B5.** Bấm "Xem lại video" → end-card ẩn, nút CTA xuất hiện ở ô dưới. Tại mọi thời điểm chỉ có một nút "BƯỚC VÀO NHIỆM VỤ".
- **AC-B6.** Trước khi xem hết, ô CTA chỉ là gợi ý có ổ khóa, không phải nút, và có chiều cao tối thiểu cố định.
- **AC-B7.** Chế độ xem lại không đổi.

### C. Bảng nhiệm vụ

- **AC-C1.** Banner có heading tên chương và 3 chip đúng nội dung (số nhiệm vụ lấy từ `levels.length`).
- **AC-C2.** Mỗi mục có đúng một trạng thái; aria-label đúng mẫu; mục đã qua có `raw/max`.
- **AC-C3.** CTA đúng 3 biến thể, điều hướng `/<slug>/nhiem-vu-<next>`.
- **AC-C4.** Chương đã xong → có dòng "Điểm chương: X / 100", bảo vật sáng, các mục không bấm được.
- **AC-C5.** Đường nhiệm vụ dọc dưới `md`, ngang từ `md`. Reduced-motion thì không có nhịp sáng.

## 3. Tasks

### T0: Icon

- **File:**
  - `src/components/icons/{Play,Pause,Rewind10,Restart,Lock,Clock}Icon.tsx`;
  - `src/components/icons/index.ts`;
  - `src/components/icons/types.ts` (nếu có union `IconName`);
  - test icon nếu pattern hiện có yêu cầu.
- Theo đúng pattern `IconBase` (vd `SparkleIcon.tsx`). Hình theo mockup.
- Không có Decision Log.

### T1: Domain và lưu trữ đồng hồ

- **File:**
  - `src/domain/progress.ts`;
  - `src/domain/stageClock.ts` (mới) và `stageClock.test.ts`;
  - `src/domain/progressActions.ts` và test;
  - `src/storage/progressSchema.ts` và test (mới nếu chưa có);
  - `src/storage/progressStore.ts` và `progressStore.test.ts`.
- Làm theo spec §4.1, §4.2, O10, O12. Đáp ứng AC-A1 đến AC-A6.
- Fixture dữ liệu cũ: dùng shape trong `e2e/helpers/progress.ts`.
- Cập nhật `progressStore.test.ts:45` (so sánh bằng `toEqual`).

### T2: Timer phía client và HUD

- **File:**
  - `src/features/clock/StageClockProvider.tsx`, `useStageTimer.ts`, `RaceClock.tsx` và test dom;
  - `src/app/Providers.tsx`;
  - `src/features/level/LevelPlayer.tsx` và test;
  - `src/features/gate/GateBoard.tsx` và test;
  - `src/features/shell/Hud.tsx` và test.
- Làm theo spec §4.3, O4, O5, O14, O15. Đáp ứng AC-A7, AC-A9 đến AC-A11, AC-A13.
- Test dùng fake timers; với `visibilitychange` thì mock `document.visibilityState`.

### T3: CSV và Decision Log D-52

- **File:**
  - `src/features/certificate/data.ts`, `data.test.ts`;
  - `docs/changelogs.html`.
- Làm theo spec §4.4 và O10. Đáp ứng AC-A12.
- D-52 tóm tắt cả mảng A (T1 đến T3).

### T4: Video và Decision Log D-53

- **File:**
  - `src/features/video/StoryVideo.tsx`, `ChapterVideo.tsx` và test;
  - `e2e/helpers/chapters.ts` (nếu selector cần sửa);
  - `docs/changelogs.html`.
- Làm theo spec §5, O11, O16. Đáp ứng AC-B1 đến AC-B7.
- Test sẽ vỡ và cần sửa:
  - `StoryVideo.test.tsx`: nhãn "Phát"/"Tạm dừng" và các chuỗi `START_TEXT`/`END_TEXT`;
  - `ChapterVideo.test.tsx`.

### T5: Bảng nhiệm vụ và Decision Log D-54

- **File:**
  - `src/features/shell/ChapterBrief.tsx`, `ChapterBrief.test.tsx`;
  - `src/domain/scoring.ts` (nếu cần hàm đọc điểm nhiệm vụ) và test;
  - `docs/changelogs.html`.
- Làm theo spec §6 và O7, O8. Đáp ứng AC-C1 đến AC-C5.
- Ảnh: `chapter.image`, `/images/hong-hong.webp`, dùng `next/image`.

### T6: E2E và kiểm chứng toàn bộ

- **File:** `e2e/*` (kịch bản mới).
- **Kịch bản e2e** (dùng `page.clock` nếu dùng được sau reload; nếu không thì đợi thật khoảng 7 giây):
  1. reload giữa nhiệm vụ (AC-A8);
  2. qua nhiệm vụ 1 → chơi lại → tua 60 giây → HUD không đổi;
  3. video kết thúc → end-card → vào nhiệm vụ.
- **Chạy:** `npm run test`, `npm run build`, `npm run test:e2e`. Golden path và guard phải xanh.

### Thứ tự và song song (tối đa 2 agent)

1. T0.
2. T1 song song với T4. Không đụng file chung, trừ `changelogs.html`: T4 ghi D-53 sau cùng, orchestrator gộp.
3. T2 song song với T5.
4. T3.
5. T6.

## 4. Kiểm tay (orchestrator, trước khi báo user)

Chụp ảnh bằng Playwright ở các cấu hình:
- 360px;
- 768px;
- 1280px;
- reduced-motion.

Kiểm thêm điều hướng bằng bàn phím trên màn video và bảng nhiệm vụ.

## 5. Thứ cắt nếu thiếu thời gian

Ưu tiên: A > C > B.

**Có thể hoãn:**
- tooltip đồng hồ;
- e2e reload (thay bằng test dom).

**Không được cắt:**
- default trong schema;
- giữ `elapsedMs` khi chơi lại;
- các cột CSV.
