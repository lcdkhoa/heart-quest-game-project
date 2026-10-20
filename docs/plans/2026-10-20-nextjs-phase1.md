# Heart Quest — Giai đoạn 1 (bản web Next.js) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bản web Next.js chơi trọn 3 chương của Hồng Hồng phiêu lưu kí, deploy Vercel trước 2026-10-22.

**Architecture:** Next.js App Router, mọi trang là client component đọc tiến độ từ một store (`useSyncExternalStore`) đứng sau `ProgressRepository` (localStorage). Logic thuần (điểm, mở khóa, reducer tiến độ) nằm ở `src/domain/`, nội dung chương ở `src/content/`, mỗi level game là một React component nhận `onComplete(outcome)`. UI dùng MUI + token rút gọn từ Ngôi Nhà Nhỏ.

**Tech Stack:** next 16.4.2, react 19.3.1, @mui/material 9.5.0 + @mui/material-nextjs 9.5.0 + @emotion/*, typescript ~5.9, eslint 9 + eslint-config-next 16.4.2, prettier 3, vitest 4.1 (project `unit` + `dom`), @testing-library/react, @playwright/test 1.64, @dnd-kit/core 6.3.1, zod 4.

**Spec:** `docs/specs/2026-10-20-nextjs-migration-design.md` (đọc §4, §5, §12, §13 trước khi làm bất kỳ task nào). Luật repo: `AGENTS.md`.

## Global Constraints

- Baseline chỉ đọc: `_baseline/index.html` (`idx`), `_baseline/games/game{1,2,3}.html` (`g1/g2/g3`). Nội dung Sinh học, đáp án, phản hồi port **nguyên văn** (spec Q22); chỉ đổi những gì §12 cho phép.
- Version: dùng đúng các version ở Tech Stack; trước khi cài phải `npm view <pkg> version` để xác nhận còn tồn tại. Không dùng TypeScript 7.x, ESLint 10.x.
- Package manager: npm. Alias import `@/*` → `./src/*`.
- Không iframe. Không dùng dịch vụ riêng của Vercel. `images.unoptimized: true`. Không `cookies()/headers()`/Server Actions trong trang.
- UI chỉ tiếng Việt, đủ dấu. Không còn chữ "AI" ở bất kỳ đâu (title, brand, chứng nhận, tên file).
- Màu chỉ lấy từ theme/token (`theme.palette.*`, `var(--lh-*)`); không hex trong component.
- Tôn trọng `prefers-reduced-motion` (tắt confetti/animation lặp); mọi tương tác dùng được bằng chạm và bàn phím; vùng chạm ≥ 44×44 px.
- Slug: `/`, `/ban-do`, `/vuong-quoc-mau`, `/phao-dai-mien-dich`, `/me-cung-trai-tim`, `/<chuong>/nhiem-vu`, `/<chuong>/nhiem-vu-<n>`, `/<chuong>/phan-thuong`, `/cua-ai-cuoi`, `/kho-bau`, `/giay-chung-nhan`.
- Kiểm chứng mỗi task theo thứ tự: `npm run lint` → `npm run typecheck` → test nhỏ nhất của task → (e2e chỉ ở Task 20). Lỗi: đọc evidence, sửa root cause, không retry mù.
- Git: author `lcdkhoa` (config local đã đặt). **Không** `Co-Authored-By`, không "Generated with…". Commit cuối mỗi task trên `main`. Chỉ Task 20 được push.
- Decision Log: task nào đổi quyết định/quy ước hoặc hoàn thành một milestone thì thêm entry `D-<n>` vào cuối `DECISIONS[]` trong `docs/changelogs.html` (xem `AGENTS.md` §3.4), cùng commit.
- Sub-agent: tối đa 2 chạy cùng lúc (xem "Thứ tự thực thi" cuối file).

## Review Focus

1. **localStorage bị chặn / JSON hỏng / bị sửa tay** → app vẫn chạy bằng bộ nhớ tạm, hiện banner "Tiến độ sẽ không được lưu trên thiết bị này.", dữ liệu hỏng bị bỏ qua thay vì crash. Test ở Task 4.
2. **Gõ thẳng URL bị khóa hoặc reload giữa luồng** → không lộ nội dung khóa dù một frame, chuyển hướng bằng `replace`, Back không kẹt vòng lặp. Test ở Task 7 (DOM) và Task 20 (e2e).
3. **Hoàn thành level 2 lần** (double-click "Tiếp", Back về level đã xong rồi chơi lại kém hơn) → `onComplete` chỉ gọi một lần mỗi lượt; điểm không giảm. Test ở Task 3 (`recordLevel`) và Task 9 (`useLevelSession`).
4. **Tên tiếng Việt dài / gõ dạng NFD / bắt đầu bằng `=`** → chuẩn hóa NFC, ≤ 65 ký tự, không tràn chứng nhận, ô CSV không thành công thức. Test ở Task 3, Task 6.
5. **Màn hình 360 px chỉ có cảm ứng** → không cuộn ngang ở bản đồ và level; kéo thả luôn có cách chạm-chọn-chạm-đích. Test ở Task 12 (DOM) và Task 20 (e2e viewport 360).

---

## Interfaces dùng chung (định nghĩa ở Task 3, mọi task sau dùng đúng tên này)

```ts
// src/content/types.ts
export type ChapterSlug = "vuong-quoc-mau" | "phao-dai-mien-dich" | "me-cung-trai-tim";
export interface LevelDef { index: number; title: string; max: number }           // index bắt đầu từ 1
export interface ChapterDef {
  slug: ChapterSlug; order: 1 | 2 | 3;
  name: string; label: string; theme: string; intro: string; rewardText: string;
  image: string; mp4: string; youtubeId: string | null; durationLabel: string;
  relicSymbol: string; relicName: string; relicRole: string;
  levels: readonly LevelDef[];
}

// src/domain/progress.ts
export interface LevelResult { raw: number; max: number; errors: number; hints: number; completedAt: string }
export interface ChapterProgress {
  videoWatchedAt: string | null;
  levels: Partial<Record<number, LevelResult>>;
  clearedAt: string | null;
}
export interface Player { name: string; className: string }
export interface Progress {
  player: Player | null;
  chapters: Record<ChapterSlug, ChapterProgress>;
  gateSolvedAt: string | null;
  certificateIssuedAt: string | null;
}

// src/games/engine/types.ts (Task 9)
export interface LevelOutcome { raw: number; max: number; errors: number; hints: number }
export interface LevelProps { onComplete(outcome: LevelOutcome): void; rng?: () => number }
```

---

### Task 1: Scaffold Next.js + tooling

**Files:**
- Create: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `next-env.d.ts`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.gitattributes`, `vitest.config.ts`, `playwright.config.ts`, `test/setup.ts`, `test/stubs/empty-module.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/page.test.tsx`
- Create (assets): `public/images/chapter1.jpg`…`chapter3.jpg` (copy `_baseline/assets/chapter*.jpg`), `public/media/video1.mp4`…`video3.mp4` (copy `_baseline/assets/video*.mp4`), `public/images/hong-hong.webp` (giải mã data URI base64 webp ở `g3:631`)
- Modify: `.gitignore`, `AGENTS.md` (§5 Lệnh)

**Interfaces:**
- Produces: scripts `dev`, `build`, `start`, `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `format`, `format:check`, `test` (`vitest run`), `test:unit` (`vitest run --project unit`), `test:dom` (`vitest run --project dom`), `test:e2e` (`playwright test`).

- [ ] **Step 1:** Scaffold vào thư mục tạm ngoài repo (create-next-app từ chối thư mục không rỗng): `npx create-next-app@16.4.2 <scratch>/hq-scaffold --ts --app --src-dir --eslint --no-tailwind --import-alias "@/*" --use-npm --no-agents-md --disable-git --skip-install --empty`. Nếu cờ nào không tồn tại (`npx create-next-app@16.4.2 --help`), bỏ cờ đó và ghi lại. Copy chọn lọc các file cấu hình + `src/app` sang repo; **không** ghi đè `AGENTS.md`, `CLAUDE.md`, `.claude/`, `docs/`, `.gitignore` (merge tay).
- [ ] **Step 2:** Cài dependency theo Tech Stack (dep: next, react, react-dom, @mui/material, @mui/material-nextjs, @emotion/react, @emotion/styled, @emotion/cache, @dnd-kit/core, @dnd-kit/utilities, zod; devDep: typescript@~5.9, @types/react, @types/react-dom, @types/node, eslint@^9, eslint-config-next@16.4.2, eslint-config-prettier, prettier, vitest@^4.1, @vitest/coverage-v8@^4.1, jsdom, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom@^6, @playwright/test@1.64.1). Chạy `npx playwright install chromium`.
- [ ] **Step 3:** Cấu hình:
  - `next.config.ts`: `reactStrictMode: true`, `images: { unoptimized: true }`, `devIndicators: false`, `headers()` trả CSP `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'self'` cho `/:path*`.
  - `eslint.config.mjs`: flat config từ template (`eslint-config-next/core-web-vitals` + `/typescript`) + `eslint-config-prettier` cuối; `no-unused-vars` cho phép tiền tố `_`; ignore `_baseline/**`, `.next/**`, `coverage/**`, `playwright-report/**`, `test-results/**`.
  - `.prettierrc`: copy nguyên `D:\personal_repo\littlehouse-project\.prettierrc`. `.prettierignore` thêm `_baseline`, `docs/changelogs.html`.
  - `.gitattributes`: `* text=auto eol=lf` + `*.mp4 *.jpg *.png *.webp *.woff2 *.ico binary`.
  - `.gitignore` thêm: `node_modules/`, `.next/`, `out/`, `coverage/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`, `next-env.d.ts`, `.env*.local`.
  - `vitest.config.ts`: theo mẫu `littlehouse-project/vitest.config.ts` — alias `@`, `globals: true`, `setupFiles: ["./test/setup.ts"]`, `server.deps.inline: [/@mui\//, "react-transition-group"]`, 2 project: `unit` (env node, include `src/**/*.test.ts`) và `dom` (env jsdom, include `src/**/*.test.tsx`). Loại `_baseline/**`, `e2e/**`.
  - `test/setup.ts`: jest-dom matchers, `cleanup` sau mỗi test, mock `next/navigation` (`useRouter` trả `{ push, replace, back, prefetch }` là `vi.fn()`, `usePathname`, `useParams`, `useSearchParams`), polyfill `ResizeObserver` và `matchMedia`.
  - `playwright.config.ts`: `testDir: "e2e"`, 1 project Desktop Chrome, `webServer: { command: "npm run build && npm run start", port: 3000, reuseExistingServer: !process.env.CI, timeout: 240_000 }`.
- [ ] **Step 4: Write the failing test** `src/app/page.test.tsx`:
```tsx
it("renders the Vietnamese product name", () => {
  render(<Home />);
  expect(screen.getByText(/Hồng Hồng phiêu lưu kí/)).toBeInTheDocument();
});
```
- [ ] **Step 5:** `npm run test:dom` → FAIL (chưa có chữ). Viết `src/app/page.tsx` tạm render "Hồng Hồng phiêu lưu kí"; `layout.tsx` có `<html lang="vi">`, metadata `title: "Hồng Hồng phiêu lưu kí · Heart Quest"`.
- [ ] **Step 6: Verify:** `npm run lint && npm run typecheck && npm run test && npm run build` — tất cả exit 0.
- [ ] **Step 7:** Cập nhật `AGENTS.md` §5 bằng danh sách scripts thật. Thêm entry D-13 "M0 scaffold" (version thực tế đã cài). Commit: `chore: scaffold Next.js 16 app with lint, typecheck, vitest and playwright`.

---

### Task 2: Design system + Providers + fonts

**Files:**
- Create: `src/styles/brand.config.ts`, `src/styles/semantic.ts`, `src/styles/color.ts`, `src/styles/theme.ts`, `src/styles/theme.test.ts`, `src/app/Providers.tsx`, `src/app/fonts.ts`
- Create (copy từ `D:\personal_repo\littlehouse-project\src\components\`, kèm `index.test.tsx` cạnh mỗi cái): `ModernButton`, `ModernDialog`, `ModernAlert`, `ModernSnackbar` (+ context), `ModernChip`, `ModernPanel`, `ModernEmptyState`, `ModernInformationCard`, `ModernHelpTooltip`, `PageContainer`, `LoadingOverlay`, `ModernTextField`, `ModernField`; `src/components/icons/` chỉ những icon mà các component trên import (+ `IconBase`, `types`, `useReducedMotion`).
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `createAppTheme(): Theme` (`src/styles/theme.ts`); `<Providers>{children}</Providers>`; font variables `--font-display` (Baloo 2), `--font-body` (Be Vietnam Pro), `--font-cert-title` (Grenze Gotisch), `--font-cert-body` (EB Garamond); export `certFonts: { title: NextFont; body: NextFont }` từ `src/app/fonts.ts`.

- [ ] **Step 1:** Gộp single-brand: ramps + fonts + semantic scheme từ `littlehouse src/brands/nha-nho.ts` (+ `types.ts`) vào `brand.config.ts`/`semantic.ts`. Giữ `radius/space/layout/motion`. Bỏ registry, skins, hostnames, email, social, `lessonTypeColors`, `richColorVars`. Thêm token game trong `semantic.ts`: `--lh-relic-gold` (ramp `premium`), `--lh-blood-red` (ramp `accent`).
- [ ] **Step 2: Write the failing test** `src/styles/theme.test.ts`:
```ts
it("exposes Nhà Nhỏ primary and the game accent vars", () => {
  const theme = createAppTheme();
  expect(theme.palette.primary.main).toBe("#1F5C43");
  expect(theme.cssVariables).toBeTruthy();
});
```
- [ ] **Step 3:** Port `theme.ts` (typography, shadows, palette, `createTheme({ cssVariables: true, colorSchemes: { light: … } })`, `declare module` cho `body3`, `caption1-3`, `neutral`). Chạy `npm run test:unit -- src/styles` → PASS.
- [ ] **Step 4:** Copy component + test; sửa import cho khớp cây mới; bỏ `useTranslation` (viết thẳng chuỗi tiếng Việt ở chỗ đang dùng key). `Providers.tsx` ("use client"): `AppRouterCacheProvider` từ `@mui/material-nextjs/v16-appRouter` với `options={{ key: "mui" }}` → `ThemeProvider theme={createAppTheme()}` → `CssBaseline` → `SnackbarProvider` → children. `fonts.ts`: `next/font/google` cho 4 font với `subsets: ["latin", "vietnamese"]`, `display: "swap"`, biến CSS như trên.
- [ ] **Step 5: Verify:** `npm run lint && npm run typecheck && npm run test` — mọi test component copy sang đều PASS; `npm run build` exit 0.
- [ ] **Step 6:** Commit: `feat(design): port Nhà Nhỏ tokens, theme and Modern components`.

---

### Task 3: Nội dung chương + domain thuần

**Files:**
- Create: `src/content/types.ts`, `src/content/chapters.ts`, `src/content/chapters.test.ts`, `src/domain/progress.ts`, `src/domain/progressActions.ts`, `src/domain/progressActions.test.ts`, `src/domain/scoring.ts`, `src/domain/scoring.test.ts`, `src/domain/progression.ts`, `src/domain/progression.test.ts`, `src/domain/player.ts`, `src/domain/player.test.ts`

**Interfaces:**
- Consumes: không.
- Produces (ngoài các type ở "Interfaces dùng chung"):
  - `CHAPTERS: readonly ChapterDef[]`, `getChapter(slug: string): ChapterDef | undefined`, `chapterMax(c: ChapterDef): number`, `parseLevelSegment(seg: string, c: ChapterDef): number | null`
  - `emptyProgress(): Progress`
  - `setPlayer(p, input: Player, now: string): Progress`, `markVideoWatched(p, slug, now): Progress`, `recordLevel(p, slug, level: number, outcome: Omit<LevelResult,"completedAt">, now): Progress`, `solveGate(p, now): Progress`, `issueCertificate(p, now): Progress`
  - `chapterRaw(p, slug): number`, `chapterScore(p, slug): number`, `totalScore(p): number`, `rankFor(total: number): string`, `chapterErrors(p, slug): number`, `chapterHints(p, slug): number`, `clearedCount(p): number`
  - `type AppRoute = {kind:"welcome"} | {kind:"map"} | {kind:"video"|"brief"|"reward"; chapter: ChapterSlug} | {kind:"level"; chapter: ChapterSlug; level: number} | {kind:"gate"} | {kind:"treasure"} | {kind:"certificate"}`
  - `canAccess(p: Progress, r: AppRoute): { ok: true } | { ok: false; redirect: string }`, `firstUnpassedLevel(p, slug): number | null`, `isChapterUnlocked(p, slug): boolean`
  - `normalizeName(raw: string): string` (trim + NFC + gộp khoảng trắng), `validatePlayer(name: string, className: string): { ok: true; value: Player } | { ok: false; field: "name" | "className"; message: string }`

- [ ] **Step 1:** `chapters.ts`: 3 chương, giá trị lấy nguyên văn từ `idx:36-38` (`name`, `label`, `theme`, `intro`, `rewardText`, `symbol`→`relicSymbol`, `reward`→`relicName`, `len`→`durationLabel`) và `idx:55` (`relicRole` theo thứ tự chương). `image: "/images/chapterN.jpg"`, `mp4: "/media/videoN.mp4"`, `youtubeId: null` (spec F2). `levels` (title = `tasks` ở `idx:36-38`):
  - vuong-quoc-mau: max `[40, 15, 20]`
  - phao-dai-mien-dich: max `[100, 100, 100, 100, 100]`
  - me-cung-trai-tim: max `[20, 50, 30]`
- [ ] **Step 2: Write failing tests** (`chapters.test.ts`, `scoring.test.ts`, `progression.test.ts`, `progressActions.test.ts`, `player.test.ts`) — tối thiểu các assertion sau:
```ts
expect(CHAPTERS.map(chapterMax)).toEqual([75, 500, 100]);
expect(parseLevelSegment("nhiem-vu-3", ch1)).toBe(3);
expect(parseLevelSegment("nhiem-vu-4", ch1)).toBeNull();
expect(parseLevelSegment("nhiem-vu-0", ch1)).toBeNull();
expect(parseLevelSegment("nhiem-vu-abc", ch1)).toBeNull();

// scoring: chapterScore = cleared ? clamp(round(raw/max*100),0,100) : 0
// ch1 raw 40+15+12 = 67 → round(67/75*100) = 89
expect(chapterScore(pWithCh1([40, 15, 12]), "vuong-quoc-mau")).toBe(89);
expect(rankFor(270)).toBe("Huyền thoại Sự sống");
expect(rankFor(269)).toBe("Chuyên gia Sự sống");
expect(rankFor(210)).toBe("Chuyên gia Sự sống");
expect(rankFor(209)).toBe("Nhà thám hiểm Sự sống");

// recordLevel: giữ lượt raw cao nhất (cả errors/hints của lượt đó); bằng điểm thì giữ lượt cũ
const a = recordLevel(p0, "vuong-quoc-mau", 1, { raw: 40, max: 40, errors: 1, hints: 0 }, T1);
const b = recordLevel(a, "vuong-quoc-mau", 1, { raw: 30, max: 40, errors: 0, hints: 2 }, T2);
expect(b.chapters["vuong-quoc-mau"].levels[1]).toMatchObject({ raw: 40, errors: 1, hints: 0, completedAt: T1 });
// clearedAt đặt khi đủ mọi level, chỉ một lần
// markVideoWatched / solveGate / issueCertificate giữ timestamp đầu tiên

// setPlayer (Q15): đổi tên → tiến độ mới; chỉ đổi lớp → giữ tiến độ
expect(setPlayer(withProgress, { name: "Khác", className: "8A1" }, T).chapters).toEqual(emptyProgress().chapters);
expect(setPlayer(withProgress, { name: "An", className: "8A2" }, T).chapters).toEqual(withProgress.chapters);

// progression
expect(canAccess(emptyProgress(), { kind: "map" })).toEqual({ ok: false, redirect: "/" });
expect(canAccess(withPlayer, { kind: "welcome" })).toEqual({ ok: false, redirect: "/ban-do" });
expect(canAccess(withPlayer, { kind: "video", chapter: "phao-dai-mien-dich" })).toEqual({ ok: false, redirect: "/ban-do" });
expect(canAccess(withPlayer, { kind: "brief", chapter: "vuong-quoc-mau" })).toEqual({ ok: false, redirect: "/vuong-quoc-mau" });
expect(canAccess(watchedCh1, { kind: "level", chapter: "vuong-quoc-mau", level: 3 }))
  .toEqual({ ok: false, redirect: "/vuong-quoc-mau/nhiem-vu-1" });
expect(canAccess(withPlayer, { kind: "gate" })).toEqual({ ok: false, redirect: "/ban-do" });
expect(canAccess(allCleared, { kind: "treasure" })).toEqual({ ok: false, redirect: "/cua-ai-cuoi" });
expect(canAccess(gateSolved, { kind: "certificate" })).toEqual({ ok: false, redirect: "/kho-bau" });

// player
expect(normalizeName("  Nguye\u0302\u0303n   An ")).toBe("Nguyễn An");
expect(validatePlayer("   ", "")).toMatchObject({ ok: false, field: "name" });
expect(validatePlayer("a".repeat(66), "")).toMatchObject({ ok: false, field: "name" });
expect(validatePlayer("An", "x".repeat(21))).toMatchObject({ ok: false, field: "className" });
```
  Luật `canAccess` đầy đủ: chưa có player ⇒ mọi route ≠ welcome về `/`. Chương mở khi `order === 1` hoặc chương trước có `clearedAt`. `video` cần chương mở. `brief` cần `videoWatchedAt` (nếu không → `/<slug>`). `level n` cần brief + mọi level < n có kết quả (nếu không → `/<slug>/nhiem-vu-<firstUnpassed>`). `reward` cần `clearedAt` (nếu không → level đầu chưa pass). `gate` cần cả 3 cleared (không → `/ban-do`). `treasure` cần `gateSolvedAt` (không → `/cua-ai-cuoi`). `certificate` cần `certificateIssuedAt` (không → `/kho-bau` nếu gate đã giải, ngược lại `/ban-do`).
- [ ] **Step 3:** `npm run test:unit -- src/content src/domain` → FAIL.
- [ ] **Step 4:** Implement các hàm thuần (không đọc `Date`, `window`; `now` truyền vào). Mọi reducer trả object mới, không mutate.
- [ ] **Step 5: Verify:** `npm run lint && npm run typecheck && npm run test:unit` → PASS.
- [ ] **Step 6:** Commit: `feat(domain): chapter content, scoring, progression and progress reducers`.

---

### Task 4: Storage + progress store

**Files:**
- Create: `src/storage/ProgressRepository.ts`, `src/storage/LocalStorageProgressRepository.ts`, `src/storage/LocalStorageProgressRepository.test.ts`, `src/storage/MemoryProgressRepository.ts`, `src/storage/progressSchema.ts`, `src/storage/progressStore.ts`, `src/storage/progressStore.test.ts`, `src/storage/ProgressProvider.tsx`, `src/storage/ProgressProvider.test.tsx`

**Interfaces:**
- Consumes: Task 3 (`Progress`, `emptyProgress`, các reducer).
- Produces:
  - `interface ProgressRepository { load(): Promise<Progress | null>; save(p: Progress): Promise<void>; reset(): Promise<void>; readonly persistent: boolean }`
  - `STORAGE_KEY = "heart_quest_progress"`
  - `createProgressStore(repo: ProgressRepository, clock?: () => string)` → `{ subscribe(cb): () => void; getSnapshot(): StoreState; dispatch(action: ProgressAction): Promise<void> }`
  - `type StoreState = { status: "loading" } | { status: "ready"; progress: Progress; persistent: boolean }`
  - `type ProgressAction = { type: "setPlayer"; player: Player } | { type: "markVideoWatched"; chapter: ChapterSlug } | { type: "recordLevel"; chapter: ChapterSlug; level: number; outcome: Omit<LevelResult, "completedAt"> } | { type: "solveGate" } | { type: "issueCertificate" } | { type: "reset" }`
  - `<ProgressProvider repo?>`, `useProgress(): StoreState`, `useProgressDispatch(): (a: ProgressAction) => Promise<void>`

- [ ] **Step 1: Write failing tests:**
```ts
it("returns null and keeps working when stored JSON is corrupt", async () => {
  localStorage.setItem(STORAGE_KEY, "{not json");
  expect(await new LocalStorageProgressRepository().load()).toBeNull();
});
it("rejects data that fails the schema (e.g. negative raw)", async () => { /* … */ });
it("reports persistent=false when accessing localStorage throws", () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => { throw new DOMException("denied", "SecurityError"); });
  expect(createDefaultRepository().persistent).toBe(false); // falls back to MemoryProgressRepository
});
it("swallows QuotaExceededError on save and flips persistent to false", async () => { /* … */ });
it("store starts loading, then ready with emptyProgress when nothing stored", async () => { /* … */ });
it("dispatch(recordLevel) persists via repo.save", async () => { /* … */ });
it("reloads when a 'storage' event for STORAGE_KEY arrives (other tab)", async () => { /* … */ });
```
  `ProgressProvider.test.tsx`: khi `persistent === false` hiện `ModernAlert` với text đúng "Tiến độ sẽ không được lưu trên thiết bị này."
- [ ] **Step 2:** `npm run test -- src/storage` → FAIL.
- [ ] **Step 3:** Implement. `progressSchema.ts` dùng zod mô tả `Progress` (raw/max/errors/hints là số nguyên ≥ 0, `raw ≤ max`). `createDefaultRepository()` thử truy cập `window.localStorage` trong try/catch, lỗi ⇒ `MemoryProgressRepository` (`persistent: false`). `useProgress` dùng `useSyncExternalStore(subscribe, getSnapshot, () => LOADING)` với `LOADING` là hằng (cùng tham chiếu). Không dùng Zustand.
- [ ] **Step 4: Verify:** `npm run lint && npm run typecheck && npm run test -- src/storage` → PASS.
- [ ] **Step 5:** Commit: `feat(storage): progress repository, store and provider`.

---

### Task 5: Audio service

**Files:**
- Create: `src/audio/engine.ts`, `src/audio/settings.ts`, `src/audio/settings.test.ts`, `src/audio/AudioProvider.tsx`, `src/audio/AudioProvider.test.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `type Sfx = "success" | "error" | "tap" | "fanfare"`
  - `AUDIO_KEY = "heart_quest_audio"`, `loadAudioSettings(): { music: boolean; sfx: boolean }` (mặc định `{ music: false, sfx: true }`), `saveAudioSettings(s)`
  - `<AudioProvider>`, `useAudio(): { music: boolean; sfx: boolean; toggleMusic(): void; toggleSfx(): void; play(s: Sfx): void }`, `useMusicScene(): void` (gọi ở trang bản đồ / phần thưởng / kho báu — nhạc chỉ phát khi có scene đang mount và `music === true`)

