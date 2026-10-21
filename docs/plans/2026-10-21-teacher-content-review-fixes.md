# Heart Quest: sửa sau review K1–K8 (R0–R6)

> **Người thực thi:** Antigravity, đóng vai `.claude/agents/senior-dev.md`.
> **Đọc hết trước khi sửa dòng code đầu tiên:**
> - `AGENTS.md`;
> - spec `docs/specs/2026-10-21-teacher-content-review-fixes-design.md`;
> - spec gốc `docs/specs/2026-10-21-teacher-content-fixes-design.md` §6. Spec mới chỉ sửa những gì nó nêu; phần còn lại của §6 vẫn giữ.
>
> **Người review:** Claude (orchestrator). Merge vào `main` chỉ khi Claude duyệt **và** user đồng ý.

## 0. Nhánh riêng (BẮT BUỘC, đọc trước tiên)

Đợt K1–K8 đã push thẳng `main` trước khi review, và Vercel tự deploy từ `main`. Lần này **tuyệt đối không** đụng `main`.

```bash
git fetch origin
git switch -c fix/teacher-content-review origin/claude/sharp-carson-kn1alb
git config user.name   # phải là lcdkhoa
```

- Nhánh gốc `origin/claude/sharp-carson-kn1alb` = `main` (`8c064d2`) + commit spec/plan này.
- Mọi commit nằm trên `fix/teacher-content-review`.
- **Cấm:**
  - `git push origin main`, `git push` khi đang ở `main`;
  - merge vào `main`, rebase `main`, force-push;
  - ngoại lệ D-12 **không áp dụng** cho đợt này.
- Chỉ push nhánh `fix/teacher-content-review`, và chỉ ở bước R6 (`git push -u origin fix/teacher-content-review`).
- Ở R6, mở Pull Request `fix/teacher-content-review` → `main`. **Không merge.** Không bật auto-merge.
- Nếu lỡ commit trên `main`: dừng ngay, ghi vào ledger, báo lại. Không tự sửa bằng reset hay force-push.

## 1. Luật cứng (vi phạm là trả lại)

1. **Phạm vi file.** Mỗi task chỉ sửa và stage các file liệt kê trong task. Cần thêm file thì dừng và hỏi.
   - Chỉ chạy `npx prettier --write <các file đã sửa>`. Không format toàn repo.
   - Không commit khối `nextjs-agent-rules` mà `next dev` tự chèn vào `AGENTS.md`.
2. **Không đổi:**
   - câu chữ trong mọi `content.ts`;
   - `ANTIGEN_ROUNDS`, `fits`, `SHAPE_NAME`, `max`, `scoring.ts`, `useImmuneLevel.ts`;
   - route, guard, storage, `src/features/map/*`, `SampleGlyph.tsx`, `package.json`.
3. **Màu.** Không viết hex hay `rgba()` literal trong component. Chỉ dùng `var(--lh-*)`.
4. **Số hình học.** Mọi kích thước lấy từ bảng hằng của spec §4.1 và §4.3. Không viết lại 7/8/11/12/14/16 trong path.
5. **Git.**
   - Author `lcdkhoa`. Không `Co-Authored-By`, không "Generated with…".
   - Mỗi task một commit.
6. **Decision Log.** Task nào ghi "Decision Log" thì thêm **một** entry vào cuối mảng `DECISIONS` trong `docs/changelogs.html`, cùng commit.
   - ID nối tiếp entry cuối cùng (sau **D-47**).
   - Tag trong `TAG_ORDER`.
   - Nội dung phải đúng **cái code thật sự làm**, không chép lại spec. D-44/45/46 bị trả lại vì lý do này.
7. **Ledger.** `.superpowers/sdd/2026-10-21-review-fixes/progress.md`.
   - Mỗi task ghi: commit, file, đuôi output **thật** của từng lệnh kiểm chứng, câu hỏi mở.
   - Ở R6, nội dung ledger được dán vào mô tả PR.
   - Không được ghi "pass" khi chưa thấy output.
8. **Không bịa.** API của MUI, React hay Next chưa chắc thì đọc tài liệu chính thức hoặc `node_modules/next/dist/docs/` trước.
9. **Mơ hồ thì dừng.** Spec im lặng ở đâu thì ghi câu hỏi vào ledger và dừng task đó. Không đoán.

**Cổng mặc định của mỗi task:**
1. `npm run lint`;
2. `npm run typecheck`;
3. `npx vitest run <các file test của task>`.

---

## Task R0: Tạo nhánh

