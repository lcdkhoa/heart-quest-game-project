# Heart Quest: đồng hồ thi đua, điều khiển video, bảng nhiệm vụ chương (2026-10-21)

**Trạng thái:** user duyệt 2026-10-21.
**Nguồn:**
- đề xuất của giáo viên (đồng hồ để phân thắng thua khi bằng điểm);
- user duyệt mockup UI: https://claude.ai/artifact/PbbkqvreFYAdfXYEtP8BAx (bản v2, khớp spec). Bản sao trong repo: `docs/mockups/2026-10-21-race-clock-video-brief/mockup.html` kèm ảnh tham chiếu `desktop-*.png` (1280px) và `mobile-*.png` (375px);
- phân tích 4 vai SA, BA, PM, QA trên HEAD `3657393`.

**Plan thực thi:** `docs/plans/2026-10-21-race-clock-video-brief.md`.

## 1. Mục tiêu và phạm vi

| # | Việc |
|---|---|
| A | Đồng hồ thi đua trên HUD, cạnh chip điểm. Ghi thời gian vào CSV (không ghi vào giấy chứng nhận). |
| B | Màn video lần xem đầu: các nút có icon, nút ▶ lớn, hiển thị thời gian, end-card phủ video chứa nút "Bước vào nhiệm vụ", ô CTA cố định dưới thanh điều khiển. |
| C | Màn giới thiệu nhiệm vụ của chương thành bảng nhiệm vụ kiểu game: banner, Hồng Hồng nói lời giới thiệu, đường nhiệm vụ có trạng thái và điểm, bảo vật ở cuối đường. |

**Không làm:**
- bảng xếp hạng trong app (giáo viên xếp bằng CSV);
- thời gian trên giấy chứng nhận (PDF, canvas);
- đổi điểm, đáp án, `max`, nội dung học thuật;
- đổi route, guard, thứ tự mở khóa;
- migrate dữ liệu cũ;
- đổi điều khiển video ở chế độ xem lại (D-09 giữ nguyên).

## 2. Quyết định đã chốt với user (2026-10-21)

| # | Chủ đề | Quyết định |
|---|---|---|
| U1 | Phạm vi tính giờ | Chỉ khi đang ở trong một **nhiệm vụ chưa hoàn thành** (`/<chương>/nhiem-vu-n`) và ở **Cửa ải cuối** chưa giải. Không tính video, bản đồ, brief, phần thưởng, kho báu, giấy chứng nhận. |
| U2 | Chuyển tab / ẩn trang | **Không dừng.** |
| U3 | Chơi lại nhiệm vụ đã qua | **Không cộng giờ.** Giờ của nhiệm vụ chốt khi hoàn thành lần đầu. |
| U4 | Nơi ghi thời gian | Chỉ CSV, không ghi giấy chứng nhận. |
| U5 | Bảng nhiệm vụ | Hiện điểm từng nhiệm vụ đã qua, dạng điểm thô `raw/max` (vd `38/40`). |
| U6 | Dữ liệu cũ thiếu giờ | Bỏ qua: coi là 0, không có xử lý riêng. Chưa có lớp nào chơi thật. |
| U7 | Treo máy | **Không có trần.** Rời máy bao lâu vẫn tính. |
| U8 | Cột CSV | Tổng thời gian (giây và `h:mm:ss`) **và** thời gian từng chương, thời gian cửa ải cuối. |

## 3. Quyết định mặc định của orchestrator

User có thể đổi bất kỳ dòng nào khi duyệt spec.