- [ ] **Step 1: Write failing tests:** settings mặc định `{music:false, sfx:true}`; lưu/đọc lại; JSON hỏng ⇒ mặc định. DOM: bấm nút "Bật nhạc" đổi nhãn thành "Tắt nhạc" và lưu.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `engine.ts` port WebAudio từ `idx:61-65` (`beep`, `successTone`, `badTone`, vòng nhạc `notes` ở `idx:39`, chu kỳ 340 ms). `AudioContext` tạo lười ở lần `play()`/`toggleMusic()` đầu tiên (cử chỉ người dùng) và `resume()` nếu `suspended`. Dừng nhạc khi `document.hidden`. Âm thanh riêng của từng game (`g1:18`, `g2:20-28`, `g3:812-887`) **không** port — dùng 4 `Sfx` chung (spec Q13).
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test -- src/audio` → PASS.
- [ ] **Step 5:** Commit: `feat(audio): shared WebAudio service with music and sfx toggles`.

---

### Task 6: Certificate core (PDF, CSV, co chữ, vẽ canvas)

**Files:**
- Create: `src/features/certificate/pdf.ts`, `pdf.test.ts`, `csv.ts`, `csv.test.ts`, `fit.ts`, `fit.test.ts`, `draw.ts`, `data.ts`, `data.test.ts`

**Interfaces:**
- Consumes: Task 3 (`Progress`, `totalScore`, `rankFor`, `chapterScore`, `chapterErrors`, `chapterHints`, `clearedCount`).
- Produces:
  - `pdfFromJpeg(jpeg: Uint8Array, width: number, height: number): Uint8Array`
  - `sanitizeCell(v: string | number): string`, `toCsv(rows: (string | number)[][]): string`
  - `fitFontSize(measure: (sizePx: number) => number, maxWidth: number, maxSize?: number, minSize?: number): number` (mặc định 97 → 40)
  - `interface CertificateData { name: string; classLabel: string; rank: string; total: number; completedDate: string }`
  - `certificateData(p: Progress, locale?: "vi-VN"): CertificateData`, `resultRows(p: Progress): (string | number)[][]`
  - `drawCertificate(ctx: CanvasRenderingContext2D, data: CertificateData, fonts: { title: string; body: string }): void` (canvas 1684×1190)
  - Hằng tên file: `PDF_FILENAME = "HongHongPhieuLuuKi_GiayChungNhan.pdf"`, `CSV_FILENAME = "HongHongPhieuLuuKi_KetQua.csv"`

- [ ] **Step 1: Write failing tests:**
```ts
// pdf: port nguyên idx:70, tách khỏi canvas
const bytes = pdfFromJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 1684, 1190);
const text = new TextDecoder("latin1").decode(bytes);
expect(text.startsWith("%PDF-1.4")).toBe(true);
expect(text).toContain("/MediaBox [0 0 842 595]");
expect(text).toContain("/Width 1684 /Height 1190");
expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
// mỗi offset trong bảng xref trỏ đúng "<n> 0 obj"
const startxref = Number(/startxref\n(\d+)/.exec(text)![1]);
expect(text.slice(startxref, startxref + 4)).toBe("xref");

