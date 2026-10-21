# Heart Quest: đồng hồ thi đua, điều khiển video, bảng nhiệm vụ chương

> **Người thực thi:** Antigravity, đóng vai `.claude/agents/senior-dev.md`.
> **Người review:** Claude (orchestrator). Merge vào `main` chỉ khi Claude duyệt **và** user đồng ý.
>
> **Đọc hết các tài liệu sau trước khi sửa dòng code đầu tiên. Đọc từng chữ, không lướt:**
> 1. `AGENTS.md`;
> 2. spec `docs/specs/2026-10-21-race-clock-video-brief-design.md`, toàn bộ, đặc biệt §2 (user chốt) và §3 (O1–O16);
> 3. **mockup đã duyệt (nguồn sự thật về giao diện):** `docs/mockups/2026-10-21-race-clock-video-brief/mockup.html`. Mở bằng trình duyệt và bấm thử mọi nút chuyển trạng thái;
> 4. ảnh tham chiếu trong cùng thư mục (bảng §2.1 bên dưới);
> 5. file plan này.
>
> Bản online của mockup: https://claude.ai/artifact/PbbkqvreFYAdfXYEtP8BAx (cần đăng nhập tài khoản của user). Bản trong repo là bản sao y hệt; nếu không mở được link thì dùng bản trong repo.

## 0. Bài học từ đợt trước: vi phạm là trả lại toàn bộ task

Đợt K1–K8 bị trả lại vì:
- push `main` trước khi được review;
- bỏ qua bước duyệt ảnh;
- Decision Log ghi điều code không làm.

Lần này:
- **Không bao giờ** đụng `main`.
- **Bắt buộc** chụp ảnh so sánh với mockup (§5).
- Decision Log chỉ ghi điều code **thật sự** làm.
- Mỗi câu trong báo cáo "đã chạy / pass" phải kèm output thật.

## 1. Nhánh và PR

- Nhánh: `claude/blissful-cray-g8u807`. PR vào `main` đã mở sẵn; **không merge, không bật auto-merge, không đóng/mở lại**.

```bash
git fetch origin
git switch claude/blissful-cray-g8u807
git pull --ff-only origin claude/blissful-cray-g8u807
git config user.name    # phải ra: lcdkhoa
git config user.email   # phải ra: lcdkhoa@hotmail.com
npm ci
```

- Mỗi task: một commit, message dạng `feat(clock): …`, `feat(video): …`, `feat(brief): …`, `test(e2e): …`.
- Không `Co-Authored-By`, không "Generated with…".
- Sau khi cổng của task xanh: `git push origin claude/blissful-cray-g8u807`. Không force-push, không `--no-verify`.
- **Cấm tuyệt đối:**
  - `git push origin main`;
  - push khi đang đứng ở `main`;
  - merge, rebase hay reset `main`.
- Lỡ commit sai nhánh: **dừng**, ghi vào ledger, báo user. Không tự sửa bằng reset hay force-push.

## 2. Nguồn sự thật về giao diện

### 2.1 Ảnh tham chiếu

Thư mục `docs/mockups/2026-10-21-race-clock-video-brief/`. Có 8 trạng thái, mỗi trạng thái 2 bản: `desktop-` (1280px) và `mobile-` (375px).

| Ảnh | Trạng thái |
|---|---|
| `*-1-hud-running.png` | HUD, đồng hồ đang chạy |
| `*-1-hud-paused.png` | HUD, đồng hồ dừng |
| `*-2-video-before-end.png` | Video lần đầu, chưa xem xong |
| `*-2-video-ended.png` | Video vừa kết thúc: end-card hiện, ô dưới chỉ có chữ |
| `*-2-video-replay-after-end.png` | Đã bấm "Xem lại video": end-card ẩn, ô dưới có nút CTA |
| `*-3-brief-new.png` | Bảng nhiệm vụ, chưa qua nhiệm vụ nào |
| `*-3-brief-level1-done.png` | Đã qua nhiệm vụ 1 |
| `*-3-brief-chapter-cleared.png` | Đã xong chương |

