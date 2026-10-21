# Heart Quest — Giai đoạn 1.1b: Sửa bản đồ `/ban-do` cho khớp bản thiết kế đã duyệt

> **Người thực thi:** Antigravity, đóng vai `.claude/agents/senior-dev.md`. Đọc hết file này, `AGENTS.md`, spec `docs/specs/2026-10-21-adventure-map-design.md` (§3–§8) **trước khi sửa dòng code đầu tiên**.
> **Người review:** Claude (orchestrator). Mọi task chỉ được coi là xong khi Claude duyệt.

## 0. Vì sao bị trả lại

Review chuỗi `252c754..8497993` (T1–T6) cho thấy:

1. **UI không khớp bản thiết kế đã duyệt.** Bảng màu, kiểu điểm, mạch máu, mây, pháo đài và thẻ xem trước đều do tự đặt ra, không chép từ bản thiết kế. Ảnh chụp ở 1280 px và 360 px cho thấy:
   - nền biển cùng màu với trang;
   - mạch máu có viền nâu;
   - pháo đài bị vỡ thành một hình chữ nhật xanh;
   - điểm Đang chơi hiện biểu tượng bảo vật màu đen thay vì số chương;
   - điểm Đã xong không có đĩa vàng;
   - vòng sáng lệch khỏi điểm;
   - **thẻ xem trước nhảy lên đầu trang, bị HUD che** thay vì nằm cạnh điểm;
   - tên "Pháo đài Miễn dịch" và "Cửa ải cuối" bị xuống dòng.
2. **Lỗi logic hoạt ảnh và thiếu mục spec** (chi tiết ở F6).
3. **Vi phạm quy trình:**
   - commit T6 kéo theo 6 file ngoài phạm vi vì chạy Prettier toàn repo;
   - thiếu ảnh chụp ở T3;
   - ledger ghi "xong" mà chưa đối chiếu bản thiết kế.

## 1. Nguồn sự thật và thứ tự ưu tiên

1. **Spec** `docs/specs/2026-10-21-adventure-map-design.md`, quyết định U1–U15 của user.
2. **Bản thiết kế đã duyệt** (gọi tắt là PT):
   - link: https://claude.ai/artifact/Um9TEDg2ikVAFnTZeLTTZ2;
   - bản chép cục bộ, giống từng byte: `_baseline/map-prototype/Main.dc.html` (ngang, artboard 1280×1080) và `_baseline/map-prototype/Mobile.dc.html` (dọc, artboard 390×1500).
3. Code hiện tại **không** phải nguồn sự thật. Đừng giữ một giá trị chỉ vì nó đang có trong code.

Spec và PT mâu thuẫn thì **spec thắng**. Các chỗ được phép lệch khỏi PT (và chỉ những chỗ này):

| Mục | PT | Theo spec |
|---|---|---|
| Hạt chương 3 | không có hạt, chỉ có 2 bước ẩn | 3 hạt trên đoạn N3 → Cửa ải (U7) |
| Hồng cầu trang trí và Hồng Hồng | tâm đậm hơn viền | **tâm nhạt hơn viền** (U8). Giữ hình học và kích thước của PT, chỉ đảo màu tâm và viền |
| Chấm vàng trên đảo 1 | có | bỏ (U8) |
| Biểu tượng bảo vật | icon nét (stroke) | hình `BADGE_PATHS` (U10). Màu theo PT: icon `#604214` trên đĩa vàng |
| Thẻ trên điện thoại | nổi trong bản đồ | neo đáy màn hình (U13). Nội dung và kiểu chữ theo `.sheet` của `Mobile.dc.html` |
| Thẻ xem trước | nằm trong `<button>` | nằm **ngoài** `<button>` (§4.5), nhưng phải nằm đúng chỗ PT đặt nó |
| Trạng thái PT chưa vẽ | — | xem bảng ở F3 |
| HUD, bảng "Xem thử tiến độ", hộp "Bản xem thử dừng ở đây" | có | không port |

Muốn lệch PT ở chỗ nào khác thì **dừng lại và hỏi** qua báo cáo. Không tự quyết.

## 2. Luật cứng (vi phạm là trả lại)

