# Heart Quest — Giai đoạn 1.1: Bản đồ đi cảnh `/ban-do` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay `/ban-do` bằng bản đồ đi cảnh: 5 điểm (3 chương, Cửa ải cuối, Kho báu), Hồng Hồng SVG chạy tới điểm mới khi một chặng vừa mở khóa, bố cục ngang và dọc, thẻ hover trên máy tính và thẻ đáy trên cảm ứng.

**Architecture:** phần thuần (`layout`, `mapModel`, `reveal`, `mapSeen`) nằm dưới `src/features/map/` và có unit test node. Component client dựng bằng MUI `sx` + SVG inline. Chọn bố cục bằng biến CSS theo breakpoint `md`. Hoạt ảnh dùng `setTimeout` + CSS transition. "Mốc đã thấy" lưu ở key localStorage riêng, không đổi `Progress`.

**Spec:** `docs/specs/2026-10-21-adventure-map-design.md`. Đọc hết §3–§8 trước mỗi task. Luật repo: `AGENTS.md`.

**Tài liệu tham khảo hình** (bản xem thử Design canvas, gitignored, chỉ đọc): `_baseline/map-prototype/Main.dc.html` (máy tính) và `_baseline/map-prototype/Mobile.dc.html` (điện thoại). Ảnh trong đó trỏ `/_blob/...` là ảnh `public/images/chapter{1,2,3}.jpg`.
- Lấy từ đây: toạ độ, đường bezier, path đảo, trang trí, CSS animation.
- Không port cơ chế DC (`sc-for`, `DCLogic`, `support.js`).
- Không port bảng "Xem thử tiến độ" và hộp "Bản xem thử dừng ở đây".

## Global Constraints

- Không thêm dependency. Không đổi schema `Progress` / `ProgressRepository` / `canAccess` / route guard / HUD.
- Màu chỉ lấy từ theme/token. Màu trang trí riêng đặt trong `mapPalette` ở `src/styles/`, có ghi chú. Không hex trong component.
- UI tiếng Việt đủ dấu; identifier và comment tiếng Anh. Không chữ "AI".
- Tôn trọng `prefers-reduced-motion`. Vùng chạm ≥ 44 px. Không cuộn ngang ở 360 px.
- Hồng cầu trang trí và Hồng Hồng có **tâm nhạt hơn viền**. Không vẽ chấm vàng tiểu cầu (spec U8).
- Kiểm chứng mỗi task theo thứ tự: `npm run lint` → `npm run typecheck` → test nhỏ nhất của task. E2e chỉ chạy ở Task 6. Lỗi thì đọc evidence và sửa root cause.
- Git:
  - Author `lcdkhoa`. **Không** `Co-Authored-By`, không "Generated with…".
  - Commit cuối mỗi task trên `main`, chỉ stage file của task.
  - **Không agent thực thi nào được push.** Orchestrator (Claude) review toàn bộ T1–T6 rồi mới push lên `main` (D-12).
- Decision Log: thêm entry ở cuối `DECISIONS[]` trong `docs/changelogs.html` khi task chốt quy ước, cùng commit. Entry kế tiếp là D-34.

## Interfaces dùng chung