| # | Chủ đề | Mặc định |
|---|---|---|
| O1 | Lượt bỏ dở | Thời gian ở route nhiệm vụ chưa qua luôn được cộng dồn, kể cả khi bấm "Chơi lại nhiệm vụ", thoát giữa chừng, reload. |
| O2 | Nhiều tab | Mỗi mili-giây thực chỉ được tính một lần (mốc `clockCoveredUntil`). Không chặn tab thứ hai. |
| O3 | Checkpoint | Ghi `localStorage` mỗi 5 giây, và khi `visibilitychange`, `pagehide`, unmount. Crash hoặc bị hệ điều hành kill chỉ mất tối đa khoảng 5 giây (tính thiếu, không tính thừa). |
| O4 | HUD hiển thị | Đồng hồ hiện khi đã có người chơi. Tổng = giờ đã chốt + giờ đang dở + đoạn đang chạy. Chạy khi ở route mặt trận, dừng ở mọi màn khác. |
| O5 | Định dạng | Dưới 1 giờ `mm:ss`, từ 1 giờ `h:mm:ss`. Làm tròn xuống theo giây. |
| O6 | Video xem lại | Giữ nguyên: điều khiển mặc định, CTA có ngay từ đầu, không end-card. |
| O7 | Brief khi chương đã xong | CTA "⚡ CHƠI LẠI THỬ THÁCH 1". Các nút trên đường nhiệm vụ không bấm được. |
| O8 | Thuật ngữ | UI dùng "nhiệm vụ" cho level (khớp `LevelShell` "NHIỆM VỤ n / total" và bản đồ). CTA giữ "VƯỢT THỬ THÁCH". CSV giữ cách gọi cũ "Chặng n" = chương, nên cột mới là "Thời gian chặng n (giây)". |
| O9 | Điện thoại | HUD vẫn `static` trên điện thoại như hiện tại. Không thêm đồng hồ thứ hai. |
| O10 | CSV gồm giờ đang dở | Có: tổng = giờ đã chốt + `pendingMs` + `gatePendingMs`. Thực tế lúc xuất CSV mọi thứ đã xong nên pending = 0. |
| O11 | Nút trùng tên | Nút "BƯỚC VÀO NHIỆM VỤ" chỉ có **một** bản trên màn hình tại mỗi thời điểm: khi end-card hiện thì ô dưới chỉ có chữ; khi end-card ẩn (sau "Xem lại video") thì ô dưới có nút. Nút trên end-card tên "Xem lại video" để không trùng "Xem lại từ đầu". Ký tự "⚡" bọc `aria-hidden`. |
| O12 | Đồng hồ máy chỉnh tới tương lai rồi chỉnh lại | Nếu `clockCoveredUntil > to` thì bỏ qua mốc đó: `start = fromMs`, đặt `clockCoveredUntil = to`. |
| O13 | Hệ điều hành kill tab đang ẩn | Chấp nhận mất đoạn từ lúc ẩn (tính thiếu). Ghi chú cho user, không xử lý thêm. |
| O14 | Cửa ải | Giờ dừng đúng lúc `solveGate` được dispatch (`GateBoard.tsx:66-69`). |
| O15 | Tooltip trên cảm ứng | MUI `Tooltip` với `enterTouchDelay={0}`. |
| O16 | Thời gian video | mp4: sự kiện `timeupdate` sẵn có; YouTube: vòng poll 500 ms sẵn có. Không thêm API mới vào `PlayerAdapter`. |

## 4. A: Đồng hồ thi đua

### 4.1 Dữ liệu (`src/domain/progress.ts`)

```ts
interface LevelResult { …; elapsedMs: number }               // chốt khi hoàn thành lần đầu
interface ChapterProgress { …; pendingMs: Partial<Record<number, number>> } // nhiệm vụ chưa qua: giờ đã cộng dồn
interface Progress {
  …;
  gateElapsedMs: number;     // chốt khi solveGate
  gatePendingMs: number;
  clockCoveredUntil: number; // epoch ms: mốc cao nhất đã được tính giờ (O2)
}
```

**Schema zod (`src/storage/progressSchema.ts`).** Mọi field mới phải có `.default(...)`:
- `elapsedMs` mặc định 0 (U6);
- `pendingMs` mặc định `{}`;
- `gateElapsedMs`, `gatePendingMs`, `clockCoveredUntil` mặc định 0.

