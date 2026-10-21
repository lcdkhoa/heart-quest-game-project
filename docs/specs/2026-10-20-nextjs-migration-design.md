# Spec: Chuyển Heart Quest (Hồng Hồng phiêu lưu kí) sang Next.js

- **Trạng thái:** ĐÃ DUYỆT (user, 2026-10-20).
- **Ngày:** 2026-10-20
- **Nguồn:** tổng hợp từ 4 vai SA / PM / BA / QA (Opus 5.5) + các quyết định D-01..D-09 trong `docs/changelogs.html`.
- **Quy ước:** `idx` = `_baseline/index.html`, `g1/g2/g3` = `_baseline/games/game1/2/3.html`. "CHƯA XÁC MINH" = cần spike/kiểm chứng trước khi code.

---

## 1. Mục đích

Viết lại web game học Sinh học (KHTN 8) "Heart Quest / Hồng Hồng phiêu lưu kí" từ HTML tĩnh (shell SPA + 3 game trong iframe) thành ứng dụng Next.js, mỗi màn là một route, 3 game là React component, giao diện theo design system Ngôi Nhà Nhỏ, chạy offline (PWA), deploy Vercel và giữ khả năng chuyển sang Oracle/Azure/AWS. Chuẩn bị sẵn ranh giới để thêm backend (đăng nhập, lưu điểm) sau.

## 2. Goals / Non-goals / Anti-goals

**Goals**
- Toàn bộ luồng: chào mừng → bản đồ → video → giới thiệu nhiệm vụ → các level → phần thưởng → cửa ải cuối → kho báu → giấy chứng nhận.
- Giữ nguyên nội dung Sinh học, đáp án, thang điểm (trừ thay đổi đã được user duyệt ở mục 9).
- Route slug tiếng Việt không dấu, mỗi level một route, có guard.
- Video lai (D-09), mp4 khi offline.
- Lưu trữ qua interface, hiện tại `localStorage`, schema mới.
- Giấy chứng nhận PDF dựng từ canvas, phong cách cuộn giấy da.
- Dùng tốt trên mobile/tablet, bàn phím, `prefers-reduced-motion`.

**Non-goals (đợt này)**
- Backend, đăng nhập, đồng bộ điểm, dashboard giáo viên, analytics chi tiết.
- i18n, migrate dữ liệu baseline, version schema.
- Thêm game/level/câu hỏi mới; sửa nội dung học thuật khi chưa có người duyệt.
- Chống gian lận nghiêm túc.

**Anti-goals**
- Không iframe, không nhúng lại HTML cũ.
- Không dùng tính năng chỉ có trên Vercel (KV, Edge Config, Blob, image optimization trả phí).
- Không tự "sửa" hành vi/bug baseline khi user chưa quyết.

## 3. Quyết định đã chốt

Xem D-01..D-09 trong `docs/changelogs.html` và bảng trong `AGENTS.md` §2.

## 4. Phát hiện quan trọng từ baseline (BA, đã đối chiếu chéo với PM/QA)

1. **Game 1 chỉ chạy 3/5 màn.** `next()` (g1:34) nhảy `stage 1 → 3`, gọi `finish()` ở `stage 4` ⇒ "Truy đuổi vi khuẩn" (timer 28s) và "Hội đồng bác sĩ nhí" (7 ca) là code chết. 3 màn thật khớp 1-1 với `tasks` chương 1.
2. **Game 1 trừ điểm trên tổng cộng dồn, sàn 0** (sai −3, gợi ý −2; `markWrong`, `hint`). Sai khi đang 0 điểm thì không mất gì ⇒ phụ thuộc thứ tự, ảnh hưởng khi tách level.
3. **Game 2: điểm level độc lập** `max(35, 100 − min(65, errors×15))`, 5 level, tổng 500. Gợi ý tăng `errors` (bị trừ điểm) nhưng luôn gửi `hints: 0`. Level 3 có đồng hồ 15s đếm theo tick 100 ms (chạy chậm khi tab ẩn).
4. **Game 3 luôn 100/100.** Sai chỉ tăng `errors`, nhưng UI ghi "Chọn đúng ngay: 5 điểm" (g3:967) — mâu thuẫn.
5. **Shell:** điểm chương lấy `max(cũ, mới)` nhưng `errors/hints` bị ghi đè bằng lượt mới nhất; cổng cuối không lưu trạng thái, không xáo thứ tự; đổi tên **hoặc** lớp là reset toàn bộ tiến độ; `completedDate` chỉ ghi lần đầu.
6. Mỗi game tự có màn bắt đầu/kết thúc, CSV riêng, âm thanh riêng — trùng với shell. Màn kết thúc game chỉ hiện ~450 ms trong shell.
7. Ảnh mascot nhúng base64 trong g3:631 — cần tách thành asset.
8. Chứng nhận HTML ghi "Đã **xuất sắc** hoàn thành…", PDF ghi "Đã hoàn thành…"; huy hiệu khác nhau (💎🛡️💖 vs ◆🛡♥).

