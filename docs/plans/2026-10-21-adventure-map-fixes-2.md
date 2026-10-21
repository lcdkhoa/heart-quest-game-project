# Heart Quest — Giai đoạn 1.1c: Sửa vòng 2 bản đồ `/ban-do` (G1–G5)

> **Người thực thi:** Antigravity, đóng vai `.claude/agents/senior-dev.md`. Đọc hết file này, `AGENTS.md`, plan `docs/plans/2026-10-21-adventure-map-fixes.md` (§1–§5 vẫn còn hiệu lực) và spec `docs/specs/2026-10-21-adventure-map-design.md` §4.3, §6 **trước khi sửa dòng code đầu tiên**.
> **Người review:** Claude (orchestrator). Mọi task chỉ được coi là xong khi Claude duyệt.

## 0. Kết quả review F1–F7 (`f89197f..bbacdb3`)

Claude đã tự chạy lại toàn bộ cổng và chụp app (bản production) cạnh bản thiết kế đã duyệt (PT):

- lint (0 lỗi), typecheck, format, 472 test, build, 18 e2e đều xanh;
- UI gần như khớp PT ở mọi mốc, ở cả 1280 px và 390 px.

Còn lại:

1. **Lỗi:** đủ 3 chương mà đảo Kho báu vẫn bị mây che. Spec §4.3 và PT (`fogT: r >= 3`) đều tan mây Cửa ải và Kho báu cùng lúc. Nguyên nhân: `AdventureMap.tsx` dòng 199 `treasure: m >= 4`.
2. **Lỗi:** khi đảo Cửa ải và Kho báu còn khóa, bờ đảo bị cắt thành cạnh thẳng (thấy rõ ở mốc 0–2, bản ngang). Nguyên nhân: `<filter id="isle-locked-filter">` và `isle-locked-filter-p` dùng vùng lọc mặc định (bbox + 10 %). Vùng này không chứa hết nét `shoal` rộng 30 (dọc 22) của đảo nhỏ.
3. **Lệch spec:** Hồng Hồng vẫn di chuyển bằng `left/top` (`transitionProperty: "left, top, transform"`). Spec §6 yêu cầu `transform`. Ledger F6 ghi "Dùng `transform`" là **sai sự thật**.
4. **Lệch PT:** huy hiệu tick dùng `tokens.success[600]` (`#1E6E40`); PT `.badge` là `#23814B` = `success[500]`.
5. **Quy trình:**
   - commit F4 sửa `MapNodeButton.tsx`, nằm ngoài danh sách file của task;
   - commit F7 (vốn chỉ để kiểm chứng) có đổi code `useRevealAnimation.ts` và `MapPreviewCard.tsx`;
   - bảng đối chiếu F2 ghi `v-fill #C2402A`, trong khi PT và code đều là `#B93E22`.

**Trả lời câu hỏi mở trong ledger** (có được sửa `HongHongSprite.tsx` không): **không sửa**. Sprite hiện đã khớp hình PT với tâm nhạt (U8).

**Ghi nhận, không sửa:** đảo đổi từ xám sang màu ngay lập tức, không chuyển dần 0.9 s. Lý do: filter SVG dạng `url()` không nội suy được. Đây là hệ quả của plan F2, chấp nhận như một lệch có chủ đích.

## 1. Luật

Toàn bộ §1–§2 của `docs/plans/2026-10-21-adventure-map-fixes.md` vẫn áp dụng. Nhấn mạnh:

- mỗi task chỉ sửa và stage **đúng** các file liệt kê trong task;
- một commit cho mỗi task, author `lcdkhoa`, không `Co-Authored-By`, không "Generated with…";
- **không push**: Claude review xong mới push;
- ledger chỉ ghi điều đã làm và đã thấy output. Ghi sai sự thật là trả lại.

---

## Task G1: Đảo Kho báu tan mây ở mốc 3

**File:** `src/features/map/AdventureMap.tsx` (chỉ khối `islandsUnlocked`), `src/features/map/AdventureMap.test.tsx`.

- [ ] Đổi `treasure: m >= 4` thành `treasure: m >= 3`, đúng spec §4.3 và PT (`fogT: r >= 3`).
- [ ] Trạng thái **điểm** Kho báu không đổi: ở mốc 3 vẫn khóa (đĩa xám, ổ khóa). Chỉ mây tan và đảo hết xám.
- [ ] Hoạt ảnh 2 → 3: mây Cửa ải và mây Kho báu cùng tan khi Hồng Hồng tới Cửa ải (vẫn qua `revealedMilestone`, không dùng thẳng `progress`).
- [ ] Test (mỗi ca một `it`):
  - mốc 3 tĩnh: nhóm `fogT` có trạng thái tan, đảo Kho báu không có `filter`, điểm Kho báu vẫn `aria-disabled="true"`;
  - hoạt ảnh 2 → 3: trước khi tới nơi `fogT` còn; sau khi tới nơi thì tan.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/AdventureMap.test.tsx`.
- [ ] Commit `fix(map): treasure island clears with the gate at milestone 3`.

## Task G2: Vùng filter đảo khóa không cắt bờ đảo

**File:** `src/features/map/WorldArt.tsx` (chỉ 2 thẻ `<filter>`), `src/features/map/WorldArt.test.tsx`.

- [ ] Cho 2 filter phủ toàn viewBox bằng thuộc tính chuẩn SVG `filterUnits="userSpaceOnUse"`:
  - `isle-locked-filter`: `x="0" y="0" width="1200" height="760"`;
  - `isle-locked-filter-p`: `x="0" y="0" width="360" height="960"`.
- [ ] Giữ nguyên `feColorMatrix` và `feComponentTransfer`.
- [ ] Xoá `style={{ transition: "filter 0.9s ease" }}` trên các nhóm đảo, vì nó không có tác dụng với `url()` (xem §0).
- [ ] Test: 2 filter có đủ `filterUnits`, `x`, `y`, `width`, `height` như trên.
- [ ] Ảnh chụp phóng to (`deviceScaleFactor: 2`, `clip` vùng `{ x: 260, y: 260, width: 940, height: 300 }` ở 1280×1080, mốc 1): bờ trắng quanh đảo Cửa ải và Kho báu phải tròn liền, không có cạnh thẳng. Đặt cạnh ảnh PT cùng vùng.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/WorldArt.test.tsx`.
- [ ] Commit `fix(map): locked-island filter covers the whole shoal`.

