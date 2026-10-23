# Heart Quest: khung trang chung QuestStage và cảnh nền theo nhiệm vụ (2026-10-23)

**Trạng thái:** user duyệt 2026-10-23, nhận toàn bộ mặc định §3 (O1–O5 ★ và O6–O19).

**Nguồn:**
- user phản hồi: màn chào có nền đẹp, các màn khác nền nhợt; container lúc to lúc nhỏ;
- đề xuất và xem thử: https://claude.ai/artifact/FhRGNQZFvWgNhmkkitVK3u (bản v3). Bản sao trong repo: `docs/mockups/2026-10-23-quest-stage/mockup.html`;
- phân tích 4 vai SA, BA, PM, QA trên HEAD `38abc9d`.

**Plan thực thi:** `docs/plans/2026-10-23-quest-stage.md`.

## 1. Mục tiêu và phạm vi

| # | Việc |
|---|---|
| A | Một khung chung cho mọi màn: cột tối đa 1200px co theo màn hình, hai bậc nội dung `stage` 1200 và `focus` 1000. HUD và footer thẳng mép với cột này. |
| B | HUD dạng kính mờ, dính trên đầu khi cuộn. |
| C | Lớp cảnh nền cố định toàn màn theo từng vùng (S1–S6), có veil `moment`/`calm`. Giai đoạn đầu dùng ảnh tạm có sẵn làm mờ; tranh thật thay vào chỉ bằng file + registry. |
| D | Vừa laptop 1366×768 (vùng web khoảng 1350×600). |

**Không làm:**
- đổi route, guard, thứ tự mở khóa, điểm, đáp án, chữ, nội dung học thuật;
- dark mode, PWA, backend;
- giấy chứng nhận (giữ nguyên, in A4);
- màn chào `/` (giữ nguyên tranh và `Hud floating` đã duyệt ở D-79);
- vẽ lại bản đồ hoặc đổi toạ độ điểm trên bản đồ;
- parallax, LQIP (đề xuất sau).

**Tuyệt đối tránh:**
- lộ tranh của chương còn khóa (kể cả một khung hình trước khi guard chuyển hướng);
- đặt `transform`, `filter`, `backdrop-filter`, `will-change` lên tổ tiên của các lớp `fixed` (Confetti, sparks, `CertificateReveal`, ghost ở cổng, `MapBottomSheet`). Cổng tính toạ độ thả bằng `getBoundingClientRect` (`GateBoard.tsx:167-191`);
- chữ trần đặt thẳng lên tranh.

## 2. Quyết định user đã chốt (2026-10-23)

| # | Chủ đề | Quyết định |
|---|---|---|
| U1 | Khung | Tối đa 1200px, co theo màn: `min(1200px, 100% − 2 × gutter)`, gutter 24px (≥ md) / 16px. |
| U2 | Bậc nội dung | `focus` 1000px cho video chương, `/nhiem-vu`, level, phần thưởng, kho báu. `stage` 1200px cho bản đồ, cửa ải cuối. |
| U3 | HUD | Kính mờ, dính khi cuộn. |
| U4 | Level | Tranh vẫn thấy phía sau nhưng mờ (veil `calm`). |
| U5 | Bản đồ | Thêm cảnh S6 "Biển huyết tương". |

## 3. Quyết định mặc định của orchestrator

User có thể đổi bất kỳ dòng nào. ★ = cần trả lời trước M1.