```ts
// src/content/types.ts (thêm vào ChapterDef)
mapName: string;      // "Vương quốc Máu" — invariant: mapName.toLocaleUpperCase("vi") === name
mapLabel: string;     // invariant: toLocaleUpperCase("vi") === label
mapRelicName: string; // invariant: toLocaleUpperCase("vi") === relicName

// src/features/map/mapModel.ts
export type MapNodeKind = "chapter" | "gate" | "treasure";
export type MapNodeState = "locked" | "current" | "cleared";
export interface MapNode {
  id: string;                 // chapter slug | "gate" | "treasure"
  kind: MapNodeKind;
  state: MapNodeState;
  href: string | null;        // null when locked
  title: string; kicker: string; label: string; plate: string; plateSub: string | null;
  status: string; hint: string; actionLabel: string | null; // touch-sheet button
  ariaLabel: string;
  lockedSay: string | null;   // Hồng Hồng line when a locked node is pressed
  score: number | null; levelsPassed: number; levelCount: number;
  waypoint: number;           // index into the waypoint list
}
export function buildMapModel(p: Progress): MapNode[];
export function milestone(p: Progress): 0 | 1 | 2 | 3 | 4 | 5; // longest prefix
export function restingWaypoint(m: number): number;

// src/features/map/layout.ts
export type LayoutId = "landscape" | "portrait";
export interface Waypoint { x: number; y: number; kind: "node" | "bead" | "step"; chapter?: ChapterSlug; level?: number }
export function buildWaypoints(layout: LayoutId): Waypoint[]; // same length & order for both layouts

// src/features/map/reveal.ts
export function planReveal(seen: number | null, now: number): { from: number; to: number; animate: boolean };
export function buildHopTimeline(fromWp: number, toWp: number, wps: Waypoint[]): { index: number; delayMs: number; durMs: number; facing: 1 | -1 }[];

// src/features/map/mapSeen.ts
export const MAP_SEEN_KEY = "heart_quest_map_seen";
export function loadMapSeen(storage: Pick<Storage, "getItem"> | null): number | null;
export function saveMapSeen(storage: Pick<Storage, "setItem"> | null, n: number): void;
```

---

### Task 1: Nội dung + model thuần

**Files:** `src/content/types.ts`, `src/content/chapters.ts`, `src/content/chapters.test.ts`, `src/features/map/{layout,mapModel}.ts` + `.test.ts`.

- [ ] Thêm `mapName`, `mapLabel`, `mapRelicName` theo bảng spec §5. Test bất biến viết hoa trong `chapters.test.ts`.
- [ ] `layout.ts`:
  - toạ độ landscape lấy từ `Main.dc.html` (N1 340,560; N2 840,500; N3 500,215; TR 1045,150; C1 590,710; C2 880,250; C3 760,20);
  - toạ độ portrait lấy từ `Mobile.dc.html` (N1 150,830; N2 210,520; N3 150,270; TR 85,70; C1 330,700; C2 20,420; C3 380,60);
  - hạt mỗi chương = `levels.length` tại `t=i/(n+1)`;
  - chương 3 có 3 hạt trên đoạn N3 → Cửa ải (t trong [0, 0.5)); Cửa ải ở t=0.5 của đoạn 3; thêm bước ẩn giữa Cửa ải và Kho báu;
  - hai bố cục phải có cùng số và cùng thứ tự waypoint.
- [ ] `mapModel.ts`: trạng thái, đích, chữ và aria-label đúng §4.1, §5. `milestone` theo tiền tố dài nhất. `restingWaypoint`.
- [ ] Test:
  - 6 fixture;
  - bất biến điểm mở ⇔ `canAccess().ok` trên 32 tổ hợp;
  - mọi điểm nằm trong viewBox;
  - khoảng cách giữa các điểm ≥ 44 px khi quy đổi về 360 px.
- [ ] Cổng: `npx vitest run --project unit src/content src/features/map`.
- [ ] Commit `feat(map): pure map model, layouts and map-only chapter names`, kèm entry **D-34** (tags `Design`, `Routing`, `Docs`): spec 1.1 được duyệt, U1–U14.

### Task 2: Mốc đã thấy + timeline

**Files:** `src/features/map/{mapSeen,reveal}.ts` + `.test.ts`.

- [ ] `mapSeen`:
  - storage được inject (theo pattern `src/audio/settings.ts:18-41`);
  - giá trị hỏng (`"abc"`, `-1`, `7`, `2.5`, object) trả `null`;
  - get/set ném lỗi thì nuốt lỗi.