- Mockup là trang HTML thuần. Điểm số trong mockup là **giả**; app lấy dữ liệu thật.
- Khung "trình duyệt" xám, các dòng chú thích và nút chuyển trạng thái ở đầu mỗi mục **không** phải là UI cần làm.
- App phải giống mockup về:
  - bố cục, thứ tự phần tử;
  - kích thước;
  - màu (qua token);
  - chữ, icon;
  - hành vi.
- Khác mockup ở đâu thì phải ghi lý do trong ledger.

### 2.2 Token màu: bắt buộc

Không viết hex hay `rgba(` literal trong component. Task T0 thêm các biến dưới đây vào `semanticCssVars()` trong `src/styles/semantic.ts`. Giá trị lấy từ ramp trong `brand.config.ts`, **không** gõ hex mới (trừ chuỗi rgb dưới đây, vốn là chính các shade đó).

| Biến mockup | Dùng trong app |
|---|---|
| `--linen` | `--lh-surface-page` (có sẵn) |
| `--linen-2` | `--lh-surface-raised` (có sẵn) |
| `--line` | `--lh-border-subtle` (có sẵn) |
| `--paper` | `--lh-surface-card` (có sẵn) |
| `--ink` / `--ink-2` | `--lh-text-primary` / `--lh-text-secondary` (có sẵn) |
| `--pine` | `--lh-action-primary` (có sẵn) |
| `--pine-soft`, viền `#B5D6C4` | **mới** `--lh-action-soft: primary[50]`, `--lh-action-soft-border: primary[200]` |
| `--blood` | `--lh-blood-red` (có sẵn) |
| `--blood-soft` | **mới** `--lh-blood-soft: accent[50]` |
| `#EFB4A0` (viền vòng nhiệm vụ hiện tại) | **mới** `--lh-blood-ring: accent[200]` |
| `#732715` (bóng 3D nút CTA) | **mới** `--lh-blood-shadow: accent[800]` |
| `#DD6A47` (đầu gradient thanh tiến độ) | **mới** `--lh-blood-bright: accent[400]` |
| `rgba(185,62,34,…)` (nhịp sáng) | **mới** `--lh-blood-rgb: "185,62,34"`, dùng `rgba(var(--lh-blood-rgb), .5)` |
| `--gold` | `--lh-relic-gold` (có sẵn) |
| `--gold-soft` / `--gold-d` | **mới** `--lh-relic-gold-soft: premium[50]`, `--lh-relic-gold-text: premium[700]` |
| `--leaf`, `#E9F6EE`, `#A8DCBE` | **mới** `--lh-quest-done: success[500]`, `--lh-quest-done-soft: success[50]`, `--lh-quest-done-ring: success[200]` |
| `#fff` trên ảnh/video | **mới** `--lh-on-media: neutral[0]` |
| `#F7D9CE` (eyebrow trên banner) | **mới** `--lh-on-media-eyebrow: accent[100]` |
| `rgba(255,255,255,.14)` / `.3` / `.7` / `.92` | **mới** `--lh-on-media-chip-bg`, `--lh-on-media-chip-border`, `--lh-on-media-outline`, `--lh-on-media-strong` (chuỗi `rgba(255,255,255,x)` đặt trong semantic.ts) |
| gradient banner (ngang và dọc) | **mới** `--lh-scrim-banner`, `--lh-scrim-banner-mobile`, dựng từ `primary[800]` = `17,56,40`, giữ đúng các stop trong mockup |
| radial gradient end-card | **mới** `--lh-scrim-endcard`, cùng nguồn `17,56,40` |
| `rgba(0,0,0,.35)` (bóng nút ▶ lớn) | `rgba(var(--lh-shadow-rgb), .35)` |

### 2.3 Kích thước và typography (giữ đúng)

**Font:**
- `var(--font-display)` (Baloo 2) cho: số đồng hồ, tiêu đề, CTA, tiêu đề end-card, số trong vòng nhiệm vụ.
- Còn lại dùng font body của theme.