### Bảng level → route

| Chương (slug) | Route level | Level | Điểm thô | Ghi chú |
|---|---|---|---|---|
| `vuong-quoc-mau` | `nhiem-vu-1` | Giải mã tế bào | 4×10 = 40 | chọn 1/4 + Kiểm tra |
| | `nhiem-vu-2` | Nối mạch kiến thức | 15 | ghép 4 cặp (chạm-chạm / kéo thả) |
| | `nhiem-vu-3` | Vá thành mạch | 20 | thả tiểu cầu ×4 + sắp 4 bước đông máu |
| `phao-dai-mien-dich` | `nhiem-vu-1..5` | Báo động xâm nhập · Điều động bạch cầu · Giải mã kháng nguyên · Trí nhớ miễn dịch · Lá chắn vaccine | 100 mỗi level | mỗi level có 1 câu trắc nghiệm cuối |
| `me-cung-trai-tim` | `nhiem-vu-1` | Mở khóa trái tim | 4×5 = 20 | SVG tim, chạm 4 ngăn theo thứ tự |
| | `nhiem-vu-2` | Hành trình không lạc lối | 5×10 = 50 | 5 ngã rẽ × 3 lựa chọn |
| | `nhiem-vu-3` | Sửa bản đồ tuần hoàn | 3×10 = 30 | `<select>` sửa 3 lỗi |

Điểm chương = `clamp(round(raw/max×100), 0, 100)`, tổng /300, danh hiệu ≥270 "Huyền thoại Sự sống", ≥210 "Chuyên gia Sự sống", còn lại "Nhà thám hiểm Sự sống".

### Nội dung Sinh học cần giáo viên xem lại (không tự sửa)
- **S1** g2:40,59 — ghép kháng nguyên–kháng thể theo ký hiệu *giống hệt* nhau; thực tế là *bổ sung* (chìa khóa–ổ khóa). (đã xử lý 2026-10-21, xem `docs/specs/2026-10-21-teacher-content-fixes-design.md`)
- **S2** g2:37 — "Bạch cầu… dùng chân giả bao lấy và tiêu hóa" (chung chung), trong khi g1 ghi "Một số bạch cầu…". (đã xử lý 2026-10-21, xem `docs/specs/2026-10-21-teacher-content-fixes-design.md`)
- **S3** g3:773 — "Động mạch phổi phải xuất phát từ đâu?" dễ đọc thành "động mạch phổi phải" (nhánh giải phẫu). (đã xử lý 2026-10-21, xem `docs/specs/2026-10-21-teacher-content-fixes-design.md`)
- **S4** g2:35 — gợi ý "ưu tiên mẫu gần vết thương" trong khi vị trí mẫu là ngẫu nhiên.

## 5. Kiến trúc (SA)

### 5.1 Stack (version tra bằng `npm view`, 2026-10-20)