// csv
expect(toCsv([["a\"b", 1]])).toBe("\ufeff\"a\"\"b\",\"1\"");
expect(toCsv([["x"], ["y"]])).toBe("\ufeff\"x\"\r\n\"y\"");
expect(sanitizeCell("=SUM(A1)")).toBe("'=SUM(A1)");
for (const c of ["+1", "-1", "@a"]) expect(sanitizeCell(c).startsWith("'")).toBe(true);

// resultRows: header 9 cột baseline (idx:66) + 6 cột mới
expect(resultRows(p)[0]).toEqual(["Họ tên","Lớp","Chặng 1","Chặng 2","Chặng 3","Tổng điểm","Số bảo vật","Danh hiệu","Ngày",
  "Lỗi chặng 1","Gợi ý chặng 1","Lỗi chặng 2","Gợi ý chặng 2","Lỗi chặng 3","Gợi ý chặng 3"]);

// fit
expect(fitFontSize((s) => s * 10, 800)).toBe(80);
expect(fitFontSize((s) => s * 100, 800)).toBe(40); // không nhỏ hơn min

// data
expect(certificateData(p).name).toBe("NGUYỄN VĂN AN");          // toLocaleUpperCase("vi-VN")
expect(certificateData(noClass).classLabel).toBe("Nhà thám hiểm");
expect(certificateData(p).completedDate).toBe("20/10/2026");    // từ certificateIssuedAt, định dạng vi-VN
```
- [ ] **Step 2:** `npm run test:unit -- src/features/certificate` → FAIL.
- [ ] **Step 3:** Implement. `draw.ts` (không unit test, kiểm ở Task 18): phong cách cuộn giấy da (spec Q16, §5.10) — nền gradient giấy + nhiễu nhẹ vẽ bằng path, hai đầu cuộn trên/dưới, viền mực nâu, dấu sáp đỏ; huy hiệu 3 bảo vật vẽ bằng path (không emoji); tiêu đề font `fonts.title`, nội dung `fonts.body`; cỡ tên = `fitFontSize(s => { ctx.font = …; return ctx.measureText(name).width }, 1684 - 2*160)`. Văn bản cố định:
  - kicker "♥ HEART QUEST · KHOA HỌC TỰ NHIÊN 8", tiêu đề "GIẤY CHỨNG NHẬN", "NHÀ THÁM HIỂM SỰ SỐNG", "Trao tặng học sinh"
  - thân: "Đã xuất sắc hoàn thành hành trình Giải cứu cơ thể – Mật mã Sự sống, vượt qua ba vùng đất và khôi phục Hệ thống Sự sống."
  - chân: `rank`, "`total` / 300 điểm", "Ngày hoàn thành: `completedDate`", "3 / 3 vùng đất đã giải cứu", chữ ký "Hồng Hồng phiêu lưu kí".
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Commit: `feat(certificate): pdf writer, csv export, name fitting and parchment renderer`.

---

### Task 7: Shell — layout, HUD, guard, welcome, bản đồ, giới thiệu nhiệm vụ, phần thưởng

**Files:**
- Create: `src/app/layout.tsx` (modify), `src/app/page.tsx` (modify), `src/app/not-found.tsx`, `src/app/ban-do/page.tsx`, `src/app/[chuong]/layout.tsx`, `src/app/[chuong]/nhiem-vu/page.tsx`, `src/app/[chuong]/phan-thuong/page.tsx`
- Create: `src/features/shell/Hud.tsx`, `Hud.test.tsx`, `RouteGuard.tsx`, `RouteGuard.test.tsx`, `ProfileDialog.tsx`, `ProfileDialog.test.tsx`, `WelcomeForm.tsx`, `WelcomeForm.test.tsx`, `MapBoard.tsx`, `MapBoard.test.tsx`, `ChapterBrief.tsx`, `ChapterReward.tsx`, `ChapterReward.test.tsx`, `Confetti.tsx`
- Create: `src/features/shell/chapterExtras.ts` (slot cho nội dung thêm ở trang phần thưởng — Task 16 điền "5 bài học")

**Interfaces:**
- Consumes: Task 2 (Modern*), Task 3, Task 4, Task 5 (`useMusicScene`, `useAudio`).
- Produces:
  - `<RouteGuard route={AppRoute}>{children}</RouteGuard>` — `loading` ⇒ skeleton (không render children); `canAccess` sai ⇒ `router.replace(redirect)` và không render children.
  - `[chuong]/layout.tsx`: `generateStaticParams()` → 3 slug, `export const dynamicParams = false`.
  - `<Confetti count={number} />` — không render gì khi `prefers-reduced-motion: reduce`.
  - `rewardExtras: Partial<Record<ChapterSlug, React.ComponentType>>` trong `chapterExtras.ts`.

- [ ] **Step 1: Write failing DOM tests:**
```tsx
it("RouteGuard renders nothing secret while loading", () => { /* store loading → queryByText("BÍ MẬT") null */ });
it("RouteGuard replaces to redirect and never renders children", () => {
  /* progress không có player, route map → expect(replace).toHaveBeenCalledWith("/"); children absent */
});
it("WelcomeForm requires a name and focuses it", async () => { /* submit rỗng → focus #studentName, không dispatch */ });
it("WelcomeForm submits normalized player then navigates to /ban-do", async () => {});
it("ProfileDialog: changing name asks confirmation before creating a new profile", async () => {});
it("ProfileDialog: changing only class keeps progress", async () => {});
it("MapBoard shows chapter 2 locked until chapter 1 cleared", () => {
  /* nút 'PHÁO ĐÀI MIỄN DỊCH' disabled, nhãn '🔒 Khóa'; ch1 nhãn '▶ Khám phá' */
});
it("MapBoard gate button: '🔒 Chưa mở khóa' → '🔑 MỞ CỔNG KHO BÁU' → '🏆 XEM GIẤY CHỨNG NHẬN'", () => {});
it("ChapterReward shows relic, score '⭐ 89 / 100 điểm' and Hồng Hồng quote", () => {});
it("Hud shows '⭐ 0 / 300' and the player's name", () => {});
```
- [ ] **Step 2:** Run `npm run test:dom -- src/features/shell` → FAIL.
- [ ] **Step 3:** Implement theo copy của baseline (`idx:21-31`, render `idx:45-46`, brief `idx:49`, reward `idx:53`), bỏ chữ "AI", và viết lại câu ở `idx:23` "Hoạt động trên thiết bị, không cần tài khoản." thành "Tiến độ được lưu tự động." và `idx:24` "Tiến độ được lưu trên thiết bị đang sử dụng." thành "Tiến độ của bạn được lưu tự động." (spec Q21). Footer: "HỒNG HỒNG PHIÊU LƯU KÍ · HÀNH TRÌNH KHÁM PHÁ SỰ SỐNG · KHTN 8".
  - HUD (`Hud.tsx`): tên, tổng điểm, nút Nhạc + Hiệu ứng (`useAudio`), nút "🗺️ Bản đồ" (ẩn ở `/` và `/ban-do`), nút "👤 Hồ sơ" mở `ProfileDialog` (đổi tên/lớp theo Q15; nút "Người chơi mới" với `ModernDialog` dùng nguyên câu `idx:71` "Bắt đầu cho người chơi mới? Tiến độ hiện tại trên thiết bị sẽ được xóa. Hãy tải giấy chứng nhận và kết quả trước khi tiếp tục.").
  - `/`: `WelcomeForm` bọc trong `RouteGuard route={{kind:"welcome"}}`.
  - `/ban-do`: `MapBoard` + `useMusicScene()`. Ảnh chương dùng `next/image` (unoptimized).
  - `/[chuong]/nhiem-vu`: `ChapterBrief` (intro + danh sách level đánh số), nút "⚡ VƯỢT THỬ THÁCH" → `/<slug>/nhiem-vu-<firstUnpassed ?? 1>`.
  - `/[chuong]/phan-thuong`: `ChapterReward` + `<Confetti count={32} />` + `useMusicScene()` + `rewardExtras[slug]`.
  - Đổi route ⇒ focus vào `h1` của trang.
  - Layout giữ được ở 360 px: không có phần tử rộng cố định > viewport.
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test:dom -- src/features/shell` → PASS; `npm run build` exit 0 (3 slug được prerender, slug lạ → 404 tiếng Việt "Không tìm thấy trang").
- [ ] **Step 5:** Commit: `feat(shell): welcome, map, brief, reward pages with route guard and HUD`.