- [ ] Làm đúng mục 0. Ghi vào ledger output của `git status -sb` và `git log --oneline -3`.
  - Dòng đầu phải là `## fix/teacher-content-review`.

## Task R1: Hình học khớp bổ sung

**File:**
- `src/games/phao-dai-mien-dich/bindingShapes.ts`, `src/games/phao-dai-mien-dich/bindingShapes.test.ts`;
- `src/games/phao-dai-mien-dich/ImmuneGlyphs.tsx`, `src/games/phao-dai-mien-dich/ImmuneGlyphs.test.tsx`.

- [ ] `bindingShapes.ts` đúng API ở spec §4.3:
  - các hằng: `CLEARANCE`, `BUMP`, `ARM_CX`, `ARM_TOP_Y`, `ANTIGEN_BASE_Y`, `ANTIBODY_OFFSET_Y`, `DOCK_OFFSET`, `MIN_REJECT_GAP`;
  - `bumpPath`, `notchPath`, `notchSegment` dùng chung một hàm sinh;
  - `antibodyOutline(paratope?)`;
  - `restGap` theo thuật toán spec §4.2: lấy mẫu chu vi ≥ 400 điểm, chặt nhị phân 30 vòng, ghi nhớ lười.
- [ ] Xoá `NOTCH_WIDTH`, `NOTCH_DEPTH`, `BUMP_WIDTH`, `BUMP_DEPTH`.
- [ ] `ImmuneGlyphs.tsx`:
  - `Antigen` đặt phần nhô ở `ARM_CX`, `ANTIGEN_BASE_Y`;
  - `Antibody` dùng `antibodyOutline(paratope)`, **bỏ stroke** (spec §5);
  - `import type { Shape }`; bỏ `import * as React`, dùng import có tên (`type SVGProps`).
- [ ] `bindingShapes.test.ts` (`--project unit`), giữ các test cũ còn đúng và thêm:
  - `DOCK_OFFSET === 24`;
  - `restGap(s, s) === 0` với cả 3 hình;
  - `restGap(e, p) >= MIN_REJECT_GAP` với cả 6 cặp sai;
  - bảng giá trị spec §4.2, sai số ±0,15 (`expect(Math.abs(a - b)).toBeLessThanOrEqual(0.15)`);
  - `notchSegment(s, 0, 0)` cho cùng các điểm như `notchPath(s)`, sau khi bỏ lệnh `M`/`L` đầu (so chuỗi đã chuẩn hoá);
  - khe rộng nhất ≤ 18, khe hẹp nhất ≥ 8 (spec §4.1);
  - không path nào chứa `NaN`.
- [ ] `ImmuneGlyphs.test.tsx`: `Antibody` không có thuộc tính `stroke`; giữ các test cũ.
- [ ] Ảnh `shots/R1/pairs.png`: lưới 3×3 (epitope × paratope).
  - Mỗi ô dựng `Antigen` dời `DOCK_OFFSET − restGap` phía trên `Antibody` (như `BindingStage`).
  - Cỡ hiển thị 180 px mỗi ô; thêm một hàng 3 kháng thể ở 72 px.
  - Dùng trang tạm trong `.superpowers/`, **không commit**.
  - Mẫu tham chiếu Claude đã dựng: cặp đúng ngồi khít; mọi cặp sai có khe hở rõ giữa thân kháng nguyên và kháng thể.
- [ ] Không cần Decision Log (chưa nối vào level).
- [ ] Commit `fix(ch2): per-shape bump/notch sizes so wrong pairs never fit`.

## Task R2: Hiệu ứng chạm đúng chỗ, chọn sai rung lại, guard bằng ref

**File:**
- `src/games/phao-dai-mien-dich/BindingStage.tsx`, `src/games/phao-dai-mien-dich/BindingStage.test.tsx`;
- `src/games/phao-dai-mien-dich/AntigenLevel.tsx`, `src/games/phao-dai-mien-dich/AntigenLevel.test.tsx`;
- `docs/changelogs.html`.

- [ ] `BindingStage.tsx` theo spec §5:
  - `"use client"`; import có tên; `import type`;
  - `docked` dùng `DOCK_OFFSET`;
  - `rejected` dùng `--hq-reject-y` = `DOCK_OFFSET − restGap(epitope, paratope)`, đặt inline;
  - keyframes rung ±4 px tại `var(--hq-reject-y)`;
  - prop mới `attempt: number`, nhóm kháng nguyên có `key={attempt}`;
  - `data-stop` trên nhóm kháng nguyên;
  - reduced-motion: `rejected` đứng yên ở `stop`;
  - ô trống dùng `antibodyOutline()`, chữ dùng `--lh-text-secondary`, phần chữ không có `opacity`;
  - `antibody-group` dùng `ANTIBODY_OFFSET_Y`.