- [ ] `planReveal`: các ca null / < / > / =. `buildHopTimeline`:
  - hạt 330 ms, bước ẩn 240 ms, trễ đầu 450 ms;
  - `facing` theo hướng x;
  - tổng thời gian ≤ 6000 ms (vượt trần thì co giãn tỉ lệ);
  - from == to trả rỗng.
- [ ] Cổng: `npx vitest run --project unit src/features/map`.
- [ ] Commit `feat(map): map-seen storage and hop timeline`, kèm entry **D-35** (tags `Model`, `Storage`): key `heart_quest_map_seen`, cố ý không đổi `Progress` (lý do: `parseProgress` trả null).

### Task 3: Artwork tĩnh

**Files:** `src/styles/` (`mapPalette`), `src/features/map/{WorldArt,HongHongSprite}.tsx` + smoke test `.test.tsx`.

- [ ] `WorldArt`:
  - hai SVG (landscape, portrait), `aria-hidden`: biển, sóng, la bàn, 5 đảo, trang trí, mây, mạch máu (viền, nền, lớp đầy, vạch trắng);
  - nhận props: số đoạn mạch đã đầy (0, 1, 2, 2.5, 3) và các đảo đã mở;
  - đảo xám dùng `<filter>` SVG `feColorMatrix saturate`;
  - lớp đầy dùng dasharray theo độ dài đường tính bằng toán.
- [ ] Hồng cầu trang trí có tâm nhạt hơn viền. Bỏ chấm tiểu cầu.
- [ ] `HongHongSprite`: SVG như PT nhưng tâm nhạt hơn viền; class chạy/đứng; chân và tay cử động; vòng lặp chỉ chạy trong `prefers-reduced-motion: no-preference`.
- [ ] Cổng:
  - `npx vitest run --project dom src/features/map`;
  - đính kèm ảnh chụp `npm run dev` ở 1280 px và 360 px khi báo cáo (có thể dựng trang tạm dưới `src/app/` nhưng **xóa trước khi commit**).
- [ ] Commit `feat(map): world art and Hồng Hồng sprite`.

### Task 4: Điểm, thẻ, túi bảo vật

**Files:** `src/features/map/{MapNodeButton,MapPreviewCard,MapBottomSheet,RelicBag}.tsx` + `.test.tsx`.

- [ ] `MapNodeButton`:
  - ButtonBase với `aria-disabled` cho điểm khóa;
  - vị trí lấy từ `--xl/--yl/--xp/--yp`;
  - đĩa và biểu tượng theo trạng thái, biểu tượng bảo vật dùng `BADGE_PATHS`;
  - badge tick, vòng sáng + bong bóng "Vào chơi" cho điểm đang chơi;
  - lớp rung (`shake`) và lớp bật lên (`pop`);
  - animation đặt lên span con, không đặt lên chính `<button>`.
- [ ] `MapPreviewCard`: một thẻ, đặt ngoài button; hover/focus; Escape; rê chuột sang thẻ thì thẻ không biến mất; tự lật lên/xuống, trái/phải theo vị trí điểm.
- [ ] `MapBottomSheet`: neo đáy màn hình; nút hành động theo `actionLabel`; nút "Đóng"; chạm ra ngoài hoặc Escape thì đóng và trả focus.
- [ ] `RelicBag`: 3 ô `role="img"` với nhãn "{mapRelicName}: đã có|chưa có" và chữ "{n} / 3 bảo vật".
- [ ] Test: bàn phím, chuột, chạm (`[TouchA]`), điểm khóa không điều hướng, không có `button button`.
- [ ] Cổng: `npx vitest run --project dom src/features/map`.
- [ ] Commit `feat(map): map nodes, preview card, touch sheet and relic bag`.

### Task 5: Ghép AdventureMap + hoạt ảnh

**Files:** `src/features/map/{AdventureMap.tsx,useRevealAnimation.ts}` + `AdventureMap.test.tsx`.