**Đồng hồ HUD:**
- dạng pill;
- padding `4px 12px 4px 8px`, viền 1.5px;
- chữ display 800, 1rem, `tabular-nums`;
- icon đồng hồ 18px;
- chấm đỏ 7px, nhấp nháy `1s steps(2)`;
- trạng thái dừng: nền `--lh-surface-raised`, chữ `--lh-text-secondary`, chấm mờ, không nhấp nháy.

**Nút điều khiển video:**
- cao tối thiểu 44px, bo góc 12px;
- icon 18px, khoảng cách icon–chữ 8px;
- nút Phát/Tạm dừng dùng kiểu primary của `ModernButton`; hai nút còn lại kiểu secondary.

**Nút CTA đỏ** (dùng chung cho video và bảng nhiệm vụ). Làm một biến thể hoặc `sx` dùng chung, không copy hai lần:
- cao tối thiểu 52px, padding ngang 24px;
- display 800, 1.05rem, `white-space: nowrap`;
- nền `--lh-blood-red`;
- bóng `0 6px 0 var(--lh-blood-shadow)`, `translateY(-3px)`;
- hover: `-1px` / `0 4px 0`; active: `2px` / `0 1px 0`;
- tắt transition khi reduced-motion.

**Nút ▶ lớn:**
- tròn 76px, nền `--lh-on-media-strong`, icon 34px màu đỏ;
- căn giữa khung video.

**Thanh tiến độ:**
- cao 10px, bo 6px;
- nền `--lh-surface-raised`;
- gradient từ `--lh-blood-red` sang `--lh-blood-bright`.

**Ô CTA dưới thanh điều khiển:**
- cao tối thiểu 76px, bo 12px;
- trạng thái khóa: viền đứt 1px, nền `--lh-surface-page`;
- trạng thái mở: nền `--lh-action-soft`, viền `--lh-action-soft-border`.

**End-card** (`position: absolute; inset: 0`):
- huy hiệu: nền vàng, chữ hoa 0.72rem;
- tiêu đề: display 800, `clamp(1.1rem, 3.4vw, 1.7rem)`;
- hàng nút có gap 10px;
- nút "Xem lại video" viền `--lh-on-media-outline`;
- **dưới `sm`:** theo spec §5 (chỉ CTA thu gọn 44px ở giữa, nút icon 40×40 ở góc trên phải).

**Banner bảng nhiệm vụ:**
- cao tối thiểu 200px, bo 20px, viền 2px vàng;
- chữ trong vùng có padding 22px, rộng tối đa 560px;
- tiêu đề `clamp(1.8rem, 5vw, 2.8rem)`;
- chip: pill, chữ 0.78rem.

**Hồng Hồng và bong bóng thoại:**
- avatar tròn 64px, viền 2px đỏ, nền `--lh-blood-soft`;
- bong bóng: bo 16px, có đuôi xoay 45° bên trái.

**Khung đường nhiệm vụ:**
- bo 20px;
- vòng tròn 68px, viền 3px, số display 1.6rem;
- nét đứt 4px màu `--lh-border-subtle`, chạy giữa tâm vòng đầu và vòng cuối;
- nhãn trạng thái dạng pill, chữ 0.75rem;
- nhịp sáng: `box-shadow` lan 0 → 14px trong 1.8s, lặp vô hạn, tắt khi reduced-motion.

**Breakpoint:**
- đường nhiệm vụ: ngang từ `sm`, dọc dưới `sm`;
- CTA rộng 100% dưới `sm`.

### 2.4 Icon

Đường SVG copy nguyên từ `mockup.html`:
- `PlayIcon`, `PauseIcon` (path và rect trong hàm `PLAY`/`PAUSE` của script);
- `Rewind10Icon` (vòng cung có chữ "10");
- `RestartIcon` (tam giác và vạch, nút "Xem lại từ đầu");
- `ReplayIcon` (vòng cung, nút "Xem lại video");
- `LockIcon`;
- `CheckIcon` (dấu ✓ trong vòng nhiệm vụ);
- `ClockIcon`.