- [ ] `AntigenLevel.tsx` theo spec §6: `pickedIdx`, `lockRef`, `attempt`. Không đổi gì khác.
- [ ] `BindingStage.test.tsx` thêm:
  - `rejected` (tam giác lên tròn): `data-stop` ≈ `24 − 4.00` (±0,15), và style chứa `--hq-reject-y`;
  - rerender với `attempt` tăng thì nhóm kháng nguyên là node mới (so tham chiếu);
  - reduced-motion + `rejected`: không animation, transform ở `stop`;
  - reduced-motion + `docked`: không transition, transform ở `DOCK_OFFSET`.
- [ ] `AntigenLevel.test.tsx`, sửa và thêm:
  - helper `visibleText(container)` = `container.textContent`. Ca "không lộ tên hình" kiểm **mọi** giá trị `SHAPE_NAME` không có trong `visibleText` ở các trạng thái: idle vòng 1, đang rung sai, đã khớp vòng 1, vòng 2, hết giờ, câu hỏi cuối, hoàn thành. Thay ca cũ ở dòng 78–93;
  - khớp: `[data-paratope]` của stage bằng kháng thể đã bấm;
  - hai `.click()` lên kháng thể đúng **trong cùng một `act`**: `play("success")` gọi 1 lần; sau `ROUND_PAUSE_MS` chỉ sang vòng 1 lần;
  - chọn sai 2 lần liên tiếp trong 500 ms: nhóm kháng nguyên là node mới, lỗi +2;
  - hết giờ sau một lần chọn sai đang rung: "Thử lại" xoá rung (stage về `idle`), đồng hồ về 15 s;
  - các ca unmount (dòng 283–304): thay `toBeLessThan(active)` bằng `vi.advanceTimersByTime(1)` rồi `expect(vi.getTimerCount()).toBe(0)`;
  - reduced-motion: kiểm `data-motion="reduced"` ở cả `rejected` và `docked`, không chỉ `idle`;
  - mọi ca còn lại của plan K7 giữ xanh.
- [ ] Chạy `npx vitest run src/games/phao-dai-mien-dich` cho xanh toàn bộ.
- [ ] Ảnh `shots/R2/` (chạy app, seed tiến độ như `.superpowers/sdd/2026-10-21-adventure-map/shoot.mjs`):
  - vòng 1 ở 360 px;
  - rung sai giữa chừng (khoảng 150 ms) ở 390 px, cho **cả 2** kháng thể sai;
  - đã khớp ở 390 px;
  - reduced-motion + chọn sai ở 390 px (đứng ở `stop`);
  - vòng 2 ở 360 px;
  - lưới nút kháng thể phóng to 300 % ở 360 px.
- [ ] Decision Log, tag `Game`, `Design`:
  - kích thước riêng từng hình, `restGap ≥ 3,5`;
  - rung dừng đúng chỗ chạm và chạy lại mỗi lần sai;
  - guard bằng ref.
- [ ] Commit `fix(ch2): antigen stops at real contact, re-shakes, ref-guarded match`.

## Task R3: Phản hồi không đọc hai lần

**File:**
- `src/components/ModernAlert/index.tsx`, `src/components/ModernAlert/index.test.tsx`;
- `src/games/engine/LevelShell.tsx`, `src/games/engine/LevelShell.test.tsx`;
- `docs/changelogs.html`.

- [ ] `ModernAlert`: prop tùy chọn `role?: "alert" | "status" | "none"`, mặc định `"alert"`. Có JSDoc như các prop khác.
- [ ] `LevelShell`: truyền `role="none"`; thêm JSDoc cho `feedback` theo spec §7.
- [ ] Test:
  - `ModernAlert` mặc định vẫn `role="alert"`; `role="none"` thì không có `role="alert"`;
  - `LevelShell` không có `[role="alert"]` bên trong `[role="status"]`;
  - rerender **cùng tham chiếu** `feedback` thì node giữ nguyên; object mới cùng text thì node mới (ca K3 giữ).
- [ ] Chạy `npx vitest run src/games src/components` cho xanh. Mọi level dùng `LevelShell` phải xanh.
  - Hiện chỉ `ModernAlert/index.test.tsx` và `LevelShell.test.tsx` dùng `ByRole("alert")` (Claude đã grep). Nếu test khác fail vì đổi role thì **dừng và ghi vào ledger**, không sửa ngoài phạm vi.