1. **Chép, không vẽ lại.** Với mọi path, toạ độ, ellipse, `stroke-width`, kích thước, bo góc, bóng đổ, cỡ chữ, keyframe, thời lượng transition: chép đúng giá trị trong PT. Không làm tròn, không "cho đẹp hơn".
2. **Màu.** Mỗi màu phải truy được về một hex trong PT:
   - hex có trong ramp `src/styles/brand.config.ts` thì dùng token theme, `var(--lh-*)` hoặc ramp tương ứng (bảng §3);
   - hex không có trong ramp thì để trong `src/styles/mapPalette.ts`, đúng giá trị PT, comment ghi tên class PT (ví dụ `// PT .v-base`);
   - xoá mọi entry tự đặt ra trong `mapPalette` hiện tại (`plasmaSea #FAF7F2`, `vessel.casing #604214`, `fog.mist`…).
   - Component không có hex hoặc `rgba()` literal.
3. **Thứ tự lớp SVG theo PT:** sóng → la bàn → đảo → mây → mạch máu (`v-out`, `v-base`, `v-fill`, `v-dash`). Mạch máu nằm **trên** mây.
4. **Phạm vi file.** Mỗi task chỉ sửa và stage các file liệt kê trong task. Không chạy `npm run format` toàn repo; chỉ `npx prettier --write <file đã sửa>`. Không commit `AGENTS.md` hay khối `nextjs-agent-rules` mà `next dev` tự chèn.
5. **Không đổi** `Progress`, `ProgressRepository`, `canAccess`, route guard, HUD, nội dung chữ trong spec §5. Không thêm dependency.
6. **Git:**
   - author `lcdkhoa`, không `Co-Authored-By`, không "Generated with…";
   - mỗi task một commit trên `main`;
   - **không push**: Claude review xong mới push.
7. **Không bịa.** API MUI hay Next chưa chắc thì đọc `node_modules/next/dist/docs/` hoặc tài liệu MUI trước. Thiếu thông tin thì ghi câu hỏi vào báo cáo và dừng task đó.

## 3. Bảng màu PT → token (đã đối chiếu `brand.config.ts`)

| PT hex | Ramp | Dùng ở PT |
|---|---|---|
| `#1F5C43` | primary 600 | bubble, focus, card-art, la bàn |
| `#113828` | primary 800 | bóng bubble |
| `#174935` / `#38795B` / `#8ABBA1` / `#5C9C7C` / `#0C2A1E` | primary 700 / 500 / 300 / 400 / 900 | pháo đài, đảo nhỏ |
| `#D9EAE0` | primary 100 | bờ đảo 2 |
| `#B93E22` | accent 600 | đĩa Đang chơi, vòng sáng, `v-fill`, hạt sáng |
| `#732715` | accent 800 | bóng đĩa Đang chơi |
| `#96311B` / `#521D10` / `#D34A2F` / `#E68D6F` / `#F7D9CE` | accent 700 / 900 / 500 / 300 / 100 | lâu đài máu, Hồng Hồng |
| `#E1B966` | premium 300 | đĩa Đã xong, ô túi đã có |
| `#A67526` | premium 600 | bóng đĩa Đã xong |
| `#C99339` / `#D5A44A` / `#82591D` / `#604214` | premium 500 / 400 / 700 / 800 | viền ô túi, sóng, chữ "Biển huyết tương", icon trên đĩa vàng |
| `#F6E7C6` | premium 100 | **nền biển của khung bản đồ** |
| `#FBF4E4` / `#EDD298` | premium 50 / 200 | `shoal`, bờ đảo Kho báu |
| `#FFFFFF` / `#F2EEE6` / `#E7E1D6` / `#D3CCBD` / `#B0A997` | neutral 0 / 100 / 200 / 300 / 400 | viền khung, `v-out`, `v-base`, mây, hạt, đĩa khóa |
| `#6B6557` / `#4E4A3F` / `#211F1B` | neutral 600 / 700 / 900 | chữ |
| `#23814B` / `#1E6E40` | success 500 / 600 | huy hiệu tick, chữ trạng thái Đã xong |
| `#F4CFD6` / `#EAA7B3` / `#BE2E44` / `#A62839` | error 100 / 200 / 500 / 600 | bờ đảo 3, tim, động mạch |
| `#4E88AC` | info 400 | tĩnh mạch đảo 3 |

Màu PT không có trong ramp (`#8E7CC3`, `#C2402A`, `#F28B7B`, `#3B1A12`, các `rgba(51,48,42,…)`, `rgba(33,31,27,…)`) thì để trong `mapPalette`, đúng giá trị PT.

---

## Task F1: Khung trang, đầu trang, túi bảo vật

**File:** `src/features/map/AdventureMap.tsx` (chỉ phần khung và đầu trang), `src/features/map/RelicBag.tsx` + `.test.tsx`, `src/styles/mapPalette.ts`.