Bắt buộc: thiếu default thì `parseProgress` trả `null`, và **toàn bộ tiến độ của học sinh bị xoá** (`progressStore.ts:66`). Phải có test dùng JSON đúng shape cũ, kiểm tra tiến độ giữ nguyên.

### 4.2 Reducer thuần

Đặt trong `src/domain/stageClock.ts`, `now` truyền vào như các reducer khác.

- `type StageKey = { kind: "level"; chapter: ChapterSlug; level: number } | { kind: "gate" }`.
- `isStageLocked(p, stage)`: trả `true` khi `levels[n] !== undefined` hoặc `gateSolvedAt !== null`.
- `accrueStageTime(p, stage, fromMs, now)`:
  - `to = Date.parse(now)`, `start = max(fromMs, p.clockCoveredUntil)`;
  - nếu stage đã khóa hoặc `to <= start` thì trả về đúng `p` (giữ identity để store không ghi);
  - ngược lại cộng `to − start` vào pending của stage và đặt `clockCoveredUntil = to`.
- **Chốt giờ:**
  - `recordLevel` lần đầu: `elapsedMs = pendingMs[level] ?? 0`, xoá `pendingMs[level]`.
  - `recordLevel` chơi lại có điểm cao hơn: **giữ `elapsedMs` cũ**. Hiện `progressActions.ts:31-32` thay cả object, nên phải sửa.
  - `solveGate`: `gateElapsedMs = gatePendingMs`, `gatePendingMs = 0`.
- **Action store:**
  - `{ type: "accrueStageTime", stage, fromMs }`.
  - `recordLevel` và `solveGate` nhận thêm `fromMs?`. Khi có, store chạy `accrueStageTime` rồi mới chốt, trong cùng một lần reduce, để không mất đoạn cuối giữa checkpoint gần nhất và lúc hoàn thành.
- **Hàm đọc:** `chapterElapsedMs(p, slug)`, `gateElapsedTotalMs(p)`, `totalElapsedMs(p, live, nowMs)`, `formatClock(ms)` cho HUD, `formatHms(ms)` luôn có giờ cho CSV.

### 4.3 Đếm giờ phía client (`src/features/clock/`)

- **`StageClockProvider`** đặt trong `Providers.tsx`, dưới `ProgressProvider`. Giữ state không persist `live: { stage, sliceFrom } | null`.
- **`useStageTimer(stage, running)`** gọi trong `LevelPlayer` và `GateBoard`. Hai component này nằm sau `RouteGuard`, nên route bị chặn không bao giờ được tính giờ.
  - `LevelPlayer`: `running = !completed && !isStageLocked(...)`.
  - `GateBoard`: `running = !alreadySolved && chưa giải`.
  - Khi `running`, mount đặt `sliceFrom = Date.now()`.
  - Mỗi 5 giây, và khi `visibilitychange` (cả hidden lẫn visible), `pagehide`, unmount: dispatch `accrueStageTime(stage, sliceFrom)` rồi đặt `sliceFrom = now`.
  - Khi hoàn thành, `LevelPlayer` truyền `fromMs: sliceFrom` vào `recordLevel`. `GateBoard` làm tương tự với `solveGate`.
  - **Đổi người chơi giữa chừng** (đổi tên từ Hồ sơ sẽ reset tiến độ): khi `player.name` đã chuẩn hoá đổi, đặt lại `sliceFrom = Date.now()`. Như vậy đoạn giờ của người cũ không bị ghi vào hồ sơ mới.