---

### Task 8: Video chương (mp4 + điều khiển lai)

**Files:**
- Create: `src/features/video/PlayerAdapter.ts`, `src/features/video/Mp4Adapter.ts`, `src/features/video/StoryVideo.tsx`, `src/features/video/StoryVideo.test.tsx`, `src/features/video/FakePlayerAdapter.ts`, `src/features/video/chooseSource.ts`, `src/features/video/chooseSource.test.ts`, `src/app/[chuong]/page.tsx`

**Interfaces:**
- Consumes: Task 3 (`ChapterDef`, `canAccess`), Task 4 (dispatch `markVideoWatched`), Task 7 (`RouteGuard`).
- Produces:
  - `interface PlayerAdapter { play(): void; pause(): void; seekTo(sec: number): void; currentTime(): number; isPlaying(): boolean; onEnded(cb: () => void): () => void; onStateChange(cb: () => void): () => void; destroy(): void }`
  - `type VideoSource = "youtube" | "mp4"`; `chooseSource(input: { youtubeId: string | null; online: boolean; youtubeFailed: boolean }): VideoSource`
  - `<StoryVideo chapter={ChapterDef} mode={"first" | "review"} onEnded={() => void} adapterFactory?={…} />` (Task 19 thêm nhánh YouTube qua `adapterFactory`)