| # | Chủ đề | Mặc định |
|---|---|---|
| O1 ★ | HUD dính trên điện thoại | HUD điện thoại đang xuống 2–3 dòng (>110px). Mặc định: **chỉ dính từ `md` trở lên**, điện thoại giữ `static` như hiện tại nhưng đổi sang kiểu kính. |
| O2 ★ | Thẻ phần thưởng, kho báu | Vùng `focus` 1000, nhưng **thẻ nội dung giữ 720 ở giữa** (đoạn chữ ngắn, giãn 1000 trông trống). |
| O3 ★ | Bản đồ ở 1366×768 | Khung 1200 + tiêu đề + HUD cao hơn 600px (đã như vậy từ trước). Mặc định: **chấp nhận cuộn dọc**, không co bản đồ theo chiều cao lần này. |
| O4 ★ | Thẻ trắng `ModernPanel` → giấy da | **Ngoài phạm vi lần này.** Thẻ trắng đọc tốt trên tranh; đổi giấy da là đợt riêng vì ảnh hưởng mọi game. |
| O5 ★ | axe | Thêm devDependency `@axe-core/playwright` để quét WCAG AA trên mọi route. Nếu không đồng ý: đo tương phản thủ công bằng `getComputedStyle`. |
| O6 | Vị trí gắn cảnh nền | Gắn `SceneBackdrop` ở **root layout** (không phải `[chuong]/layout.tsx` như artifact v1): bản đồ, cổng, kho báu cũng cần cảnh; root layout không remount nên ảnh vẫn không tải lại giữa các level, và cross-fade được cả khi đi từ bản đồ vào chương. |
| O7 | Guard | Cảnh nền dùng chung `canAccess` với `RouteGuard`. Chưa tải xong tiến độ hoặc bị từ chối → **không có cảnh** (nền linen). Không có request ảnh của chương khóa. |
| O8 | Route không có cảnh | `/` (tự vẽ tranh), `/giay-chung-nhan`, 404 → `scene: null`, nền linen. HUD kính vẫn áp dụng. |
| O9 | Ảnh tạm tối màu | Ảnh tạm chương 1–3 trung bình khá tối (`#7C555D`–`#B7544E`). Khi `tempBlur` thì veil `moment` đậm hơn (khoảng 45% linen) để trang vẫn sáng. Tranh thật thì về veil nhạt. |
| O10 | S6 khi chưa có tranh | Dùng `map/ban-do-ngang.webp` làm mờ làm nền tạm. |
| O11 | Chữ ngoài thẻ | Tiêu đề và câu chào bản đồ, `RelicBag`, hàng nút trên level ("Trở về bản đồ", "Chơi lại nhiệm vụ"), phần `Lessons` chương 2 → đặt trên bề mặt kính `--lh-hud-glass`. |
| O12 | Banner màn `/nhiem-vu` | Giữ `chapter.image`. Xem lại khi có tranh thật. |
| O13 | Chuyển cảnh | Cross-fade opacity 320ms chỉ khi đổi cảnh; tắt khi `prefers-reduced-motion`. Chỉ animate lớp nền, không đụng cây nội dung. |
| O14 | Làm mờ ảnh tạm | CSS `filter: blur(10px)` + `scale(1.06)` **trên lớp ảnh nền** (không phải tổ tiên của nội dung). Bỏ khi có tranh thật. |
| O15 | Footer | Bỏ viền trên, chữ nằm trong viên kính căn theo cột 1200. |
| O16 | HUD che phần tử khi Tab | `html { scroll-padding-top: var(--lh-hud-offset) }`. |
| O17 | Vùng chạm trên điện thoại | Mọi nút trên HUD kính, footer và bề mặt kính mới ≥ 44×44px; không đặt hai nút chạm sát nhau dưới 8px. |
| O18 | Tranh dọc khi đổi hướng máy | `<source>` theo `(max-width: 700px)` như màn chào (`MOBILE_Q`); lớp nền `100lvh` để không hở khi thanh địa chỉ co giãn; `object-position` mặc định canh đáy (địa danh nằm ở 25% dưới tranh dọc). Điện thoại xoay ngang (chiều cao < 500px) dùng tranh ngang, HUD không dính. |
| O19 | Hiệu năng máy yếu | Không animate gì trên lớp nền ngoài cross-fade khi đổi cảnh; không `backdrop-filter` trên phần tử phủ toàn màn (chỉ dùng ở viên HUD/kính nhỏ). |
| O20 | HUD điện thoại gọn (user duyệt 2026-10-23) | Dưới `md`: ẩn phụ đề; Nhạc/Hiệu ứng chuyển vào hộp thoại Hồ sơ (từ `md` giữ trên HUD); nút Hồ sơ và Bản đồ chỉ còn icon 44×44 có `aria-label`; chip tên cắt "…", tooltip tên đầy đủ. Mục tiêu 375px, tên dài: ≤ 2 dòng, ≤ 104px. Vẫn không dính (O1). |

## 4. Kiến trúc

### 4.1 File mới

| File | Vai trò |
|---|---|
| `src/features/stage/stageRoutes.ts` | Hàm thuần `resolveStage(pathname)` → `{ route: AppRoute \| null, scene: SceneId \| null, tier: "stage" \| "focus" \| "reading", veil: "moment" \| "calm" \| "none" }`. Chỉ khớp mẫu đã biết; slug sai, level ngoài phạm vi, 404 → `scene: null`. Regex level `LEVEL_ROUTE` chuyển từ `Hud.tsx:16` về đây. |
| `src/features/stage/sceneRegistry.ts` | `SceneId` → `{ desktop: {src,width,height}, mobile?: {...}, sky: "var(--lh-scene-sky-…)", tempBlur?: boolean, objectPosition? }`. Thay tranh thật: chỉ sửa file này và `public/images/scenes/`. |
| `src/features/stage/SceneBackdrop.tsx` | Client. `usePathname()` → `resolveStage` → `canAccess(progress, route)`. Render `<div aria-hidden class="no-print">` `position: fixed; inset: 0; height: 100lvh; z-index: 0`, bên trong `<picture>` theo mẫu `WelcomeForm.tsx:56-120` (`getImageProps`) và lớp veil. |