- **`RaceClock`** trong `Hud.tsx`, đặt ngay sau chip điểm. Chỉ đọc store và `live`.
  - Tick bằng `setInterval(1000)` chỉ khi `live !== null`. Tick không ghi storage.
  - Render đầu (server và client) hiện `--:--`, không gọi `Date.now()` trong render.
  - Giao diện theo mockup: nền vàng rơm, viền vàng, chấm đỏ nhấp nháy khi chạy; nền xám khi dừng. Tắt nhấp nháy khi `prefers-reduced-motion`.
  - Màu chỉ lấy từ `var(--lh-*)` hoặc theme. Số dùng `font-variant-numeric: tabular-nums`.
  - **a11y:** `role="timer"`, `aria-label="Đồng hồ thi đua"`. Trạng thái "đang chạy"/"đang dừng" nằm trong text ẩn, chỉ đổi khi trạng thái đổi. Không có `aria-live` theo từng giây.
  - Tooltip: "Đồng hồ chỉ chạy khi bạn làm nhiệm vụ lần đầu và ở Cửa ải cuối. Bằng điểm thì bạn nào ít thời gian hơn sẽ xếp trên."

### 4.4 CSV (`src/features/certificate/data.ts`)

Chèn ngay sau "Tổng điểm":

| Cột | Giá trị |
|---|---|
| `Tổng thời gian (giây)` | `Math.floor(totalMs / 1000)`, kiểu số. Cột dùng để sắp xếp. |
| `Tổng thời gian` | `h:mm:ss`, luôn có giờ (vd `0:12:34`), để Excel hiểu đúng là thời lượng. |

Nối cuối hàng:
- `Thời gian chặng 1 (giây)`, `Thời gian chặng 2 (giây)`, `Thời gian chặng 3 (giây)` (O8: chặng = chương);
- `Thời gian cửa ải cuối (giây)`.

Không đổi `certificateData`, `draw.ts`, `pdf.ts`.

## 5. B: Màn video (chỉ lần xem đầu)

File: `src/features/video/StoryVideo.tsx`, `ChapterVideo.tsx`, icon mới trong `src/components/icons/`.

- **Icon mới** theo pattern `IconBase` hiện có: `PlayIcon`, `PauseIcon`, `Rewind10Icon`, `RestartIcon`, `LockIcon`, `ClockIcon`.
- **Nút điều khiển:**
  - Phát/Tạm dừng có icon ▶/❚❚, `aria-label` "Phát video"/"Tạm dừng video", icon `aria-hidden`.
  - "Lùi 10 giây" và "Xem lại từ đầu" có icon.
- **Nút ▶ lớn** giữa video, chỉ hiện trước lần phát đầu tiên. Nhãn: "Phát video câu chuyện của Hồng Hồng".
- **Thời gian** `mm:ss / mm:ss` ở cuối hàng nút.
  - Tổng thời lượng lấy từ adapter; khi chưa có metadata thì dùng `chapter.durationLabel`.
  - Bỏ nhãn thời lượng ở header của `ChapterVideo` (đã chuyển xuống hàng nút).
- **End-card** phủ lên video khi video kết thúc (thay cho khung trắng hiện tại):
  - huy hiệu "✓ Đã xem hết câu chuyện";
  - tiêu đề "Nhiệm vụ của Hồng Hồng đang chờ bạn!";
  - nút "⚡ BƯỚC VÀO NHIỆM VỤ" và "Xem lại video";
  - khi xuất hiện, focus chuyển vào nút CTA;
  - bấm "Xem lại video" thì end-card ẩn và video phát lại từ đầu. Mode vẫn là `first`; nút CTA chuyển xuống ô dưới (O11).
  - **dưới `sm` (điện thoại):** ẩn huy hiệu và tiêu đề; chỉ còn nút CTA thu gọn (cao 44px) ở giữa và nút "Xem lại video" dạng chỉ-icon (40×40, `aria-label="Xem lại video"`) ở góc trên phải. Không được tràn khỏi khung video ở bề rộng 320px.
- **Ô CTA cố định** ngay dưới hàng nút, giữ chỗ để bố cục không nhảy:
  - trước khi xem xong: gợi ý có ổ khóa "Xem hết video để mở khóa nhiệm vụ của chương." (không phải nút);
  - sau khi xem xong: "✓ Bạn đã xem xong câu chuyện."; nút "⚡ BƯỚC VÀO NHIỆM VỤ" (rộng toàn màn hình trên điện thoại) chỉ có ở ô này khi end-card đang ẩn (O11);
  - chiều cao tối thiểu cố định (bằng chiều cao khi có nút) để bố cục không nhảy.