- [ ] **Step 1: Write failing tests:**
```ts
expect(chooseSource({ youtubeId: null, online: true, youtubeFailed: false })).toBe("mp4");
expect(chooseSource({ youtubeId: "abc", online: false, youtubeFailed: false })).toBe("mp4");
expect(chooseSource({ youtubeId: "abc", online: true, youtubeFailed: true })).toBe("mp4");
expect(chooseSource({ youtubeId: "abc", online: true, youtubeFailed: false })).toBe("youtube");
```
```tsx
it("first mode shows only Phát/Tạm dừng, Lùi 10 giây, Xem lại từ đầu and no next button", () => {
  // getByRole("button", { name: "Phát" }), { name: "Lùi 10 giây" }, { name: "Xem lại từ đầu" }
  // queryByRole("button", { name: /Bước vào nhiệm vụ/ }) === null
});
it("Lùi 10 giây at 6s seeks to 0", () => { /* fake.currentTime = 6 → seekTo(0) */ });
it("calls onEnded once when the adapter ends", () => {});
it("review mode renders a native <video controls>", () => {});
it("mp4 first mode snaps seeking beyond the furthest watched point back", () => {});
```
  Trang `[chuong]/page.tsx` (DOM test trong cùng file test hoặc `page.test.tsx`): sau `ended` nút "⚡ BƯỚC VÀO NHIỆM VỤ" xuất hiện và `markVideoWatched` được dispatch; chương đã xem/cleared ⇒ `mode="review"` và nút hiện ngay.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Không autoplay. `<video playsInline preload="metadata" poster={chapter.image} crossOrigin="anonymous">`; mode `first`: không thuộc tính `controls`, theo dõi `maxReached` qua `timeupdate`, chặn `seeking` vượt `maxReached`. Thanh tiến độ chỉ hiển thị (không kéo được). Tiêu đề/nhãn/thời lượng lấy từ `chapter` (`idx:25`). Trạng thái: "Nhấn ▶ để xem câu chuyện của Hồng Hồng." → khi hết: "Video đã kết thúc. Nhiệm vụ của Hồng Hồng đang chờ bạn!" + `play("success")`.
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test -- src/features/video` → PASS.
- [ ] **Step 5:** Commit: `feat(video): story video with first-watch custom controls and mp4 source`.

---

### Task 9: Game engine + trang level

**Files:**
- Create: `src/games/engine/types.ts`, `src/games/engine/useLevelSession.ts`, `src/games/engine/useLevelSession.test.tsx`, `src/games/engine/LevelShell.tsx`, `src/games/engine/LevelShell.test.tsx`, `src/games/engine/useLeaveGuard.tsx`, `src/games/engine/useLeaveGuard.test.tsx`, `src/games/engine/rng.ts`, `src/games/engine/rng.test.ts`, `src/games/registry.ts`, `src/games/StubLevel.tsx` (chỉ dùng trong test), `src/app/[chuong]/[nhiemVu]/page.tsx`, `src/app/[chuong]/[nhiemVu]/page.test.tsx`

**Interfaces:**
- Consumes: Task 3, 4, 5, 7.
- Produces:
  - `LevelOutcome`, `LevelProps` (xem "Interfaces dùng chung").
  - `useLevelSession(max: number)` → `{ raw, errors, hints, done, award(n: number): void, penalize(n: number): void /* sàn 0 trong level (Q3) */, addError(): void, addHint(): void, complete(): LevelOutcome | null /* trả null nếu đã complete */ }` — `raw` không vượt `max`.
  - `shuffle<T>(xs: readonly T[], rng: () => number): T[]` (Fisher–Yates, không mutate).
  - `<LevelShell title step total errors hints feedback={{ tone: "info"|"success"|"error"; text: string } | null} actions={ReactNode}>{children}</LevelShell>` — tiêu đề "NHIỆM VỤ {step} / {total}", vùng feedback `role="status" aria-live="polite"`.
  - `useLeaveGuard(active: boolean)` → `{ confirmNavigate(href: string): void; dialog: ReactNode }`: `active` ⇒ `beforeunload` bật; điều hướng trong app qua `confirmNavigate` mở `ModernDialog` với câu nguyên văn `idx:51` "Thoát chặng đang chơi? Tiến độ các nhiệm vụ trong chặng chưa hoàn thành có thể bị mất." Back trình duyệt không chặn (spec F4).
  - `registry.ts`: `getLevelComponent(slug: ChapterSlug, level: number): React.ComponentType<LevelProps> | null` (dùng `next/dynamic`; level chưa port trả `null` ⇒ trang hiện "Nhiệm vụ đang được xây dựng").

- [ ] **Step 1: Write failing tests:**
```ts
// useLevelSession (renderHook)
award(10); penalize(3); penalize(30); // sàn 0
expect(result.current.raw).toBe(0);
award(50) with max 40 → raw 40
expect(complete()).toEqual({ raw: 40, max: 40, errors: 0, hints: 0 });
expect(complete()).toBeNull(); // lần 2
// rng
expect(shuffle([1,2,3,4], seeded(1))).toEqual(shuffle([1,2,3,4], seeded(1)));
```
```tsx
// page: onComplete → dispatch recordLevel → router.push next level, or '/<slug>/phan-thuong' after last
// page: double onComplete → dispatch called once
// useLeaveGuard: active → confirmNavigate shows dialog text; "Ở lại" closes; "Thoát" pushes href
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Trang level: `RouteGuard` với `{kind:"level"}`; `parseLevelSegment` null ⇒ `notFound()`; `generateStaticParams` sinh đủ cặp `{chuong, nhiemVu}` từ `CHAPTERS`, `dynamicParams = false`. Remount component theo `key={slug-level-attempt}` khi bấm "Chơi lại nhiệm vụ". Sau `onComplete`: `play("success")`, chờ 450 ms rồi chuyển.
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test -- src/games/engine src/app` → PASS; `npm run build` → các route `nhiem-vu-<n>` được prerender (75/500/100 tương ứng 3/5/3 level).
- [ ] **Step 5:** Thêm D-14 "M1 shell + engine xong". Commit: `feat(games): level engine, leave guard and level route`.

---

### Task 10: Mê cung Trái tim — nhiệm vụ 1 & 3

**Files:**
- Create: `src/games/me-cung-trai-tim/content.ts`, `HeartLevel.tsx`, `HeartLevel.test.tsx`, `FixMapLevel.tsx`, `FixMapLevel.test.tsx`, `HeartSvg.tsx`
- Modify: `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9 (`LevelProps`, `useLevelSession`, `LevelShell`), Task 5 (`useAudio().play`).
- Produces: `HeartLevel: ComponentType<LevelProps>` (level 1, max 20), `FixMapLevel` (level 3, max 30); `content.ts` export dữ liệu nguyên văn từ `g3:702-797` (câu hỏi buồng tim, 3 lỗi bản đồ + giải thích).