### 4.2 File sửa

- `src/app/layout.tsx`: thêm `<SceneBackdrop/>`; bọc Hud + children + footer trong `Box position: relative; zIndex: 1` (**không** `isolation`/transform).
- `src/components/PageContainer/index.tsx`: thêm tier `stage` và `focus`. Khung ngoài `width: min(1200px, 100% − 2×gutter)`; `focus` lồng `maxWidth: 1000; mx: auto`; `py` 24px.
- `src/features/shell/Hud.tsx`: pill kính căn cột 1200; sticky từ `md` (O1); footer kính (O15). `floating` giữ cho màn chào.
- `src/features/shell/RouteGuard.tsx`: `GuardSkeleton` dùng `PageContainer` theo tier của route.
- Token:
  - `src/styles/brand.config.ts` (`layout`): `stage: 1200`, `focus: 1000`, `gutterMobile: 16`. Xóa `content`/`wide` ở task cuối nếu không còn chỗ dùng.
  - `src/styles/semantic.ts`: `--lh-veil-moment`, `--lh-veil-moment-temp`, `--lh-veil-calm`, `--lh-scene-sky-<id>` × 6, `--lh-hud-offset`, có comment trỏ về spec này.

### 4.3 Bảng route

| Route | Component | Bậc | Veil | Cảnh |
|---|---|---|---|---|
| `/` | `WelcomeForm` | giữ nguyên | không | không (tự vẽ) |
| `/ban-do` | `AdventureMap` (1232 → stage) | stage | moment | S6 |
| `/<chuong>` | `ChapterVideo` (1080 → focus) | focus | moment | S1/S2/S3 |
| `/<chuong>/nhiem-vu` | `ChapterBrief` (1080 + 1000 → focus) | focus | moment | S1/S2/S3 |
| `/<chuong>/nhiem-vu-<n>` | `LevelPlayer` (1080 → focus) | focus | calm | S1/S2/S3 |
| `/<chuong>/phan-thuong` | `ChapterReward` (720 → focus, thẻ 720) | focus | moment | S1/S2/S3 |
| `/cua-ai-cuoi` | `GateBoard` (1080 → stage) | stage | moment | S4 |
| `/kho-bau` | `TreasureChest` (720 → focus, thẻ 720) | focus | moment | S5 |
| `/giay-chung-nhan` | `CertificateView` | reading | không | không |
| 404 | `not-found.tsx` | reading | không | không |

### 4.4 Tải ảnh

- `next.config.ts` đặt `images.unoptimized: true`, nên `getImageProps` không sinh srcSet resize; giữ fallback `srcSet ?? src` như `WelcomeForm.tsx:117`.
- `fetchPriority: "high"` cho cảnh `moment`; `auto` cho `calm` (LCP là nội dung).
- Màu `sky` hiện trước khi ảnh tải. Lớp nền nằm ngoài flow nên CLS ≈ 0.
- `.no-print` (đã có trong `print.css`) ẩn lớp nền khi in.

## 5. Tranh

- Prompt S1–S6 (bản đã sửa theo rà soát khoa học của BA) nằm trong mockup, mục 6. Đã sửa:
  - tiểu cầu hồng nhạt, không vàng;
  - huyết tương vàng nhạt;
  - S2 dùng hình vi khuẩn của level 1, bỏ mái vòm;
  - S3 bỏ "thuyền";
  - S4 không có cổng hay ổ khóa thứ hai.
- Quy cách file:
  - `public/images/scenes/<id>-ngang.webp` (1672×941) và `<id>-doc.webp` (941×1672), q80, mỗi file ≤ 300 KB;
  - `<id>` ∈ `vuong-quoc-mau`, `phao-dai-mien-dich`, `me-cung-trai-tim`, `cua-ai-cuoi`, `kho-bau`, `bien-huyet-tuong`.