- [ ] `PageContainer tier="wide"` (1280), tương đương `.page` của PT (max 1232, padding 28/24/48).
- [ ] Đầu trang theo `.head`:
  - h1 Baloo 2, 800, 46 px; dưới 640 px là 34 px;
  - đoạn chào 17 px, màu neutral 700, `max-width: 60ch`.
- [ ] `RelicBag` theo `.bag`/`.slot`:
  - viên thuốc trắng, viền neutral 200, bóng `0 3px 0`;
  - **ô bảo vật đứng trước, chữ đứng sau**;
  - ô 42 px (40 px trên điện thoại); chưa có thì nét đứt neutral 300 trên nền neutral 100; đã có thì premium 300, viền premium 500, icon premium 800;
  - chữ "Túi bảo vật" Baloo 18 px, "{n} / 3 bảo vật" 13 px. Giữ `role="img"` và aria-label.
- [ ] Khung bản đồ theo `.frame`:
  - bo 30 px, viền trắng 6 px, bóng như PT, **nền premium 100 (`#F6E7C6`)**, `overflow: hidden` cho lớp art;
  - dưới 640 px thì bo 22 px, viền 4 px.
- [ ] Thêm nhãn "Biển huyết tương" (`.sea-label`, `aria-hidden`):
  - ngang: left 3.2 %, top 44.5 %, italic 500 15 px, premium 700;
  - dọc: 5 % / 67.5 %, 14 px.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/RelicBag.test.tsx`.
- [ ] Commit `fix(map): page frame, heading and relic bag match approved design`.

## Task F2: WorldArt chép 1:1 từ PT

**File:** `src/features/map/WorldArt.tsx` + `.test.tsx`, `src/features/map/layout.ts` (chỉ khi cần độ dài đường), `src/styles/mapPalette.ts`, `src/features/map/AdventureMap.tsx` (chỉ phần hạt).

- [ ] **Ngang:** chép khối `<svg class="world" viewBox="0 0 1200 760">` của `Main.dc.html` (dòng 239–378) gần như nguyên văn sang JSX. Chỉ được đổi:
  - `class` thành thuộc tính hoặc `sx` tương đương;
  - hex thành token theo §3;
  - `{{…}}` thành props;
  - các lệch U7 và U8 ở §1.
- [ ] **Dọc:** làm tương tự với khối `viewBox="0 0 360 960"` của `Mobile.dc.html`. Dùng `shoal` 22, `coast` 6, mạch `v-out` 22 / `v-base` 13 / `v-dash` 2.5 và `6 11` như PT dọc.
- [ ] Bờ đảo phải có nét `.shoal` (premium 50, rộng 30) và `.coast` (trắng, rộng 7). Hiện đang thiếu.
- [ ] Pháo đài (đảo 2) chép đủ: 2 tháp, tường, răng cưa, mái, cổng, khiên vàng, 2 bạch cầu, đảo nhỏ ngoài khơi. Ảnh chụp hiện chỉ còn một hình chữ nhật.
- [ ] Mây chép đúng từng cặp `cloud-s`/`cloud` (lệch 8 px) của PT cho `fog2`, `fog3`, `fogG`, `fogT`. Tan mây: `opacity 0`, `scale(1.14) translateY(-14px)` (dọc −12 px), 0.9 s.
- [ ] Đảo khóa tương đương `saturate(.18) brightness(1.04)`, dùng `<filter>` SVG (`feColorMatrix saturate 0.18` + `feComponentTransfer` nhân 1.04), transition 0.9 s.
- [ ] Mạch máu đủ 4 lớp đúng màu và độ rộng PT:
  - `v-out` trắng 26, `v-base` neutral 200 15, `v-fill` accent 600 15, `v-dash` trắng 3, `7 13`, opacity 0.9;
  - không có viền nâu;
  - `v-fill` transition `1.35s linear .45s`, `s2` 2 s, `s3` 0.82 s.
- [ ] Hạt theo `.bead`:
  - 20 px (dọc 18 px), nền trắng, viền 3 px neutral 300, bóng `0 3px 0 rgba(51,48,42,.16)`;
  - hạt sáng: viền accent 600 và chấm accent 600 `inset 3px`;
  - không dùng màu vàng.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/WorldArt.test.tsx`. Kèm ảnh chụp (§4).
- [ ] Commit `fix(map): port world art 1:1 from approved design`.

## Task F3: Điểm trên bản đồ (`MapNodeButton`)

