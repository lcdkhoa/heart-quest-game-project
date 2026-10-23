# Heart Quest: khung trang chung QuestStage và cảnh nền theo nhiệm vụ

> **Người thực thi:** subagent `senior-dev` (`.claude/agents/senior-dev.md`), mỗi lần một task.
> **Người review:** orchestrator. Chỉ báo xong khi orchestrator đã đọc output thật của các cổng.
>
> **Đọc trước khi sửa code:**
> 1. `AGENTS.md`;
> 2. `.claude/skills/heart-quest-art-direction/SKILL.md`;
> 3. spec `docs/specs/2026-10-23-quest-stage-design.md`, đặc biệt §1 (tuyệt đối tránh), §2, §3;
> 4. mockup `docs/mockups/2026-10-23-quest-stage/mockup.html`;
> 5. file plan này.

## 1. Nhánh

- Nhánh `claude/affectionate-hypatia-7w8ote`. Author `lcdkhoa` (kiểm `git config user.name`).
- Mỗi task một commit: `feat(stage): …`, `refactor(layout): …`, `test(e2e): …`. Không `Co-Authored-By`, không "Generated with…".
- Không force-push, không `--no-verify`. Lên `main` chỉ khi user đồng ý (D-12).

## 2. Cổng cho mỗi task

1. `npm run lint` và `npm run typecheck`;
2. test nhỏ nhất liên quan (`npm run test:unit -- <file>` / `npm run test:dom -- <file>`);
3. cuối mốc: `npm run test`, `npm run build`, `npm run test:e2e`.

Không tuyên bố pass khi chưa thấy output.

## 3. M1: khung chung (nền vẫn linen)

| Task | Việc | File | Kiểm |
|---|---|---|---|
| T1 | Token layout `stage`/`focus`/`gutterMobile`; CSS var veil, `--lh-scene-sky-*`, `--lh-hud-offset` (comment trỏ spec). | `src/styles/brand.config.ts`, `src/styles/semantic.ts` | typecheck, `theme.test.ts` |
| T2 | `PageContainer` thêm tier `stage`/`focus` theo spec §4.2, `data-tier`; test mới. | `src/components/PageContainer/index.tsx`, `index.test.tsx` | test:dom |
| T3 | HUD kính căn cột 1200, sticky từ `md` (O1); footer kính (O15); `scroll-padding-top` (O16). Giữ `floating` cho màn chào. | `src/features/shell/Hud.tsx`, `src/app/layout.tsx`, `Hud.test.tsx` | test:dom `Hud.test.tsx`, `WelcomeForm.test.tsx` |
| T4 | Migrate: `AdventureMap` → stage (xóa `maxWidth 1232`, px riêng, frame `md:1200` → 100%); `GateBoard` → stage; `ChapterVideo`, `ChapterBrief` (xóa inner 1000), `LevelPlayer` → focus; `ChapterReward`, `TreasureChest` → focus + thẻ 720 (O2); `GuardSkeleton` dùng `PageContainer`. | các file trên, `RouteGuard.tsx` | test:dom từng file |
| T5 | Bề mặt kính cho chữ ngoài thẻ (O11): heading và câu chào bản đồ, `RelicBag`, hàng nút trên level, `Lessons` chương 2. | `AdventureMap.tsx`, `LevelPlayer.tsx`, `phao-dai-mien-dich/Lessons.tsx` | test:dom |
| T6 | Changelog D-82. | `docs/changelogs.html` | |

## 4. M2: cảnh nền

| Task | Việc | File | Kiểm |
|---|---|---|---|
| T7 | `stageRoutes.ts` + test bảng: mọi route ở spec §4.3, dấu `/` cuối, query/hash, slug sai, `nhiem-vu-99`, certificate, 404 → null. Chuyển `LEVEL_ROUTE` từ Hud. | `src/features/stage/stageRoutes.ts`, `.test.ts`, `Hud.tsx` | test:unit |
| T8 | `sceneRegistry.ts` + chép ảnh tạm vào `public/images/scenes/tam/` (O10 dùng `ban-do-ngang.webp` cho S6); test: mọi id có desktop + sky, file tồn tại, `tempBlur` true. | `src/features/stage/sceneRegistry.ts`, `.test.ts` | test:unit |
| T9 | `SceneBackdrop.tsx`: fixed 100lvh, `aria-hidden`, `no-print`, `<picture>`, veil (O9 với `tempBlur`), guard-aware (O7), cross-fade 320ms (O13), blur trên lớp ảnh (O14). Mount ở root layout, wrapper z1 **không** transform/filter/isolation. Test dom: aria-hidden, scene null không có ảnh, đổi pathname gỡ lớp cũ sau 320ms (fake timers), reduced motion không transition, guard chưa ready không render ảnh. | `src/features/stage/SceneBackdrop.tsx`, `.test.tsx`, `src/app/layout.tsx` | test:dom, lint |
| T10 | E2E `e2e/quest-stage.spec.ts`: viewport 1366×600, 375×812 (touch), 810×1080; assertion theo spec §6 AC1–AC8 (boundingBox, `scrollWidth`, `getComputedStyle`, `emulateMedia` reduced motion/print, `page.on('request')` cho AC3, duyệt tổ tiên overlay không có transform/filter). `no-horizontal-scroll.spec.ts`: `/ban-do` warn → `expect`. axe nếu O5 được duyệt. | `e2e/` | test:e2e |
| T11 | Ảnh chụp `docs/mockups/2026-10-23-quest-stage/actual/{laptop,tablet,mobile}-<n>-<route>.png` (`CAPTURE=1`, tên dài "Khoa Lê Châu Đăng", reduced motion). Chụp `before-*` trước T4. | `e2e/visual/` | orchestrator duyệt |
| T12 | Xóa `layout.content`/`wide` nếu không còn chỗ dùng. Changelog D-83. | `brand.config.ts`, `docs/changelogs.html` | typecheck, `npm run test` |

## 5. M3: tranh thật (khi user gửi)

Mỗi cảnh:
1. nén WebP theo spec §5;
2. đặt vào `public/images/scenes/`;
3. sửa entry registry: bỏ `tempBlur`, đo lại màu `sky` từ hàng điểm ảnh trên cùng;
4. chụp lại ảnh `actual/`;
5. thêm entry changelog.

Không đổi code khác.

## 6. Ledger

Ghi mỗi task: commit, lệnh đã chạy, kết quả (dán output rút gọn), điều lệch khỏi plan.