Làm theo pattern `IconBase` (`SparkleIcon.tsx`). Thêm vào `IconName` nếu union đó liệt kê mọi icon.

## 3. Luật cứng

1. **Phạm vi file.** Chỉ sửa và stage các file liệt kê trong task. Cần thêm file thì dừng và hỏi.
   - Chỉ chạy `npx prettier --write <các file đã sửa>`. Không format toàn repo.
   - Không commit khối `nextjs-agent-rules` mà `next dev` tự chèn vào `AGENTS.md`.
2. **Không đổi:**
   - điểm, đáp án, `max`, câu chữ trong `src/content/*` và mọi `content.ts`;
   - `src/games/*`;
   - route, guard (`progression.ts`);
   - `draw.ts`, `pdf.ts`, `package.json`.
3. **Màu:** chỉ dùng token (§2.2).
4. **Chuyển động:** mọi animation và transition tắt khi `prefers-reduced-motion`.
5. **Chữ UI:** tiếng Việt có dấu đầy đủ, NFC, đúng từng ký tự như spec và mockup.
6. **Decision Log.** Mỗi mảng một entry, ID cố định:
   - **D-52:** mảng A, ghi ở T3;
   - **D-53:** mảng B, ghi ở T4;
   - **D-54:** mảng C, ghi ở T5.
   - Thêm ngay trước `];` của `DECISIONS` trong `docs/changelogs.html`. Tag phải nằm trong `TAG_ORDER`.
   - Viết sau khi code xong, đối chiếu lại diff.
7. **Không bịa.** API của MUI, React, Next, zod, Playwright chưa chắc thì đọc `node_modules/` (vd `node_modules/next/dist/docs/`) hoặc tài liệu chính thức.
8. **Mơ hồ thì dừng.** Spec, plan và mockup im lặng hoặc mâu thuẫn ở đâu thì ghi câu hỏi vào ledger và dừng task đó. Thứ tự ưu tiên khi mâu thuẫn: spec §2 > spec §3 > plan > mockup.
9. **Ledger:** `.superpowers/sdd/2026-10-21-race-clock/progress.md`. Mỗi task ghi:
   - commit hash;
   - danh sách file;
   - **đuôi output thật** của từng lệnh kiểm chứng;
   - chỗ khác mockup và lý do;
   - câu hỏi mở.

**Cổng của mỗi task**, chạy theo thứ tự, dừng ở lệnh đỏ đầu tiên và sửa root cause:
1. `npm run lint`;
2. `npm run typecheck`;
3. `npm run format:check`;
4. `npx vitest run <các file test của task>`.

## 4. Tiêu chí chấp nhận

### A. Đồng hồ thi đua
- **AC-A1.** JSON đúng shape cũ (thiếu mọi field mới) → `parseProgress` không trả `null`; điểm và `levels` giữ nguyên; field mới nhận 0 hoặc `{}`.
- **AC-A2.** Cộng giờ T rồi hoàn thành lần đầu → `elapsedMs = T`, `pendingMs[n]` bị xoá.
- **AC-A3.** Chơi lại được điểm cao hơn → `raw` đổi, `elapsedMs` giữ nguyên.
- **AC-A4.** Stage đã khóa, hoặc `to <= start` → trả về đúng `p` (cùng identity); store không `save`.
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
- **AC-B3.** Thời gian `mm:ss / mm:ss`; trước khi có metadata dùng `durationLabel`. Header không còn nhãn thời lượng.
- **AC-B4.** Video kết thúc → end-card hiện, focus vào CTA, status báo "Đã mở khóa nhiệm vụ!", `onEnded` gọi một lần.
- **AC-B5.** Bấm "Xem lại video" → end-card ẩn, nút CTA xuất hiện ở ô dưới. **Tại mọi thời điểm chỉ có một nút "BƯỚC VÀO NHIỆM VỤ" trong DOM.**
- **AC-B6.** Trước khi xem hết, ô CTA chỉ là gợi ý có ổ khóa, không phải nút, và cao tối thiểu 76px.
- **AC-B7.** Chế độ xem lại không đổi.
- **AC-B8.** Ở 320px và 375px, end-card không tràn khỏi khung video.