- Tranh thật đã nhận (2026-10-23), cả 6 cảnh có đủ bản ngang 16:9 và bản dọc 9:16:
  - `vuong-quoc-mau-ngang.webp` (S1), `phao-dai-mien-dich-ngang.webp` (S2), `me-cung-trai-tim-ngang.webp` (S3, **đã thay bản sửa**, hồng cầu không còn vẽ như vòng phao), `cua-ai-cuoi-ngang.webp` (S4), `kho-bau-ngang.webp` (S5, thật), `bien-huyet-tuong-ngang.webp` (S6, thật, dùng cho `/ban-do`);
  - màu `sky` (hàng điểm ảnh trên cùng): S1 `#69C2F9`, S2 `#5DBDFA`, S3 `#70C5F4`, S4 `#9AD6F7`, S5 `#5CBEF9`, S6 `#88D2F2`;
  - `object-position` bản ngang giữ như cũ: S1 `15% 60%`, S2 `82% 55%`, S3 `20% 50%`, S4 `50% 60%`; S5, S6 mặc định `50% 100%`.
- **Bản dọc riêng từng cảnh** (940×1672, S3 và S4 là 941×1672): `<id>-doc.webp` cho cả 6 cảnh, là tranh điện thoại (≤ 700px); không còn bản dọc dùng chung. Điện thoại cao hơn 9:16 nên `cover` khớp chiều cao và cắt hai bên, chỉ toạ độ ngang có tác dụng. Điểm mốc nằm ở khoảng 30–40% dưới cùng. `object-position` điện thoại (`DEFAULT_MOBILE_OBJECT_POSITION` = `50% 70%`, `mobileObjectPosition` ghi đè theo cảnh): S1, S2, S4, S6 mặc định `50% 70%`; S3 (mê cung lệch phải, khoảng 60% ngang) `70% 70%`; S5 (rương lệch phải, khoảng 75% ngang) `80% 70%`. Màu `sky` chỉ có một giá trị mỗi cảnh (của bản ngang), điện thoại dùng chung.
- Không còn ảnh tạm: thư mục `public/images/scenes/tam/` đã xóa; khả năng `tempBlur` trong registry vẫn giữ (không cảnh nào dùng). Ảnh gốc `chapter.image` vẫn dùng ở banner và bản đồ.

## 6. Tiêu chí chấp nhận

- **AC1.** Ở 1366×600, mọi màn chương: không cuộn ngang; HUD cao ≤ 64px; khoảng HUD → panel ≤ 24px; mép trái HUD lệch mép trái khung ≤ 1px; nút chính của level 1 mỗi chương nằm trong y ≤ 600 khi chưa cuộn.
- **AC2.** Ở `/<chuong>/nhiem-vu-<n>`: veil `calm`, chữ trong thẻ và trên kính đạt AA.
- **AC3.** Vào thẳng route chương còn khóa: chuyển hướng như cũ, **không có request** ảnh của chương đó.
- **AC4.** Có `prefers-reduced-motion`: đổi cảnh ngay, `transitionDuration` của lớp nền là `0s`.
- **AC5.** Cổng: kéo bảo vật bằng chuột và cảm ứng, kể cả khi đã cuộn, thả trúng ổ khóa; sparks và confetti đúng vị trí.
- **AC6.** Level: bấm "Trở về bản đồ" vẫn hiện hộp thoại xác nhận; HUD không có nút "Bản đồ" ở level và `/ban-do`.
- **AC7.** Điện thoại 375px: HUD không che câu hỏi hay nút trả lời; dùng tranh dọc.
- **AC8.** In giấy chứng nhận: không có lớp nền; PDF, CSV như cũ.
- **AC9.** Mọi e2e hiện có (golden-path, guard, map, race-clock, no-horizontal-scroll) vẫn pass; `/ban-do` trong no-horizontal-scroll đổi từ warn sang `expect`.

## 7. Mốc

| Mốc | Nội dung | Phụ thuộc |
|---|---|---|
| M1 | Token, `PageContainer` stage/focus, HUD kính + sticky, footer, migrate mọi màn, bề mặt kính cho chữ ngoài thẻ. Nền vẫn linen. | User chốt §3 ★ |
| M2 | `stageRoutes`, `sceneRegistry`, `SceneBackdrop` + ảnh tạm, guard-aware, cross-fade, e2e viewport, ảnh chụp `actual/`. | M1 |
| M3 | Thay tranh thật, từng cảnh một (chỉ file + registry, bỏ `tempBlur`, đo lại màu `sky`). | Tranh từ user |

Mỗi mốc là một entry Decision Log (M1 = D-82, M2 = D-83, M3 = D-84…).