- [ ] **Step 1: Write failing tests:**
```tsx
it("HeartLevel: tapping chambers RA→RV→LA→LV completes with 20/20, 0 errors", async () => {
  // dùng getByRole("button", { name: "Tâm nhĩ phải" }) … theo nhãn trong g3
  expect(onComplete).toHaveBeenCalledWith({ raw: 20, max: 20, errors: 0, hints: 0 });
});
it("HeartLevel: a wrong chamber increments errors, shows explanation, no point loss", async () => {
  // → { raw: 20, max: 20, errors: 1, hints: 0 }
});
it("HeartLevel: chambers are operable with Enter/Space", async () => {});
it("FixMapLevel: fixing 3 errors via select completes with 30/30", async () => {});
it("FixMapLevel: wrong select increments errors without deducting", async () => {});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port từ `g3` (`renderHeart` g3:958, `renderFix` g3:1238, `wrong` g3:941, SVG + CSS liên quan). Mỗi mục đúng `award(5)` (level 1) / `award(10)` (level 3); sai `addError()` + hiện giải thích, không trừ điểm (Q5). Sửa dòng chữ "Chọn đúng ngay: 5 điểm" (g3:967) thành "Mỗi lựa chọn đúng: 5 điểm". SVG chuyển thành JSX, màu qua token. Không port màn bắt đầu/kết thúc, CSV, nhạc riêng của game (Q19, Q20, Q13).
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test:dom -- src/games/me-cung-trai-tim` → PASS.
- [ ] **Step 5:** Commit: `feat(game3): heart chambers and circulation fix levels`.

### Task 11: Mê cung Trái tim — nhiệm vụ 2

**Files:**
- Create: `src/games/me-cung-trai-tim/RouteLevel.tsx`, `RouteLevel.test.tsx`, `CirculationSvg.tsx`
- Modify: `src/games/me-cung-trai-tim/content.ts`, `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9, Task 10 (`content.ts`).
- Produces: `RouteLevel` (level 2, max 50).

- [ ] **Step 1: Write failing tests:** đi đúng 5 ngã rẽ ⇒ `{ raw: 50, max: 50, errors: 0, hints: 0 }`; một lựa chọn sai ⇒ `errors: 1`, vẫn 50, hiện gợi ý của ngã rẽ đó; nút lựa chọn có accessible name đúng chữ trong `g3`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `renderRoute`/`svgRoute` (g3:1009-1237): sơ đồ 11 nút, 5 ngã rẽ × 3 lựa chọn, mỗi ngã đúng `award(10)`. Sơ đồ co theo chiều rộng (viewBox), không gây cuộn ngang ở 360 px.
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Commit: `feat(game3): circulation route level`.

---

### Task 12: Vương quốc Máu — nhiệm vụ 1 & 2

**Files:**
- Create: `src/games/vuong-quoc-mau/content.ts`, `DecodeCellsLevel.tsx`, `DecodeCellsLevel.test.tsx`, `MatchFunctionsLevel.tsx`, `MatchFunctionsLevel.test.tsx`, `src/games/engine/TapOrDrag.tsx`, `src/games/engine/TapOrDrag.test.tsx`
- Modify: `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9.
- Produces:
  - `content.ts`: `parts`, `clues`, `fns`, `answers`, `clot`, các câu gợi ý/phản hồi nguyên văn từ `g1:16`, `g1:20-25`, `g1:29`, `g1:34`. **Không** port `cases` (code chết, Q4).
  - `<TapOrDrag items targets onPlace(itemId, targetId)>`: kéo thả bằng `@dnd-kit/core` (Pointer + Touch + Keyboard sensors) **và** chạm chọn item → chạm target; dùng lại ở Task 13.
  - `DecodeCellsLevel` (level 1, max 40), `MatchFunctionsLevel` (level 2, max 15).

- [ ] **Step 1: Write failing tests:**
```tsx
it("DecodeCells: 4 correct answers → 40/40", async () => {});
it("DecodeCells: wrong at 0 points costs nothing (floor 0 per level), then correct → 40, errors 1", async () => {
  // Q3: sàn 0 riêng level
});
it("DecodeCells: hint costs 2 and counts hints", async () => { /* đúng 1 câu (10) → gợi ý → 8, hints 1 */ });
it("MatchFunctions: all 4 pairs correct → 15/15", async () => {});
it("MatchFunctions: any wrong pair costs 3 once and marks wrong cells", async () => {});
it("TapOrDrag: tap item then tap target calls onPlace", async () => {});
it("TapOrDrag: keyboard Space to pick, arrows + Space to drop calls onPlace", async () => {});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `g1:19-29, 34` (`pick`, `render`, `bindPairs`, `markWrong`, `markRight`, `hint`, `check`). Luật: đúng một câu L1 `award(10)`; sai `addError()` + `penalize(3)`; gợi ý `addHint()` + `penalize(2)`, nút gợi ý ẩn sau khi đúng; L2 đủ 4 cặp mới kiểm tra, đúng `award(15)`, sai `addError()` + `penalize(3)` một lần.
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test:dom -- src/games/vuong-quoc-mau src/games/engine` → PASS.
- [ ] **Step 5:** Commit: `feat(game1): decode cells and match functions levels with tap-or-drag`.