- **`START_TEXT`/`END_TEXT`** thay bằng ô CTA. Vùng `role="status"` báo "Đã mở khóa nhiệm vụ!" khi video kết thúc.
- **Nút CTA** đi qua `ModernButton`, kiểu nổi bật màu đỏ son theo mockup. Màu lấy từ token.
- **Không đổi:** logic `mode`, chặn tua, adapter, `markVideoWatched`, D-09, D-11.

## 6. C: Bảng nhiệm vụ của chương (`src/features/shell/ChapterBrief.tsx`)

- **Banner:** ảnh chương làm nền, phủ gradient từ token, viền vàng. Trên banner có `theme`, `name` (heading) và các chip:
  - "`levels.length` nhiệm vụ";
  - "Điểm chương tối đa: 100";
  - "Bảo vật: `relicSymbol` `mapRelicName`".
- **Hồng Hồng** (`/images/hong-hong.webp`) cùng bong bóng thoại chứa `chapter.intro`.
- **Đường nhiệm vụ** (`<ol>`):
  - Ngang từ breakpoint `sm` (600px) trở lên, dọc dưới `sm`, nối bằng nét đứt.
  - Mỗi nhiệm vụ có một trong ba trạng thái:
    - **đã qua:** xanh, dấu ✓, nhãn `raw/max` lấy từ `levels[n]`;
    - **hiện tại** (`firstUnpassedLevel`): đỏ, nhịp sáng (tắt khi reduced-motion), nhãn "Sẵn sàng";
    - **chưa mở:** xám, ổ khóa, nhãn "Chưa mở".
  - Nút cuối đường là bảo vật: mờ khi `clearedAt === null`, sáng khi đã nhận.
  - `aria-label` từng mục, ví dụ "Nhiệm vụ 1: Giải mã tế bào, đã hoàn thành, 38 trên 40 điểm".
- **Tiêu đề khung:** "Bản đồ nhiệm vụ" kèm "x / n nhiệm vụ hoàn thành".
- **Khi chương đã xong:** thêm dòng "Điểm chương: X / 100" (lấy từ `chapterScore`).
- **CTA:**
  - chưa qua nhiệm vụ nào: "⚡ VƯỢT THỬ THÁCH 1";
  - đang dở: "⚡ TIẾP TỤC: THỬ THÁCH n";
  - đã xong chương: "⚡ CHƠI LẠI THỬ THÁCH 1".
  - Điều hướng giữ nguyên: tới `/<slug>/nhiem-vu-<next>`.
- **Dòng gợi ý dưới CTA:** "Mỗi nhiệm vụ hoàn thành đưa bạn gần hơn tới bảo vật. Đồng hồ thi đua chạy khi bạn vào nhiệm vụ."

## 7. Rủi ro

| Rủi ro | Biện pháp |
|---|---|
| Schema thiếu default làm xoá tiến độ | §4.1, test dữ liệu cũ |
| `recordLevel` chơi lại ghi đè giờ đã chốt | §4.2, test |
| `pagehide` dispatch async có thể không kịp | Flush chính ở `visibilitychange→hidden`; test reload trong e2e |
| Ghi mỗi 5 giây làm tab khác reload | Chấp nhận. `rev` đã chặn race. |
| Đồng hồ máy bị chỉnh lùi | `to <= start` thì không cộng (§4.2) |
| Tab bản JS cũ strip field mới | Chỉ xảy ra trong lúc chuyển giao deploy; chấp nhận |

Schema: mọi số mới là `z.number().int().nonnegative()`; key của `pendingMs` phải là chuỗi số.

## 8. Tiêu chí chấp nhận và kế hoạch test

Do QA soạn: xem plan §2 và §3.