- [ ] Kiểm tay VoiceOver/NVDA nếu có; nếu không, ghi rõ trong ledger.
- [ ] Decision Log, tag `Game`.
- [ ] Commit `fix(engine): single live region for level feedback`.

## Task R4: Tải PDF khi thiếu font

**File:**
- `src/features/certificate/download.ts`, `src/features/certificate/download.test.ts` (mới);
- `docs/changelogs.html`.

- [ ] `loadCertFonts` dùng `Promise.allSettled` (spec §8). Sửa comment cho đúng: "never rejects; missing fonts fall back".
- [ ] Test (`--project unit` hoặc `dom`, theo nơi `document` có sẵn):
  - stub `document.fonts.load` reject ở một lần gọi thì `loadCertFonts` vẫn resolve;
  - gọi đủ 3 lần `load`;
  - không có `document.fonts` thì resolve.
- [ ] Chạy `npx vitest run src/features/certificate`.
- [ ] Decision Log, tag `Certificate`. Ghi nguyên nhân gốc: fallback của `next/font` khai `src: local(Arial)` / `local(Times New Roman)`, máy thiếu font thì `fonts.load` reject.
- [ ] Commit `fix(certificate): PDF download survives missing fallback fonts`.

## Task R5: Ảnh bổ sung cho đợt K (không đổi code)

**File:** không file nào trong repo. Chỉ ledger và ảnh.

Bổ sung bằng chứng còn thiếu của đợt K (spec gốc §9.7):

- [ ] `shots/R5/`:
  - 4 icon thành phần máu phóng to 400 % trên nền trắng và nền `--lh-selection-bg`;
  - chương 1: lưới Giải mã tế bào, Nối mạch ban đầu, Nối mạch đã ghép vị trí 1, Vá thành mạch có 2 tiểu cầu, ở 360 và 1280 px;
  - focus-visible trên thẻ Huyết tương ở 360 px.
- [ ] Ghi vào ledger mọi chỗ trông sai (cắt chữ, tràn, icon mờ). **Không sửa**; báo lại.

## Task R6: Kiểm chứng toàn bộ, push nhánh, mở PR

**File:** `docs/changelogs.html`.

- [ ] Tắt dev server. Chạy `npm run lint && npm run typecheck && npm run format:check && npm run test && npm run build && npm run test:e2e`.
  - Dán đuôi output thật của **từng** lệnh vào ledger.
- [ ] Golden path ra 300/300 "Huyền thoại Sự sống" **và** bắt được `download` PDF.
- [ ] Bảng đối chiếu tiêu chí spec §10 (1–9): mục | bằng chứng | đạt/không.
- [ ] Decision Log, tag `Testing`, `Process`. Tổng kết đợt R; ghi các mục spec §9 còn chờ giáo viên.
- [ ] Commit `test: verification and decision log for review fixes`.
- [ ] `git push -u origin fix/teacher-content-review`. Không push nhánh nào khác.
- [ ] Mở PR `fix/teacher-content-review` → `main`:
  - tiêu đề `Sửa sau review K1–K8: hình khớp bổ sung, phản hồi, PDF`;
  - mô tả: nội dung ledger (đuôi output, bảng đối chiếu, câu hỏi mở) + danh sách ảnh;
  - không có dòng "Generated with…";
  - **không merge**, không bật auto-merge.
- [ ] Dừng. Báo lại link PR.

## 2. Thứ tự

R0 → R1 → R2 → R3 → R4 → R5 → R6, tuần tự.

- `git show --stat <commit>` của mỗi task chỉ chứa đúng file liệt kê.
- Gặp chỗ không rõ thì ghi vào ledger và dừng task đó; các task sau không phụ thuộc thì được làm tiếp.

## 3. Ảnh chụp

- Chụp bằng Playwright; script để trong `.superpowers/sdd/2026-10-21-review-fixes/` (không commit).
- Chạy trên `npm run build && npm run start`. Seed tiến độ để mở khóa level cần chụp.
- Ảnh trạng thái cuối chụp với `reducedMotion: "reduce"`; ảnh "đang rung" chụp không bật reduced-motion.
- Lưu vào `.superpowers/sdd/2026-10-21-review-fixes/shots/<task>/<trạng-thái>-<rộng>.png`.
- Claude sẽ chụp lại độc lập từ nhánh đã push để đối chiếu. Ảnh không khớp mô tả trong ledger là trả lại.