### C. Bảng nhiệm vụ
- **AC-C1.** Banner có heading tên chương và 3 chip: "`levels.length` nhiệm vụ", "Điểm chương tối đa: 100", "Bảo vật: `relicSymbol` `mapRelicName`".
- **AC-C2.** Mỗi mục có đúng một trạng thái; aria-label đúng mẫu; mục đã qua có nhãn `✓ raw/max điểm`.
- **AC-C3.** CTA có đúng 3 biến thể và điều hướng tới `/<slug>/nhiem-vu-<next>`.
- **AC-C4.** Chương đã xong → có dòng "Điểm chương: X / 100", bảo vật sáng với nhãn "Đã nhận", các mục không bấm được.
- **AC-C5.** Đường nhiệm vụ dọc dưới `sm`, ngang từ `sm`. Reduced-motion thì không có nhịp sáng.

## 5. Cổng ảnh (bắt buộc, không được bỏ)

**Script:** `e2e/visual/capture.spec.ts`. Script này **không** chạy trong `npm run test:e2e` mặc định; đánh dấu bằng `test.skip(!process.env.CAPTURE)` và chạy bằng `CAPTURE=1 npx playwright test e2e/visual`.

**Cách dựng trạng thái:**
- seed `localStorage` bằng helper `e2e/helpers/progress.ts`;
- dựng đúng 8 trạng thái ở §2.1, với `reducedMotion: 'reduce'`;
- chụp ở 1280×900 và 375×900;
- lưu vào `docs/mockups/2026-10-21-race-clock-video-brief/actual/` cùng tên file với ảnh tham chiếu.

**Video:** dispatch `ended` giống `e2e/helpers/chapters.ts`.

**Đồng hồ:** chụp ở nhiệm vụ chưa qua cho trạng thái running, và ở bản đồ cho trạng thái paused.

**Sau T5:** chạy script, commit ảnh `actual/`, push, rồi **DỪNG**. Báo user: "Đã xong T0–T5, chờ Claude duyệt ảnh". Không làm T6 trước khi được duyệt.

## 6. Tasks

### T0: Icon và token

- **File:**
  - `src/components/icons/{Play,Pause,Rewind10,Restart,Replay,Lock,Check,Clock}Icon.tsx`;
  - `src/components/icons/index.ts`, `types.ts`;
  - `src/styles/semantic.ts`, `src/styles/theme.test.ts` (nếu test liệt kê biến).
- **Việc:**
  - [ ] Thêm icon theo §2.4.
  - [ ] Thêm token theo §2.2.
  - [ ] Test: mỗi icon render `aria-hidden` khi không có `title`.
- **Không** có Decision Log.

### T1: Domain và lưu trữ đồng hồ

- **File:**
  - `src/domain/progress.ts`;
  - `src/domain/stageClock.ts` (mới) và `stageClock.test.ts`;
  - `src/domain/progressActions.ts` và `progressActions.test.ts`;
  - `src/storage/progressSchema.ts` và `progressSchema.test.ts` (mới);
  - `src/storage/progressStore.ts` và `progressStore.test.ts`.
- **Việc:**
  - [ ] Làm theo spec §4.1, §4.2, O10, O12.
  - [ ] Đáp ứng AC-A1 đến AC-A6.
  - [ ] Fixture dữ liệu cũ dùng shape trong `e2e/helpers/progress.ts`.
  - [ ] Test biên cho `formatClock`/`formatHms`: 0, 59 999 ms, 3 599 999 ms, 3 600 000 ms, trên 10 giờ.
  - [ ] Cập nhật `progressStore.test.ts:45`.

### T2: Timer phía client và HUD