- [ ] Đầu trang (`PageHeading` "Bản đồ phiêu lưu", lời chào, `RelicBag`) + khung bản đồ + `<nav aria-label="Bản đồ phiêu lưu"><ol>` gồm 5 điểm + live region có sẵn trong DOM + `useMusicScene()`.
- [ ] `useRevealAnimation`:
  - đọc `seen` bằng lazy init sau khi store `ready`; chỉ chạy khi `visibilityState === "visible"`;
  - ghi `seen` ngay khi bắt đầu chạy;
  - chạy theo timeline; tới nơi thì `pop`, câu nói, `play("success")`;
  - click hoặc phím trong lúc chạy thì tua tới cuối rồi xử lý hành động;
  - reduced-motion thì nhảy thẳng tới trạng thái cuối;
  - cleanup timer khi unmount;
  - đặt `data-reveal="running|idle"` trên gốc bản đồ.
- [ ] Bản dọc: `scrollIntoView` tới điểm đích trước khi chạy.
- [ ] Điểm khóa: rung, câu nhắc (xóa rồi đặt lại để được đọc lại), `play("error")`.
- [ ] **Chưa nối vào route.**
- [ ] Test (fake timers, `<StrictMode>`, reduced-motion, `StorageEvent`, repo load chậm, mock AudioProvider gồm `useAudio` + `useMusicScene`): các AC-MAP 20–33, 50–56, 60–63.
- [ ] Cổng: `npx vitest run --project dom src/features/map`.
- [ ] Commit `feat(map): adventure map with unlock reveal`.

### Task 6: Nối route + e2e + phát hành (mốc push)

**Files:** `src/app/ban-do/page.tsx`, xóa `src/features/shell/MapBoard.tsx` + `.test.tsx`, `e2e/helpers/chapters.ts`, `e2e/golden-path.spec.ts`, `e2e/guard.spec.ts`, `e2e/map.spec.ts` (mới), `docs/changelogs.html`.

- [ ] Đổi `/ban-do` sang `AdventureMap`. Xóa `MapBoard*`. Đảm bảo không còn import nào tới `MapBoard`.
- [ ] Sửa e2e:
  - `chapters.ts:23`: nút bản đồ dùng `^Chương k: {mapName}`; dòng 24 giữ nguyên;
  - `chapters.ts:151`: dùng nút `^Cửa ải cuối`;
  - `golden-path.spec.ts:17,19,21`: dùng ô bảo vật "đã có" cộng câu trong live region; golden path giữ chuyển động thật.
- [ ] `e2e/map.spec.ts`:
  - reload (sau khi xong và khi đang chạy);
  - `reducedMotion: "reduce"`;
  - 360×640 `hasTouch` dùng `tap()`: chạm thì mở thẻ đáy, rồi vào `/vuong-quoc-mau`;
  - 1024×768 có chạm;
  - không cuộn ngang ở mốc 0/3/5 và khi thẻ đang mở;
  - Kho báu khi đã có giấy thì vào `/giay-chung-nhan`.
- [ ] Cổng (tắt dev server trước): `npm run lint && npm run typecheck && npm run format:check && npm run test && npm run build && npm run test:e2e`, tất cả exit 0.
- [ ] Commit `feat(map): ship adventure map on /ban-do`, kèm entry **D-36** (tags `Design`, `Testing`, `Ops`): các khác biệt so với giai đoạn 1 (spec §9) và việc user cần test trên máy thật.
- [ ] **Không push.** Báo cáo cho orchestrator; orchestrator review rồi push `main`.

## Thứ tự thực thi

T1 → T2 → T3 → T4 → T5 → T6, tuần tự. Người thực thi: `senior-dev` (Claude) hoặc agent ngoài Claude (ví dụ Antigravity) theo `AGENTS.md`, đóng vai `.claude/agents/senior-dev.md`. Orchestrator review diff và output kiểm chứng của toàn bộ chuỗi commit trước khi push.