### Task 13: Vương quốc Máu — nhiệm vụ 3

**Files:**
- Create: `src/games/vuong-quoc-mau/RepairVesselLevel.tsx`, `RepairVesselLevel.test.tsx`
- Modify: `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9, Task 12 (`TapOrDrag`, `content.ts`).
- Produces: `RepairVesselLevel` (level 3, max 20).

- [ ] **Step 1: Write failing tests:** thả đúng tiểu cầu 4 lần rồi sắp đúng 4 bước đông máu (bắt đầu từ thứ tự `[2,0,3,1]`) ⇒ `{ raw: 20, max: 20, errors: 0, hints: 0 }`; thả hồng cầu/bạch cầu ⇒ `errors +1`, `penalize(3)`, hiện câu phản hồi nguyên văn; kiểm tra sai thứ tự ⇒ `errors +1`, `penalize(3)`; nút ↑/↓ có accessible name.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `g1:23, 31-32` (`bindClotCells`, `dropCell`, `drawOrder`, `check`). Điểm `award(20)` khi thứ tự đúng. Gợi ý của level 3 theo `g1:34`.
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Commit: `feat(game1): repair vessel level`.

---

### Task 14: Pháo đài Miễn dịch — nhiệm vụ 1 & 2

**Files:**
- Create: `src/games/phao-dai-mien-dich/content.ts`, `scoring.ts`, `scoring.test.ts`, `useImmuneLevel.ts`, `IntrusionLevel.tsx`, `IntrusionLevel.test.tsx`, `DispatchLevel.tsx`, `DispatchLevel.test.tsx`
- Modify: `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9.
- Produces:
  - `immuneLevelScore(errors: number): number` = `max(35, 100 − min(65, errors × 15))` (g2:29).
  - `useImmuneLevel()` → `{ errors, hints, addError(), takeHint(): void /* errors+1 và hints+1 (Q6) */, finish(): LevelOutcome /* raw = immuneLevelScore(errors), max 100 */ }`.
  - `content.ts`: 5 bộ (instruction, guide, hint) `g2:33`, nội dung `level1`–`level5`, 5 bài học `g2:71`. **Không** port ký hiệu ■ và tình huống 2 (Q4).
  - `IntrusionLevel` (level 1), `DispatchLevel` (level 2).

- [ ] **Step 1: Write failing tests:**
```ts
expect([0,1,2,3,4,5,9].map(immuneLevelScore)).toEqual([100,85,70,55,40,35,35]);
```
```tsx
it("Intrusion: tap the 3 bacteria then answer MCQ → 100", async () => { /* rng seeded; tìm theo accessible name */ });
it("Intrusion: tapping a non-bacterium counts an error → 85", async () => {});
it("Intrusion: using a hint → errors 1, hints 1 → raw 85", async () => {});
it("Dispatch: path 22→6/13/18 via adjacent cells + MCQ → 100", async () => {});
it("Dispatch: non-adjacent move counts an error", async () => {});
it("Dispatch: arrow keys move the white cell", async () => {});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `level1` (g2:35: 16 mẫu CSS, xáo bằng `shuffle(…, rng)`, 3 vi khuẩn, MCQ) và `level2` (g2:37: lưới 5×5, xuất phát ô 22, mục tiêu 6/13/18, khoảng cách Manhattan = 1, MCQ). Thêm điều khiển bàn phím (baseline g2 không có). Mỗi mẫu/ô là `button` có accessible name.
- [ ] **Step 4: Verify:** lint, typecheck, `npm run test -- src/games/phao-dai-mien-dich` → PASS.
- [ ] **Step 5:** Commit: `feat(game2): intrusion and dispatch levels`.

### Task 15: Pháo đài Miễn dịch — nhiệm vụ 3 & 4

**Files:**
- Create: `src/games/phao-dai-mien-dich/AntigenLevel.tsx`, `AntigenLevel.test.tsx`, `MemoryLevel.tsx`, `MemoryLevel.test.tsx`, `src/games/engine/useCountdown.ts`, `src/games/engine/useCountdown.test.ts`
- Modify: `src/games/registry.ts`

**Interfaces:**
- Consumes: Task 9, Task 14 (`useImmuneLevel`, `content.ts`).
- Produces: `useCountdown(seconds: number, opts: { running: boolean; onExpire(): void })` → `{ remaining: number; reset(): void }` — đo bằng thời gian thực (`performance.now()`), **tạm dừng khi `document.hidden`** (Q11); `AntigenLevel` (level 3), `MemoryLevel` (level 4).

- [ ] **Step 1: Write failing tests:**
```ts
// fake timers + mock performance.now
it("counts down 15s and calls onExpire once", () => {});
it("pauses while document.hidden and resumes after", () => {});
```
```tsx
it("Antigen: round 1 + round 2 (timed) + MCQ all correct → 100", async () => {});
it("Antigen: timeout in round 2 counts 1 error and offers 'Thử lại'", async () => {});
it("Memory: tapping 4 events in order + MCQ → 100", async () => {});
it("Memory: wrong order resets the sequence and counts an error", async () => {});
it("Memory: undo removes the last pick without an error", async () => {});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `level3` (g2:39-66: ghép ký hiệu ▲● 2 vòng, vòng 2 có đồng hồ 15 giây; bỏ `runId` — dùng cleanup của effect) và `level4` (g2:68: đồ thị SVG, 4 sự kiện theo thứ tự, hoàn tác/làm lại, MCQ). Nội dung S1 (ghép ký hiệu giống nhau) giữ nguyên văn (Q22).
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Commit: `feat(game2): antigen and immune memory levels`.

### Task 16: Pháo đài Miễn dịch — nhiệm vụ 5 + "5 bài học"

**Files:**
- Create: `src/games/phao-dai-mien-dich/VaccineLevel.tsx`, `VaccineLevel.test.tsx`, `src/games/phao-dai-mien-dich/Lessons.tsx`, `Lessons.test.tsx`
- Modify: `src/games/registry.ts`, `src/features/shell/chapterExtras.ts`

**Interfaces:**
- Consumes: Task 7 (`rewardExtras`), Task 14.
- Produces: `VaccineLevel` (level 5); `rewardExtras["phao-dai-mien-dich"] = Lessons`.

- [ ] **Step 1: Write failing tests:** chọn đúng tập nhận định (checkbox) + câu lý giải ⇒ 100; sai ⇒ báo "thiếu N, thừa M" đúng câu chữ g2:70 và `errors +1`; `Lessons` render đủ 5 bài học nguyên văn g2:71 dưới tiêu đề "5 BÀI HỌC CỦA BIỆT ĐỘI MIỄN DỊCH".
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `level5` (g2:70, chỉ tình huống 1) và phần bài học của `end` (g2:71); bỏ danh hiệu riêng của game 2 (Q19).
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Thêm D-15 "3 game đã port" (ghi các lệch có chủ đích: sàn 0 theo level, hints game 2, bỏ code chết). Commit: `feat(game2): vaccine shield level and lessons on reward page`.

---

### Task 17: Cửa ải cuối + kho báu

**Files:**
- Create: `src/features/gate/GateBoard.tsx`, `GateBoard.test.tsx`, `src/app/cua-ai-cuoi/page.tsx`, `src/features/treasure/TreasureChest.tsx`, `TreasureChest.test.tsx`, `src/app/kho-bau/page.tsx`

**Interfaces:**
- Consumes: Task 3 (`CHAPTERS[i].relicName/relicSymbol/relicRole`), Task 4 (`solveGate`, `issueCertificate`), Task 5, Task 7 (`RouteGuard`, `Confetti`), Task 9 (`shuffle`).
- Produces: `<GateBoard rng?>`; `<TreasureChest>`.