**File:** `src/features/map/MapNodeButton.tsx` + `.test.tsx`.

- [ ] Cấu trúc và kích thước theo `.node`, `.node.sm`, `.disc`:
  - ngang 74 px, Cửa ải 58 px; dọc 64 / 50 px;
  - đĩa có viền trắng 5 px (dọc 4 px) và bóng khối `0 7px 0 <màu bóng>, 0 14px 22px -10px …`;
  - **vị trí neo là tâm đĩa**, không phải tâm cả khối đĩa cộng biển tên.
- [ ] Trạng thái:

  | Trạng thái | Đĩa | Nội dung đĩa | Phụ |
  |---|---|---|---|
  | Chương Đang chơi | accent 600, chữ trắng, bóng accent 800 | **số chương** (Baloo 800, 32 px, dọc 28 px) | vòng sáng + bubble "Vào chơi" |
  | Chương Đã xong | premium 300, icon premium 800, bóng premium 600 | `BADGE_PATHS` của chương | huy hiệu tick success 500, 28 px, viền trắng 3 px, `right/top -6px`, icon nét |
  | Khóa (mọi điểm) | neutral 200, icon neutral 600, bóng neutral 400 | ổ khóa nét của PT | `cursor: not-allowed` |
  | Cửa ải Đang chơi | như chương Đang chơi | icon vòm (`showArch`) của PT | vòng sáng + bubble |
  | Cửa ải Đã xong (PT không vẽ) | như chương Đã xong | icon vòm | tick |
  | Kho báu Đang chơi (PT không vẽ) | như chương Đang chơi | icon rương (path `artChest` của PT) | vòng sáng + bubble |
  | Kho báu Đã xong (PT không vẽ) | như chương Đã xong | icon rương | tick |

- [ ] Icon trong đĩa dùng `currentColor`. Không dùng `BADGE_COLORS`, không có nền đen.
- [ ] Vòng sáng `.ring`:
  - **con của đĩa**, `inset: -4px`, viền 4 px accent 600, keyframe `ring` của PT (0.92 → 1.55);
  - phải đồng tâm với đĩa ở mọi trạng thái và viewport. Hiện đang lệch vì nằm trong `button` flex column cùng biển tên.
- [ ] Bubble `.bubble`:
  - primary 600, Baloo 17 px (dọc 15 px), bóng `0 4px 0` primary 800, có mũi nhọn `::after`, keyframe `nudge`;
  - ẩn khi hover/focus.
- [ ] Biển tên `.plate`: `white-space: nowrap`, nền trắng, bo 12 px, Baloo 16 px / 12 px (dọc 15 / 11.5). Biển tên của điểm khóa chữ neutral 600.
- [ ] Hover `translateY(-3px)`, active `translateY(3px)` (trong `@media (hover: hover) and (pointer: fine)`). Focus-visible là outline 4 px primary 600, offset 5 px **trên đĩa**.
- [ ] Rung và bật lên đặt trên đĩa (keyframe `shake` và `pop` của PT). Mọi animation tắt khi `prefers-reduced-motion: reduce`.
- [ ] Gỡ hack `pointerEvents: "auto"` + `onTouchStart` nếu không cần nữa. Nếu vẫn cần cho `tap()` của Playwright thì ghi lý do bằng evidence trong ledger.
- [ ] Test: mỗi trạng thái hiện đúng nội dung đĩa (số / icon / khóa); ring nằm trong `.disc`; vẫn không có `button button`.
- [ ] Commit `fix(map): map nodes match approved design`.

## Task F4: Thẻ xem trước trên máy tính

**File:** `src/features/map/MapPreviewCard.tsx` + `.test.tsx`, `src/features/map/AdventureMap.tsx` (chỉ phần bọc điểm và thẻ).

- [ ] Mỗi `<li>` là một **wrapper đặt tại toạ độ điểm**, dùng cùng `left/top` với nút. Không dùng `inset: 0` phủ cả bản đồ. Nút và thẻ là anh em trong wrapper, nên thẻ vẫn ngoài `<button>` (§4.5) nhưng định vị tương đối với điểm.
- [ ] Vị trí theo PT:
  - mặc định nằm trên điểm (`bottom: calc(100% + 20px)`), căn giữa;
  - `.down` (`top: calc(100% + 66px)`, nằm dưới biển tên) cho Mê cung Trái tim, Cửa ải, Kho báu;
  - `.right` (`right: -18px`) cho Kho báu;
  - không tính "nửa trên / nửa dưới" lúc chạy.