- **File:**
  - `src/features/clock/StageClockProvider.tsx`, `useStageTimer.ts`, `RaceClock.tsx` và test `.test.tsx`;
  - `src/app/Providers.tsx`;
  - `src/features/level/LevelPlayer.tsx` và test;
  - `src/features/gate/GateBoard.tsx` và test;
  - `src/features/shell/Hud.tsx` và test.
- **Việc:**
  - [ ] Làm theo spec §4.3, O4, O5, O14, O15. Giao diện đồng hồ giống `*-1-hud-*.png`.
  - [ ] Đáp ứng AC-A7, AC-A9 đến AC-A11, AC-A13.
  - [ ] Test dùng fake timers; với `visibilitychange` thì mock `document.visibilityState`.

### T3: CSV và Decision Log D-52

- **File:** `src/features/certificate/data.ts`, `data.test.ts`, `docs/changelogs.html`.
- **Việc:**
  - [ ] Làm theo spec §4.4 và O10. Đáp ứng AC-A12.
  - [ ] Cập nhật `data.test.ts:57,74`.
  - [ ] D-52 tóm tắt mảng A (T1–T3).

### T4: Video và Decision Log D-53

- **File:**
  - `src/features/video/StoryVideo.tsx`, `ChapterVideo.tsx`, `StoryVideo.test.tsx`, `ChapterVideo.test.tsx`;
  - `e2e/helpers/chapters.ts` (chỉ khi selector cần sửa);
  - `docs/changelogs.html`.
- **Việc:**
  - [ ] Làm theo spec §5, O11, O16, AC-B1 đến AC-B8. Giao diện giống `*-2-video-*.png`.
  - [ ] Sửa các test sẽ vỡ: nhãn "Phát"/"Tạm dừng", `START_TEXT`/`END_TEXT`.
  - [ ] Thêm test: chỉ một nút CTA trong DOM ở cả hai trạng thái (vừa kết thúc; đã bấm Xem lại video).

### T5: Bảng nhiệm vụ và Decision Log D-54

- **File:**
  - `src/features/shell/ChapterBrief.tsx`, `ChapterBrief.test.tsx`;
  - `src/domain/scoring.ts` và `scoring.test.ts` (chỉ khi cần hàm đọc điểm nhiệm vụ);
  - `docs/changelogs.html`.
- **Việc:**
  - [ ] Làm theo spec §6, O7, O8, AC-C1 đến AC-C5. Giao diện giống `*-3-brief-*.png`.
  - [ ] Ảnh: dùng `chapter.image` và `/images/hong-hong.webp` qua `next/image`.
  - [ ] Sửa `ChapterBrief.test.tsx:11-12`.
- **Sau T5:** thực hiện §5 rồi **DỪNG**.

### T6: E2E và kiểm chứng toàn bộ (chỉ sau khi Claude duyệt ảnh)

- **File:** `e2e/race-clock.spec.ts` (mới); `e2e/helpers/*` nếu cần.
- **Kịch bản** (dùng `page.clock` nếu còn hiệu lực sau reload; nếu không thì đợi thật khoảng 7 giây):
  1. reload giữa nhiệm vụ (AC-A8);
  2. qua nhiệm vụ 1 → chơi lại → tua 60 giây → HUD không đổi;
  3. video kết thúc → end-card → vào nhiệm vụ.
- **Chạy:** `npm run test`, `npm run build`, `npm run test:e2e`. Golden path và guard phải xanh.
- Dán ledger vào mô tả PR (thêm vào cuối, không xoá phần đã có).

### Thứ tự

Antigravity làm **tuần tự**:

T0 → T1 → T2 → T3 → T4 → T5 → (cổng ảnh, dừng) → T6.

## 7. Thứ cắt nếu thiếu thời gian

Ưu tiên: A > C > B.

**Có thể hoãn:**
- tooltip đồng hồ;
- e2e reload (thay bằng test dom).

**Không được cắt:**
- default trong schema;
- giữ `elapsedMs` khi chơi lại;
- các cột CSV;
- cổng ảnh.