- [ ] **Step 1: Write failing tests:**
```tsx
it("tapping a lock before choosing a relic shows 'Hãy chọn bảo vật trước khi ghép!'", async () => {});
it("wrong match shows the retry hint and keeps the relic selectable", async () => {});
it("correct matches lock pairs; after 3 the button reads '✨ MỞ CỔNG KHO BÁU' and dispatches solveGate", async () => {});
it("lock order is shuffled by rng (not index-aligned for the seeded rng)", () => {});
it("TreasureChest: opening dispatches issueCertificate and navigates to /giay-chung-nhan", async () => {});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Port `idx:29-30, 54-58` (câu chữ, nút, hint `role="status"`). Xáo thứ tự ổ khóa (Q18). Đã có `gateSolvedAt` ⇒ hiện trạng thái đã mở + nút sang `/kho-bau`. Kho báu: `useMusicScene()`, `<Confetti count={75} />` khi mở.
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS.
- [ ] **Step 5:** Commit: `feat(finale): final gate and treasure chest`.

### Task 18: Trang giấy chứng nhận

**Files:**
- Create: `src/features/certificate/CertificateView.tsx`, `CertificateView.test.tsx`, `src/features/certificate/download.ts`, `src/app/giay-chung-nhan/page.tsx`, `src/app/giay-chung-nhan/print.css`

**Interfaces:**
- Consumes: Task 2 (`certFonts`), Task 6 (toàn bộ), Task 7.
- Produces: không.

- [ ] **Step 1: Write failing tests:** view hiện tên viết hoa, lớp, danh hiệu, "x / 300 điểm", ngày; bấm "📥 TẢI GIẤY CHỨNG NHẬN PDF" gọi `downloadBlob(blob, PDF_FILENAME)` với `blob.type === "application/pdf"` (mock canvas `toDataURL`); lỗi tạo PDF ⇒ snackbar "Không thể tạo PDF trên trình duyệt này. Bạn có thể bấm In và chọn Lưu thành PDF."; "📊 Xuất kết quả CSV" gọi `downloadBlob` với `CSV_FILENAME`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Trước khi vẽ: `await document.fonts.load(\`700 40px ${certFonts.title.style.fontFamily}\`)` và tương tự cho body; dùng `font.style.fontFamily` cho `ctx.font`. `download.ts` port `downloadBlob` (`idx:67`). Bản HTML dùng cùng phong cách giấy da (CSS, font qua biến) và cùng câu chữ với `draw.ts`; tên tự co (CSS `clamp` + kiểm tra `scrollWidth` thu nhỏ dần). In: `@page { size: A4 landscape; margin: 0 }`, chỉ in tờ chứng nhận, `print-color-adjust: exact` (`idx:18`). Nút: "🖨️ IN A4 NGANG", "🗺️ XEM BẢN ĐỒ".
- [ ] **Step 4: Verify:** lint, typecheck, test → PASS. Kiểm thủ công: `npm run dev`, seed tiến độ đủ, tải PDF mở được trong Chrome, tên 65 ký tự không tràn, dấu chồng ("Nguyễn", "Huyền thoại") hiển thị đúng — ghi kết quả vào báo cáo task.
- [ ] **Step 5:** Commit: `feat(certificate): parchment certificate page with pdf, csv and print`.

---

### Task 19: Nguồn YouTube cho video

**Files:**
- Create: `src/features/video/loadYouTubeApi.ts`, `src/features/video/YouTubeAdapter.ts`, `src/features/video/YouTubeAdapter.test.ts`
- Modify: `src/features/video/StoryVideo.tsx`, `src/app/[chuong]/page.tsx`

**Interfaces:**
- Consumes: Task 8 (`PlayerAdapter`, `chooseSource`, `StoryVideo`).
- Produces: `loadYouTubeApi(timeoutMs = 8000): Promise<YTNamespace>` (reject khi lỗi/timeout); `createYouTubeAdapter(host: HTMLElement, videoId: string, mode: "first" | "review"): Promise<PlayerAdapter>`.

- [ ] **Step 1 (spike, ghi kết quả vào báo cáo):** Với một ID YouTube công khai bất kỳ, thử IFrame API dựng player trên host `https://www.youtube-nocookie.com` (option `host` của `YT.Player`). Chạy được ⇒ dùng nocookie; không ⇒ dùng `www.youtube.com` (spec Q8). Không đoán — chỉ chọn theo kết quả chạy thật.
- [ ] **Step 2: Write failing tests:** `loadYouTubeApi` reject sau timeout khi script không gọi `onYouTubeIframeAPIReady`; adapter `first` dựng với `playerVars { controls: 0, disablekb: 1, rel: 0, playsinline: 1 }`, `review` với `controls: 1`; trạng thái `ENDED (0)` gọi callback `onEnded`.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement, port loader từ `littlehouse-project/src/app/courses/components/VideoLessonPlayer.tsx:736-775`. Mode `first`: lớp phủ trong suốt chặn click vào iframe; dùng chung thanh điều khiển của Task 8. `StoryVideo`: `chooseSource` với `online = navigator.onLine`; lỗi `loadYouTubeApi`/`onError` ⇒ `youtubeFailed = true` ⇒ mp4 (spec Q7). Vì mọi `youtubeId` hiện là `null` (F2), hành vi deploy không đổi.
- [ ] **Step 5: Verify:** lint, typecheck, `npm run test -- src/features/video` → PASS.
- [ ] **Step 6:** Commit: `feat(video): YouTube IFrame source with mp4 fallback`.

---

### Task 20: E2E golden path + phát hành

**Files:**
- Create: `e2e/golden-path.spec.ts`, `e2e/guard.spec.ts`, `e2e/helpers/chapters.ts`
- Modify: `AGENTS.md` (§5 Lệnh nếu đổi), `docs/changelogs.html`

**Interfaces:**
- Consumes: mọi task trước.

- [ ] **Step 1: Write the e2e tests:**
  - `golden-path.spec.ts` (Desktop Chrome): `/` nhập "Nguyễn Văn An", "8A1" → `/ban-do` → mỗi chương: mở video, kết thúc bằng `page.evaluate(() => { const v = document.querySelector("video")!; v.currentTime = v.duration; v.dispatchEvent(new Event("ended")); })` → nhiệm vụ → chơi đúng mọi level qua UI (helper theo accessible name, không phụ thuộc vị trí xáo) → phần thưởng. Sau đó cửa ải → kho báu → `/giay-chung-nhan` hiện "NGUYỄN VĂN AN", "300 / 300 điểm", "Huyền thoại Sự sống"; tải PDF (`page.waitForEvent("download")`, tên `HongHongPhieuLuuKi_GiayChungNhan.pdf`, byte đầu `%PDF-`).
  - `guard.spec.ts`: storage trống gõ `/me-cung-trai-tim/nhiem-vu-2` ⇒ URL cuối `/`; có player gõ `/kho-bau` ⇒ `/ban-do`; `/abc` ⇒ "Không tìm thấy trang"; sau redirect `page.goBack()` không kẹt vòng lặp; viewport 360×640 ở `/ban-do` và `/vuong-quoc-mau/nhiem-vu-1`: `document.documentElement.scrollWidth <= 360`.
- [ ] **Step 2:** `npm run test:e2e` → sửa đến khi PASS (lỗi ⇒ đọc trace `playwright show-trace`, sửa root cause trong code, không nới test).
- [ ] **Step 3: Verify toàn bộ:** `npm run lint && npm run typecheck && npm run test && npm run test:e2e` — tất cả exit 0, dán output tóm tắt vào báo cáo.
- [ ] **Step 4:** Thêm D-16 "Bản web giai đoạn 1 hoàn tất" (ghi những gì dời sang giai đoạn 2: PWA, Docker, parity harness, coverage 100%, mobile/iPhone thật, domain Cloudflare). Commit: `test(e2e): golden path and route guard`.
- [ ] **Step 5:** `git push origin main` (được phép theo D-12). Báo user để kiểm tra URL `*.vercel.app` sau khi họ nối Vercel với repo; không tự cấu hình Vercel/Cloudflare.

---

## Thứ tự thực thi (tối đa 2 sub-agent cùng lúc)

| Đợt | Task (song song) | Phụ thuộc |
|---|---|---|
| 1 | 1 | — |
| 2 | 2 ‖ 3 | 1 |
| 3 | 4 ‖ 5 | 3 / 1 |
| 4 | 6 ‖ 7 | 3 / 2,3,4,5 |
| 5 | 8 ‖ 9 | 7 |
| 6 | 10 ‖ 12 | 9 |
| 7 | 11 ‖ 13 | 10 / 12 |
| 8 | 14 ‖ 17 | 9 / 7,9 |
| 9 | 15 ‖ 18 | 14 / 6,7 |
| 10 | 16 ‖ 19 | 14,7 / 8 |
| 11 | 20 | tất cả |

Hai task trong cùng đợt không sửa chung file ngoại trừ `src/games/registry.ts` — task thứ hai trong đợt phải rebase/merge registry trước khi commit (mỗi task chỉ thêm dòng của mình). Commit tuần tự, không commit đồng thời.

Nếu trễ hạn 22/10, cắt theo spec §13 (confetti/nhạc → CSV → phong cách giấy da) và hỏi user trước; Task 19 có thể dời vì mọi `youtubeId` đang `null`.