- [ ] Thẻ phải nằm trọn trong khung bản đồ, không bao giờ chui dưới HUD hay ra ngoài viewport ở 900–1440 px. Có test e2e kiểm `boundingBox` của thẻ nằm trong `boundingBox` của khung.
- [ ] Kiểu thẻ theo `.card`:
  - rộng 268, bo 18, bóng như PT;
  - chương: ảnh `public/images/chapter{k}.jpg` tỉ lệ 16:9 (khóa thì `grayscale(1) contrast(.92)`);
  - Cửa ải và Kho báu: khối `card-art` (primary 600, icon premium 300, cao 110);
  - thân thẻ: `k` 12 px, `t` Baloo 21 px, `l` 14 px, `st` 14 px đậm màu theo trạng thái (success 600 / accent 600 / neutral 600), `h` 13 px.
- [ ] Hiện bằng opacity, visibility và `translate(…, 8px → 0)` trong 0.16 s. Escape ẩn thẻ, focus giữ nguyên. Rê chuột từ điểm sang thẻ thì thẻ không mất. Timer 80 ms phải được dọn khi unmount.
- [ ] Commit `fix(map): preview card anchored to its node`.

## Task F5: Thẻ đáy trên cảm ứng

**File:** `src/features/map/MapBottomSheet.tsx` + `.test.tsx`.

- [ ] Giữ neo đáy màn hình (U13). Nội dung theo `.sheet` của `Mobile.dc.html`:
  - ảnh hoặc art 92×92 bo 14 bên trái;
  - thân thẻ cỡ chữ như PT dọc;
  - nút Đóng 44×44 ở góc trên phải (icon nét, aria-label "Đóng");
  - nút hành động rộng 100 %, kiểu `.btn` của PT (primary 600, bóng `0 4px 0` primary 800, cao ≥ 46).
- [ ] Mở thẻ thì focus vào thẻ (nút hành động, hoặc nút Đóng nếu điểm khóa) và giữ focus trong thẻ. Đóng bằng Escape, nút Đóng hoặc chạm lớp nền thì **trả focus về đúng nút điểm** (§4.5).
- [ ] Màu lớp nền và bóng lấy từ `mapPalette` hoặc token, không literal.
- [ ] Test: focus vào thẻ khi mở; Escape, Đóng và lớp nền đều trả focus về điểm.
- [ ] Commit `fix(map): bottom sheet matches mobile design and restores focus`.

## Task F6: Sửa logic hoạt ảnh

**File:** `src/features/map/useRevealAnimation.ts`, `src/features/map/reveal.ts` + `.test.ts`, `src/features/map/mapModel.ts`, `src/features/map/AdventureMap.tsx`, `src/features/map/AdventureMap.test.tsx`.

- [ ] **Mốc 4 → 5:** `planReveal` trả `animate: false` khi `restingWaypoint(seen) === restingWaypoint(now)`. Hiện `running` kẹt ở `true` mãi.
- [ ] **Tab ẩn:** không ghi `seen`, không đổi `pos`, không đặt `running`. Nghe `visibilitychange`; khi tab hiện thì lập kế hoạch theo §4.4.
- [ ] **`seen` không được cũ:** giữ `seen` trong ref. Đọc lazy một lần khi mount, cập nhật mỗi lần ghi. Mốc đổi khi đang mở trang (tab khác) thì chạy từ `restingWaypoint(seenRef)`, không chạy từ giá trị lúc mount. Ca `seen === null` lúc mount rồi tiến độ đổi từ tab khác phải chạy được hoạt ảnh.
- [ ] **`running` chỉ bật khi thật sự có timeline.** Mọi nhánh thoát sớm của effect phải để `running=false` và `pos` ở đích.
- [ ] **Live region đọc lại câu trùng:** xoá về rỗng rồi đặt lại ở tick sau, hoặc gắn `key` tăng dần. Áp dụng cho cả `nudgeLocked` lẫn câu khi tới nơi.
- [ ] **Mạch, mây, đảo theo hoạt ảnh (§4.3):**
  - trong lúc chạy, `vesselFill` lên mức mới ngay khi bắt đầu (transition CSS lo phần đầy dần);
  - `islandsUnlocked` và trạng thái điểm mới chỉ đổi **khi Hồng Hồng tới nơi**. Dùng mốc "đã hiện" (`revealed`) như PT, không dùng thẳng `progress`.