## Task G3: Hồng Hồng di chuyển bằng `transform`

**File:** `src/features/map/AdventureMap.tsx` (chỉ khối Hồng Hồng, `data-testid="hong-hong-guide"`), `src/features/map/AdventureMap.test.tsx`.

- [ ] Spec §6: sprite di chuyển bằng `transform`, không bằng `left/top`. Cách làm đề xuất (đã kiểm: `%` trong `translate()` tính theo kích thước chính phần tử):
  - lớp bọc `position: absolute; inset: 0; pointer-events: none`, cùng kích thước khung art;
  - đặt `transform: translate(<x/1200*100>%, <y/760*100>%)` (dọc: `/360`, `/960`) theo breakpoint `xs`/`md` như hiện tại;
  - `transition: transform <durMs>ms linear`;
  - sprite bên trong đặt tại `left: 0; top: 0`, giữ nguyên phần dịch `translate(-50%, -92%)` và `.at-node` (−58 px ngang, −50 px dọc).
  - Cách khác thì ghi lý do bằng evidence trong ledger trước khi làm.
- [ ] Không còn `left`/`top` nào đổi theo `pos`. `transitionProperty` không chứa `left` hay `top`.
- [ ] Vị trí trên màn hình phải **giống hệt** trước khi sửa ở mọi mốc. Chụp `m0`…`m5` ở 1280 và 390, đặt cạnh ảnh `review-after/` (§3).
- [ ] Giữ `data-pos`. E2e hiện có phải xanh mà không sửa test.
- [ ] Test: style của lớp bọc chứa `translate(` và không đặt `left`/`top` theo waypoint.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/AdventureMap.test.tsx`.
- [ ] Commit `fix(map): move Hồng Hồng with transform`.

## Task G4: Màu huy hiệu tick

**File:** `src/features/map/MapNodeButton.tsx`, `src/features/map/MapNodeButton.test.tsx` (nếu có test màu).

- [ ] Huy hiệu tick: `tokens.success[500]` (PT `.badge` `#23814B`).
- [ ] Chữ trạng thái "Đã xong" trong thẻ vẫn dùng `success[600]` (PT `.st-cleared` `#1E6E40`). Không đổi chỗ này.
- [ ] Cổng: lint → typecheck → `npx vitest run --project dom src/features/map/MapNodeButton.test.tsx`.
- [ ] Commit `fix(map): cleared badge uses approved green`.

## Task G5: Kiểm chứng toàn bộ, sửa ledger, Decision Log

**File:** `docs/changelogs.html`. Ledger `.superpowers/…` là file gitignored, không commit.

- [ ] Ledger, mục mới "Fix pass G1–G5". Ở mục F2/F6 cũ, **thêm** dòng "Đính chính" (không xoá lịch sử) cho 2 chỗ ghi sai:
  - `v-fill #C2402A` → thực tế là `#B93E22`;
  - "Dùng `transform`" → thực tế là `left/top`, đã sửa ở G3.
- [ ] Cổng (tắt dev server trước): `npm run lint && npm run typecheck && npm run format:check && npm run test && npm run build && npm run test:e2e`. Dán đuôi output thật của từng lệnh vào ledger.
- [ ] Ảnh chụp đủ bộ §4 của plan F1–F7 vào `shots/G5/`, kèm bảng đối chiếu cho các phần tử G1–G4.
- [ ] Entry **D-40** (tags `Design`, `Testing`): G1–G4 đã sửa; ghi lệch có chủ đích "đảo khóa đổi màu tức thì, không chuyển dần (filter SVG)".
- [ ] Commit `docs(map): verification and decision log for fix pass G1-G5`. Commit này **chỉ** chứa `docs/changelogs.html`. **Không push.**

## 2. Thứ tự

G1 → G2 → G3 → G4 → G5, tuần tự.

`git show --stat <commit>` của mỗi task chỉ được chứa file liệt kê trong task. Cần sửa file ngoài danh sách thì dừng lại, ghi câu hỏi vào ledger, không tự quyết.

## 3. Ảnh tham chiếu

- App sau F1–F7, Claude chụp: `.superpowers/sdd/2026-10-21-adventure-map/shots/review-after/`.
- Cách dựng PT cục bộ để chụp đối chiếu:
  1. tải `artifact-type/dc-runtime.js` từ artifact Design (link ở plan F1–F7 §1);
  2. lưu thành `support.js` cạnh bản chép `Main.dc.html` / `Mobile.dc.html` (đặt ở thư mục tạm, không ghi vào `_baseline/`);
  3. mở bằng Playwright qua `file://`;
  4. bấm "Hoàn thành chương đang chơi" để sang mốc kế tiếp, chờ khoảng 6 s cho hoạt ảnh xong.