| Gói | Version | Ghi chú |
|---|---|---|
| next, eslint-config-next | 16.4.2 | Node ≥20.9 (máy: 24.21) |
| react, react-dom | 19.3.1 | |
| @mui/material, @mui/material-nextjs | 9.5.0 | `AppRouterCacheProvider` từ `@mui/material-nextjs/v16-appRouter` (littlehouse đang dùng) |
| @emotion/react · styled · cache | 11.14.x | |
| typescript | 5.9.x | 7.x không tương thích typescript-eslint (peer `<6.1.0`) |
| eslint | 9.39.x | plugin của eslint-config-next chỉ khai peer tới `^9` |
| vitest | 4.1.x | khớp littlehouse (mẹo `server.deps.inline` cho MUI đã chứng minh trên v4) |
| @testing-library/* , jsdom | theo littlehouse | jest-dom 6.x |
| @playwright/test | 1.64.x | |
| @serwist/next, @serwist/cli, serwist | 9.5.13 | PWA, configurator mode |

TS/Vitest/jest-dom chọn bản đã chứng minh ở littlehouse thay vì bản mới nhất — **quyết định của người viết spec**, user có thể bác.

### 5.2 Cây thư mục

```
src/
  app/
    layout.tsx              # server: next/font, metadata, viewport, <Providers>
    Providers.tsx           # client: AppRouterCacheProvider, ThemeProvider+CssBaseline, ProgressProvider, AudioProvider, SW
    manifest.ts
    page.tsx                # /
    ban-do/page.tsx
    [chuong]/
      layout.tsx            # generateStaticParams (3 slug), dynamicParams=false, ChapterGuard
      page.tsx              # video
      nhiem-vu/page.tsx     # giới thiệu nhiệm vụ
      [nhiemVu]/page.tsx    # parse /^nhiem-vu-(\d+)$/, generateStaticParams theo chapters.ts
      phan-thuong/page.tsx
    cua-ai-cuoi/page.tsx
    kho-bau/page.tsx
    giay-chung-nhan/page.tsx
    ~offline/page.tsx
    not-found.tsx           # 404 tiếng Việt
    sw.ts
  content/chapters.ts       # nguồn sự thật: slug, tên, youtubeId (mock), mp4, ảnh, levels[], max, bảo vật, text
  domain/                   # TS thuần: progress, progression (canAccess), scoring, rank
  storage/                  # ProgressRepository, LocalStorageProgressRepository, progressStore
  games/
    engine/                 # LevelShell, useLevelSession, sfx, types
    vuong-quoc-mau/ phao-dai-mien-dich/ me-cung-trai-tim/
  features/ video/ certificate/ gate/ treasure/
  components/               # Modern* copy từ littlehouse + icons
  styles/                   # brand.config.ts, semantic.ts, color.ts, theme.ts
```

- `[chuong]` động thay vì 3 thư mục tĩnh: 3 chương cùng luồng, dữ liệu từ `chapters.ts`.
- Thư mục `nhiem-vu-[n]` **không** hợp lệ (segment động phải là cả tên trong `[]`) ⇒ dùng `[nhiemVu]` rồi parse. Con tĩnh (`nhiem-vu`, `phan-thuong`, `ban-do`…) thắng segment động — dựa trên code nội bộ Next (`sorted-routes.js`), **phải có e2e chốt**.

### 5.3 Render mode & deploy
- Output mặc định trên Vercel; khi rời Vercel bật `output: "standalone"` + Docker (như littlehouse trên Oracle).
- Giữ tương thích static export: không `cookies()/headers()`/Server Actions trong trang, `images.unoptimized: true`, không dịch vụ riêng Vercel.
- CSP tối thiểu như littlehouse: `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'self'`.

### 5.4 Lưu trữ
```ts
type ChapterSlug = "vuong-quoc-mau" | "phao-dai-mien-dich" | "me-cung-trai-tim";
interface LevelResult { raw: number; max: number; errors: number; hints: number; completedAt: string }
interface Progress {
  player: { name: string; className: string } | null;
  chapters: Record<ChapterSlug, { videoWatchedAt: string | null; levels: Record<number, LevelResult>; clearedAt: string | null }>;
  gateSolvedAt: string | null;
  certificateIssuedAt: string | null;
}
interface ProgressRepository { load(): Promise<Progress | null>; save(p: Progress): Promise<void>; reset(): Promise<void> }
```
- Không lưu giá trị suy ra (điểm chương, tổng, danh hiệu, mở khóa) — là selector thuần trong `domain/`.
- Store tự viết với `useSyncExternalStore`; `getServerSnapshot` trả `{status:"loading"}` ⇒ không lỗi hydration. Không cần Zustand. Đồng bộ nhiều tab qua sự kiện `storage`.
- Storage hỏng/bị chặn (Safari private, quota) ⇒ chạy bằng bộ nhớ tạm + banner "Tiến độ sẽ không được lưu".
- Key mới (ví dụ `heart_quest_progress`), tùy chọn âm thanh ở key riêng.
- *Chi tiết `levels`/điểm chơi lại phụ thuộc câu trả lời Q1–Q3.*

### 5.5 Route guard
`<RouteGuard>` client: khi `loading` chỉ render skeleton (không render children); tải xong mà `canAccess()` sai thì `router.replace(fallback)`. Guard là UX, không phải bảo mật.

### 5.6 Game engine
- `LevelProps { chapter, level, onComplete(result) /*đúng 1 lần*/, onExit }`.
- `LevelShell`: tiêu đề, "NHIỆM VỤ x / n", bộ đếm Sai/Gợi ý, vùng phản hồi `aria-live`, nút Kiểm tra / Gợi ý / Tiếp.
- `useLevelSession`: reducer thuần (errors, hints, raw, đã nộp); RNG và thời gian inject được để test.
- Mỗi level có `score.ts` thuần + unit test parity.
- `sfx.ts` singleton, tạo `AudioContext` ở cử chỉ đầu tiên.
- Tương tác chính "chạm chọn → chạm đích" + bàn phím; kéo thả thật tùy Q12.

### 5.7 Video (`StoryVideo`)
- Port loader IFrame API từ `littlehouse VideoLessonPlayer.tsx:738-770`.
- Lần đầu (YouTube): `controls:0, disablekb:1, rel:0, playsinline:1`, lớp phủ chặn click, thanh điều khiển tự làm (Phát/Tạm dừng, Lùi 10 giây, Xem lại từ đầu). Nút "Bước vào nhiệm vụ" chỉ render sau `ENDED`.
- Lần đầu (mp4): `<video>` không `controls`, cùng thanh điều khiển, chặn `seeking` vượt `maxReached`, mở nút ở `ended`.
- Từ lần hai: điều khiển mặc định.
- Chọn nguồn: `!navigator.onLine` ⇒ mp4; ngược lại tải `iframe_api` với timeout ~8s, lỗi/không `onReady`/`onError` ⇒ xử lý theo Q7.
- **CHƯA XÁC MINH:** IFrame API với `youtube-nocookie.com` (Q8) — spike đầu M2.

### 5.8 PWA *(giai đoạn 2 — Q25)*
Giai đoạn 1 không cài service worker; code giữ ranh giới để thêm sau (không phụ thuộc gì chặn Serwist).
- `app/manifest.ts` (`lang: vi`, `display: standalone`, icon 192/512/maskable, apple-touch-icon, `theme_color` = primary Nhà Nhỏ).
- Serwist configurator mode: `"build": "next build && serwist build"`; precache shell, trang prerender, `_next/static` (gồm font), ảnh, icon.
- mp4 (7,1 + 4,9 + 7,8 ≈ 19,9 MB): `CacheFirst` + `RangeRequestsPlugin`, `<video crossorigin>`, nạp cache theo Q9; `navigator.storage.persist()`.
- Bản mới: theo Q10. `sw.js` header `no-cache`.
- **CHƯA XÁC MINH:** quota/eviction trên iOS.

### 5.9 Design system (copy rút gọn single-brand từ littlehouse)
- `styles/brand.config.ts` (ramps + fonts của `brands/nha-nho.ts`, giữ `radius/space/layout/motion`), `semantic.ts` (`--lh-*`, bỏ lesson colors), `color.ts` (shim `tokens`), `theme.ts` (typography, shadows, palette, `cssVariables`; bỏ skin/registry/BlockEditor).
- Thêm token game: vàng bảo vật (ramp `premium`), đỏ hồng cầu (ramp `accent`).
- Component: ModernButton, ModernDialog, ModernAlert, ModernSnackbar, ModernChip, ModernPanel, ModernEmptyState, ModernInformationCard, ModernHelpTooltip, PageContainer, LoadingOverlay, ModernTextField/ModernField (bỏ `useTranslation`) + test đi kèm; chỉ copy icon thực dùng.
- Fonts: Baloo 2 + Be Vietnam Pro (`next/font`), thêm font cho chứng nhận theo Q17.

### 5.10 Giấy chứng nhận
- `drawCertificate(ctx, data, fonts)` (canvas 1684×1190), `pdfFromJpeg(bytes,w,h)` (port nguyên PDF 1.4, unit test được), `csv.ts`.
- Cuộn giấy da: nền gradient + nhiễu, hai đầu cuộn, viền mực nâu, dấu sáp đỏ; huy hiệu vẽ bằng path/SVG thay emoji.
- Phải `await document.fonts.load()` trước khi vẽ; co chữ tên theo `measureText` (Q16).

### 5.11 Tooling
- `create-next-app` **không** scaffold được vào repo này (có `AGENTS.md`, `CLAUDE.md`, `_baseline/`; còn ghi đè `AGENTS.md` mặc định) ⇒ scaffold vào thư mục tạm với `--no-agents-md --disable-git --skip-install`, rồi copy chọn lọc.
- ESLint flat (`eslint-config-next/core-web-vitals` + `/typescript` + prettier), `.prettierrc` như littlehouse, tsconfig `@/*` → `./src/*`, tsconfig riêng cho `sw.ts`.
- Vitest 2 project `unit` (node) + `dom` (jsdom); Playwright: Desktop Chrome (đầy đủ) + Pixel + iPhone + tablet (tag `@mobile`).
- `.gitattributes`: `* text=auto eol=lf`, binary cho mp4/jpg/png/woff2/ico.
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `format`, `format:check`, `test`, `test:unit`, `test:dom`, `test:e2e`.

## 6. Yêu cầu chức năng

FR-01..FR-23 theo báo cáo BA (form tên/lớp, mở khóa tuần tự, video D-09, chấm điểm từng game, quy đổi điểm, phần thưởng, cổng cuối, kho báu, chứng nhận, PDF/in/CSV, a11y, reduced-motion, storage interface). Bản đầy đủ sẽ được chốt sau khi có câu trả lời mục 12 (một số FR phụ thuộc Q1–Q6).

## 7. Kiểm thử (QA)

- Thứ tự bắt buộc: `lint` → `typecheck` → unit nhỏ nhất → DOM → e2e khi chạm routing/guard/video/PWA/tải file.
- **Unit:** scoring từng level, quy đổi, rank (mốc 209/210/269/270), `canAccess`, parse slug/level, validate storage, CSV (BOM, CRLF, escape), `pdfFromJpeg` (header, xref, `%%EOF`, MediaBox), co chữ tên, NFC.
- **DOM:** điều khiển video với `FakePlayerAdapter`, guard không render nội dung khóa, từng level (bàn phím, chạm, đúng/sai, timer fake), cổng cuối, form tên.
- **E2E:** 1 golden path chơi trọn qua UI (RNG seed cố định), các ca còn lại seed progress bằng `addInitScript`; guard + Back/Forward + reload; YouTube giả lập qua `page.route`; offline mp4 (`setOffline`); tải PDF/CSV; in A4; PWA trên `build && start`; reduced-motion; 360px.
- **Parity:** harness local nạp `_baseline/games/gameN.html`, chạy kịch bản, ghi fixture `{kịch bản, raw, errors, hints}`; reducer mới phải khớp. Nội dung câu hỏi/đáp án trích thành fixture NFC, so sánh tuyệt đối.
- Coverage nhánh 100% cho `domain/`, `storage/`, `certificate/pdf`, `csv`; UI ratchet.
- Thiết bị P0: Android Chrome 360–412px, iPhone Safari (máy thật), Windows Chrome/Edge 1366×768. P1: Cốc Cốc, iPad, webview Zalo. P2: Firefox.

## 8. Milestones (PM)

DoD chung: lint + typecheck + test liên quan xanh (có output thật), preview deploy chạy, 1 entry `D-xx` cùng commit, cập nhật AGENTS.md mục Lệnh nếu có lệnh mới.

| M | Nội dung | Phụ thuộc | Cỡ |
|---|---|---|---|
| M0 Nền móng | Scaffold, MUI theme/token, components, ESLint/TS/Vitest/Playwright, layout gốc, font, preview Vercel | spec duyệt | S |
| M1 Domain + shell | storage, scoring, guard, `/`, `/ban-do`, `/<chuong>`, `/nhiem-vu`, level placeholder + game stub (chỉ preview) | M0 | M |
| M2 Video lai | spike nocookie/IFrame API, `StoryVideo`, mp4 fallback | M1 | M |
| M3 Game 3 | khung game chung + 3 level | M1 | L |
| M4 Game 1 | 3 level | M3 | M–L |
| M5 Game 2 | 5 level (timer) | M3 | L |
| M6 Kết thúc | phần thưởng, cổng cuối, kho báu, chứng nhận giấy da, PDF, in, CSV | M1 (stub), xong sau M3–M5 | M |
| M7 PWA *(giai đoạn 2)* | Serwist, manifest, cache mp4, nút "Tải để chơi offline", thông báo bản mới | M2, M6 | M |
| M8 Phát hành | domain qua Cloudflare → Vercel, a11y/mobile pass, golden path. *(Docker standalone: giai đoạn 2)* | M0–M6 | S |

Game stub chỉ tồn tại trong môi trường test/dev, không xuất hiện trên bản deploy (Q26).

Thứ tự game: **game3 → game1 → game2** (game3 logic đơn giản nhất, không câu hỏi mở chặn; game2 phức tạp nhất, làm khi khung đã ổn).

## 9. Bảng thay đổi hành vi

Đã được user duyệt — xem mục 12 (Q1–Q21) và entry D-10, D-11 trong Decision Log. Mọi thay đổi hành vi **không** có trong mục 12 vẫn phải hỏi user trước khi làm.

## 10. Rủi ro chính
1. YouTube: nocookie + API chưa xác minh; mạng trường chặn; quảng cáo/gợi ý; iOS fullscreen; autoplay.
2. SW + video: phải cache trước, cần Range + `crossorigin`; quota iOS; cache cũ ⇒ cần cơ chế cập nhật.
3. Lệch điểm khi tách level (game 1).
4. Thứ tự route tĩnh/động dựa vào code nội bộ Next ⇒ e2e.
5. Tiến độ chỉ trên một thiết bị, Safari có thể xóa ⇒ ưu tiên backend sớm.
6. Canvas: font chưa tải/emoji khác OS.
7. Chuỗi version: TS 7 / ESLint 10 không dùng được.

## 11. Ngoài phạm vi (sau khi có backend)
Đăng nhập, `RemoteProgressRepository` + đồng bộ offline-first, dashboard giáo viên, chống gian lận phía server, mã xác thực chứng nhận (QR), analytics từng câu trả lời, CMS link video, chuyển host.

## 12. Quyết định của user cho các câu hỏi mở (2026-10-20)

User đồng ý toàn bộ đề xuất nhóm A–D; nhóm E trả lời riêng. "(spec)" = người viết spec tự quyết, user chưa phát biểu, có thể bác.

### A. Chơi và tính điểm
| # | Quyết định |
|---|---|
| Q1 | Lưu kết quả ngay khi pass một level. Reload giữa level ⇒ chơi lại level đó từ đầu (không lưu trạng thái trong level). Vào lại chương ⇒ tiếp từ level đầu tiên chưa pass. |
| Q2 | Được chơi lại level/chương đã pass. Mỗi level giữ **điểm cao nhất**; `errors`/`hints` lấy theo lượt đạt điểm cao nhất đó. Điểm chương = quy đổi từ tổng `raw` tốt nhất của các level. |
| Q3 | Game 1: sàn 0 tính **riêng từng level** (chấp nhận lệch baseline ở ca biên). |
| Q4 | Không port 2 màn code chết của game 1; giữ 3 level, `max = 75`. Không port tình huống 2 / ký hiệu ■ thừa của game 2. |
| Q5 | Game 3 giữ cách chấm (sai không trừ điểm); sửa chữ "Chọn đúng ngay: 5 điểm" cho khớp code. |
| Q6 | Game 2 giữ công thức (gợi ý vẫn tính như lỗi khi chấm), nhưng đếm và lưu `hints` riêng. |

### B. Video và offline
| # | Quyết định |
|---|---|
| Q7 | Online nhưng YouTube không dùng được (bị chặn, lỗi, quá thời gian chờ) ⇒ tự chuyển sang mp4. Sửa D-08 "chỉ khi offline" thành "khi YouTube không dùng được". |
| Q8 | Thử `youtube-nocookie.com` trước; nếu IFrame API không chạy được thì dùng `www.youtube.com`. |
| Q9 | mp4 commit vào `public/media`. Nút "Tải để chơi offline" trên bản đồ — **làm cùng PWA (giai đoạn sau)**. |
| Q10 | Khi có bản mới: hiện thông báo "Có bản mới – Cập nhật", không tự reload — **làm cùng PWA**. |

### C. Tương tác và âm thanh
| # | Quyết định |
|---|---|
| Q11 | Đồng hồ 15 giây (game 2) tạm dừng khi tab bị ẩn. |
| Q12 | Game 1 hỗ trợ kéo thả thật bằng `@dnd-kit/core` **và** chạm chọn → chạm đích **và** bàn phím. |
| Q13 | Một audio service chung, 2 công tắc Nhạc / Hiệu ứng, lưu lựa chọn. Hiệu ứng mặc định bật; nhạc mặc định tắt, chỉ phát ở bản đồ / phần thưởng / kho báu. Âm thanh tổng hợp bằng WebAudio (port từ baseline). |
| Q14 | Chỉ hỏi xác nhận khi rời trang lúc đang giữa một level; dùng `ModernDialog`, không dùng `confirm()`. |

### D. Hồ sơ, cổng cuối, giấy chứng nhận
| # | Quyết định |
|---|---|
| Q15 | Đổi **tên** ⇒ hồ sơ mới, có dialog xác nhận. Đổi **lớp** ⇒ chỉ cập nhật lớp, giữ tiến độ. "Người chơi mới" giữ, dùng dialog. |
| Q16 | Tên dài tự co theo `measureText` để không tràn. Câu chữ thống nhất "Đã xuất sắc hoàn thành…" cho cả HTML và PDF. Huy hiệu vẽ bằng path/SVG, không emoji. |
| Q17 | Font chứng nhận: tiêu đề **Grenze Gotisch**, nội dung **EB Garamond** (cả hai có subset `vietnamese` theo `font-data.json` của Next — phải kiểm hiển thị dấu chồng thực tế). |
| Q18 | Cổng cuối xáo thứ tự ổ khóa; lưu `gateSolvedAt`. |
| Q19 | Bỏ màn kết thúc riêng của từng game. "5 bài học" của game 2 hiển thị ở trang phần thưởng chương 2. |
| Q20 | Chỉ một CSV ở trang giấy chứng nhận; thêm cột lỗi/gợi ý theo chương; chặn CSV injection (tên bắt đầu `= + - @`). Bỏ CSV riêng của game và key `heartQuestAdventure`. |
| Q21 | Viết lại các câu "chưa gửi lên máy chủ / không cần tài khoản / không cần xuất CSV riêng" thành trung tính. Tên file: `HongHongPhieuLuuKi_GiayChungNhan.pdf`, `HongHongPhieuLuuKi_KetQua.csv`. |

### E. Nội dung và dự án
| # | Quyết định |
|---|---|
| Q22 | (spec — user chưa trả lời) Port **nguyên văn** nội dung Sinh học; S1–S4 ghi vào backlog chờ giáo viên duyệt; không chặn phát hành. |
| Q23 | Backend sau này **dùng chung tài khoản Ngôi Nhà Nhỏ** (better-auth của littlehouse). Đợt này chỉ giữ `ProgressRepository` async để sau thêm bản remote. |
| Q24 | Lên **Vercel trước** (output mặc định). Docker/standalone làm sau. |
| Q25 | **Mục tiêu: có bản web trên Vercel trước 2026-10-22.** **PWA/offline làm sau** (giai đoạn 2). Ưu tiên: bản web chơi trọn 3 chương. |
| Q26 | Không cần preview riêng, không mật khẩu, **không** có nút "mở khóa nhanh" trên bản deploy. (Test dùng seed progress qua `addInitScript`, không lộ ra UI.) |
| Q27 | Hỗ trợ trình duyệt **stable hiện hành** (evergreen: Chrome/Edge/Safari/Firefox bản mới), dùng browserslist mặc định của Next; không hỗ trợ trình duyệt cũ. |
| Q28 | DNS do **Cloudflare** quản lý (trỏ `honghongphieuluuki.ngoinhanho.com.vn` → Vercel, lưu ý chế độ proxy của Cloudflare với Vercel — CHƯA XÁC MINH). Analytics: (spec) không làm đợt này. |

### F. Sau builder check (user đồng ý đề xuất)
| # | Quyết định |
|---|---|
| F1 | **Cổng test trước deploy 22/10:** lint + typecheck; unit test cho scoring / mở khóa (`canAccess`) / storage, dùng điểm tính tay theo luật baseline; **một** e2e golden path chơi trọn 3 chương trên Desktop Chrome. **Dời sau 22/10:** harness parity tự động với `_baseline`, coverage 100%, Playwright mobile/tablet, kiểm thử iPhone thật. |
| F2 | Chương chưa có YouTube ID thật ⇒ phát mp4. Phần YouTube vẫn làm, bật khi điền ID vào `chapters.ts` (`youtubeId: null` = chỉ mp4). |
| F3 | User nối Vercel với repo GitHub `lcdkhoa/heart-quest` (một lần); deploy tự động từ `main`. Mốc 22/10 dùng URL `*.vercel.app`; domain qua Cloudflare làm ngay sau. Giai đoạn 1 được push lên `main` khi milestone qua cổng kiểm chứng. |
| F4 | (spec) Q14 cụ thể: điều hướng trong app (link/nút) ⇒ `ModernDialog`; nút Back trình duyệt ⇒ không chặn; reload/đóng tab ⇒ `beforeunload` (hộp thoại gốc của trình duyệt) — chỉ khi đang giữa level. |
| F5 | Sub-agent: tối đa 2 chạy cùng lúc. |

Hệ quả: DoD "preview deploy chạy" ở mục 8 hiểu là "build production (`next build`) chạy được"; chỉ M8 (và các lần push theo F3) mới kiểm tra trên Vercel.

### Spec tự quyết (user chưa bác)
- Không autoplay video; người chơi bấm Phát.
- Giữ confetti, tắt khi `prefers-reduced-motion`.
- Slug/level không hợp lệ ⇒ 404 tiếng Việt. Vào level chưa mở ⇒ chuyển tới level đầu tiên chưa pass của chương (chưa xem video ⇒ về trang video).
- Thứ tự port: game 3 → game 1 → game 2.
- TypeScript 5.9.x, ESLint 9.39.x, Vitest 4.1.x (đã chứng minh ở littlehouse).

## 13. Phạm vi theo giai đoạn (sau quyết định Q25)

**Giai đoạn 1 — bản web (mục tiêu trước 2026-10-22):** M0 → M1 → M2 (không cache offline; mp4 phát qua mạng khi YouTube không dùng được) → M3 → M4 → M5 → M6 → deploy Vercel + domain.

**Giai đoạn 2 — sau:** M7 PWA (Serwist, manifest, nút "Tải để chơi offline", thông báo bản mới), Docker/standalone, backend Ngôi Nhà Nhỏ.

Nếu không kịp hạn, thứ tự cắt đề xuất (cần user xác nhận khi xảy ra): hiệu ứng trang trí (confetti/nhạc) → CSV → phong cách giấy da (tạm dùng mẫu chứng nhận baseline) — **không** cắt 3 chương chơi được.