- [ ] **`scrollIntoView({ block: "center" })`** tới điểm đích trên bản dọc trước khi chạy. Reduced-motion thì `behavior: "auto"`.
- [ ] **Hồng Hồng:**
  - di chuyển bằng `transform`, không bằng `left/top` (§6, rủi ro Safari);
  - đứng lệch trái khi `atNode` theo `.hh.at-node` (−58 px ngang, −50 px dọc);
  - kích thước 64×76 (dọc 56×66).
- [ ] **Bỏ số cứng:**
  - `ARRIVAL_LINES` dựng từ `CHAPTERS[k].mapName`;
  - chỉ số waypoint (0/4/10/14/17) và danh sách `atNode` suy ra từ `buildWaypoints` (tìm `kind === "node"`), không lặp ở nhiều file;
  - `facing` tính theo waypoint của bố cục đang hiển thị, hoặc chọn bằng CSS theo breakpoint.
- [ ] Test bổ sung (fake timers, StrictMode), mỗi ca một `it`:
  - 4 → 5;
  - `seen > now`;
  - nhảy nhiều mốc (0 → 3);
  - tab ẩn rồi hiện;
  - `StorageEvent` đổi tiến độ (cả ca `seen === null`);
  - repo load chậm;
  - unmount giữa chừng không còn timer;
  - bấm cùng điểm khóa 2 lần thì live region đổi 2 lần;
  - mây và đảo chỉ mở sau khi tới nơi.
- [ ] Commit `fix(map): reveal edge cases, live region repeat and staged unlock`.

## Task F7: Kiểm chứng toàn bộ + Decision Log

**File:** `e2e/map.spec.ts`, `docs/changelogs.html`.

- [ ] E2e thêm:
  - thẻ xem trước nằm trong khung bản đồ (F4);
  - focus trả về điểm sau khi đóng thẻ đáy;
  - mốc 5 có `data-reveal="idle"`;
  - không cuộn ngang ở 360/375/390 px với mốc 0/3/5 và khi thẻ đang mở.
- [ ] Cổng (tắt dev server trước): `npm run lint && npm run typecheck && npm run format:check && npm run test && npm run build && npm run test:e2e`. Dán output đuôi của từng lệnh vào ledger.
- [ ] Entry **D-38** (tags `Design`, `Testing`):
  - bản đồ được sửa cho khớp PT;
  - liệt kê các chỗ lệch PT có chủ đích (bảng §1);
  - logic hoạt ảnh đã sửa.
- [ ] Commit `fix(map): verification and decision log for approved-design pass`. **Không push.**

## 4. Ảnh chụp bắt buộc (mỗi task F1–F5 và F7)

- Chụp bằng Playwright, `reducedMotion: "reduce"`.
- Viewport **1280×1080** (bằng artboard `Main`) và **390×844** (rộng bằng artboard `Mobile`).
- Seed `heart_quest_progress` và `heart_quest_map_seen` bằng nhau để không chạy hoạt ảnh.
- Lưu vào `.superpowers/sdd/2026-10-21-adventure-map/shots/<task>/`, tên `<trạng thái>-<rộng>.png`.

Trạng thái cần chụp:

| Tên | Tiến độ |
|---|---|
| `m0` | chỉ có người chơi |
| `m1` | xong chương 1, chương 2 đã qua 2 level |
| `m3` | đủ 3 chương |
| `m4` | đã giải Cửa ải |
| `m5` | đã có giấy |
| `m1-hover` | 1280 px, hover điểm chương 2 |
| `m3-hover-tr` | 1280 px, hover Kho báu |
| `m1-sheet` | 390 px, chạm điểm chương 2 |

Script chụp để ở `.superpowers/…` (gitignored), không commit.

Mỗi báo cáo task phải có bảng tự đối chiếu với PT: **phần tử | PT | bản mới | khớp / lệch có chủ đích (mã spec)**. Bỏ trống bảng là trả lại.

## 5. Ledger và báo cáo

- Ghi tiếp vào `.superpowers/sdd/2026-10-21-adventure-map/progress.md`, mục mới "Fix pass F1–F7".
- Mỗi task ghi: commit, file, output kiểm chứng (dán đuôi output thật, không tóm tắt "pass"), đường dẫn ảnh chụp, bảng đối chiếu, câu hỏi còn mở.
- `git show --stat <commit>` của mỗi task chỉ được chứa file liệt kê trong task (cộng ledger nếu cần).
- Thứ tự: F1 → F2 → F3 → F4 → F5 → F6 → F7, tuần tự. Gặp chỗ không rõ thì ghi câu hỏi và dừng, không đoán.
