# Heart Quest — Sửa nội dung theo góp ý giáo viên (K1–K8)

> **Người thực thi:** Antigravity, đóng vai `.claude/agents/senior-dev.md`.
> **Đọc trước khi sửa dòng code đầu tiên:**
> - `AGENTS.md`;
> - spec `docs/specs/2026-10-21-teacher-content-fixes-design.md` (đã duyệt), đọc hết;
> - góp ý nguyên văn `docs/specs/2026-10-21-teacher-feedback.md`.
>
> **Người review:** Claude (orchestrator). Một task chỉ được coi là xong khi Claude duyệt.
> **Bắt đầu sau khi** đã commit G5 của `docs/plans/2026-10-21-adventure-map-fixes-2.md`.

## 0. Nguồn sự thật

Thứ tự ưu tiên khi có mâu thuẫn:

1. Câu chữ của giáo viên trong `docs/specs/2026-10-21-teacher-feedback.md`, chép **từng ký tự**.
2. Spec `docs/specs/2026-10-21-teacher-content-fixes-design.md`: quyết định U1–U4, bảng câu chữ, thiết kế.
3. Code hiện tại **không** phải nguồn sự thật cho những gì spec đã đổi.

Spec im lặng hoặc mơ hồ ở chỗ nào thì ghi câu hỏi vào ledger rồi **dừng task đó**. Không tự quyết.

## 1. Luật cứng (vi phạm là trả lại)

1. **Phạm vi file.** Mỗi task chỉ sửa và stage các file liệt kê trong task. Cần thêm file thì dừng lại và hỏi.
   - Không chạy `npm run format` cho toàn repo. Chỉ chạy `npx prettier --write <các file đã sửa>`.
   - Không commit khối `nextjs-agent-rules` mà `next dev` tự chèn vào `AGENTS.md`.
2. **Câu chữ.** Mọi câu trong bảng của spec phải có test so khớp chính xác (`toBe`, không dùng regex lỏng), đặt trong file `content.test.ts` của chương tương ứng.
3. **Màu.** Component không chứa hex hay `rgba()` literal. Chỉ dùng `var(--lh-*)`. Token mới chỉ đặt trong `semantic.ts` (K4).
4. **Không đổi:**
   - `max` của level hay chương, `scoring.ts`, `useImmuneLevel.ts`;
   - route, guard, storage, `Progress`;
   - bản đồ `src/features/map/*`;
   - `SampleGlyph.tsx`.
   - Không thêm dependency.
5. **Git.**
   - Author `lcdkhoa`. Không `Co-Authored-By`, không "Generated with…".
   - Mỗi task một commit trên `main`.
   - **Không push.** Claude review xong mới push (spec U1: phát hành gộp một đợt).
6. **Decision Log.** Mỗi task có thay đổi hành vi hoặc nội dung thì thêm **một** entry vào cuối mảng `DECISIONS` trong `docs/changelogs.html`, **cùng commit**.
   - ID nối tiếp entry cuối cùng có trong file (sau D-40 của G5).
   - Tag phải nằm trong `TAG_ORDER`.
7. **Ledger.** `.superpowers/sdd/2026-10-21-teacher-content/progress.md` (gitignored).
   - Mỗi task ghi: commit, file, đuôi output **thật** của từng lệnh kiểm chứng, ảnh chụp (nếu có), câu hỏi mở.
   - Ghi sai sự thật là trả lại task (đã xảy ra ở F6).
8. **Không bịa.** API của MUI, React hay Next chưa chắc thì đọc `node_modules/next/dist/docs/` hoặc tài liệu chính thức trước.

**Cổng mặc định của mỗi task:**
1. `npm run lint`;
2. `npm run typecheck`;
3. `npx vitest run <các file test của task>`.

Nếu task đụng engine dùng chung thì chạy thêm toàn bộ test của các level dùng engine đó.

---

## Task K1: Chương 3, câu hỏi động mạch phổi

**File:**
- `src/games/me-cung-trai-tim/content.ts` (chỉ `FIXES[0]`);
- `src/games/me-cung-trai-tim/content.test.ts` (mới);
- `docs/changelogs.html`.

- [ ] `FIXES[0].label` và `FIXES[0].reason` đúng spec §7. Giữ nguyên `wrong`, `right`, `options`.
- [ ] Test (`--project unit`):
  - `FIXES[0]` khớp từng ký tự;
  - các `label` khác nhau;
  - `right` và `wrong` đều nằm trong `options`;
  - `FIXES.length * 10 === CHAPTERS[2].levels[2].max`.
- [ ] Chạy cả `src/games/me-cung-trai-tim/FixMapLevel.test.tsx` cho xanh.
- [ ] Decision Log, tag `Game`:
  - spec sửa nội dung theo góp ý giáo viên đã được duyệt (U1–U4);
  - K1 xử lý ghi chú S3.
- [ ] Commit `fix(ch3): clearer pulmonary artery question in fix-map level`.

## Task K2: Chương 2, nhiệm vụ 2, câu chữ thực bào

**File:**
- `src/games/phao-dai-mien-dich/content.ts` (chỉ `DISPATCH_*` và `LESSONS[1]`);
- `src/games/phao-dai-mien-dich/content.test.ts` (mới);
- `src/games/phao-dai-mien-dich/DispatchLevel.test.tsx`;
- `docs/changelogs.html`.

- [ ] Các hằng đúng bảng spec §5. `DISPATCH_ANSWER` vẫn là `0`. Các phương án không trùng nhau (`Choices` dùng `key={text}`).
- [ ] Test unit: so khớp từng ký tự; các option là duy nhất.
- [ ] Sửa `DispatchLevel.test.tsx`:
  - dòng 87 đang khớp `/Sai cơ chế/`;
  - thêm `it` "ăn vi khuẩn thì hiện `DISPATCH_EAT`";
  - thêm `it` "thắng thì phản hồi chứa câu bạch cầu trung tính và đại thực bào, điểm vẫn `{raw:100, errors:0, hints:0}`".
- [ ] Chạy cả `Lessons.test.tsx`.
- [ ] Decision Log, tag `Game`: xử lý S2.
- [ ] Commit `fix(ch2): phagocytosis copy names only some white cells`.

## Task K3: `LevelShell` đọc lại phản hồi lặp

**File:**
- `src/games/engine/LevelShell.tsx`;
- `src/games/engine/LevelShell.test.tsx`;
- `docs/changelogs.html`.

- [ ] Theo spec §8: mỗi lần `feedback` được đặt (kể cả cùng chữ) thì `ModernAlert` mount lại.
  - Ví dụ: `key` tăng mỗi khi prop `feedback` đổi tham chiếu.
  - Không đổi API của `LevelShell`.
- [ ] Test DOM: render, rồi rerender với một object `feedback` mới có cùng `text`. Node alert phải là node mới (so tham chiếu).
- [ ] Chạy toàn bộ `src/games` (`npx vitest run src/games`). Mọi level dùng `LevelShell` phải xanh.
- [ ] Decision Log, tag `Game`.
- [ ] Commit `fix(engine): re-announce repeated level feedback`.

## Task K4: Token màu, `BloodPartIcon`, prop icon của `TapOrDrag`

**File:**
- `src/styles/semantic.ts`, `src/styles/theme.test.ts`;
- `src/games/vuong-quoc-mau/BloodPartIcon.tsx` (mới), `src/games/vuong-quoc-mau/BloodPartIcon.test.tsx` (mới);
- `src/games/engine/TapOrDrag.tsx`, `src/games/engine/TapOrDrag.test.tsx`.

- [ ] Thêm 7 token đúng bảng spec §4.1, đặt sau `--lh-blood-red`, kèm comment.
- [ ] `theme.test.ts`: `it` kiểm đủ 7 token và giá trị của chúng.
- [ ] `BloodPartIcon` theo spec §4.2:
  - `width="1em" height="1em"`, `aria-hidden`, `focusable="false"`, `data-part`;
  - màu chỉ qua `var(--lh-*)`.
- [ ] `BloodPartIcon.test.tsx`:
  - mỗi `part` render một SVG `aria-hidden` có `data-part` đúng;
  - icon huyết tương dùng `fill="var(--lh-plasma)"` và `stroke="var(--lh-plasma-stroke)"`.
- [ ] `TapOrDrag` theo spec §4.4: thêm `icon?` và `filledIcon?`, icon nằm trong `<span aria-hidden="true">`.
- [ ] `TapOrDrag.test.tsx`:
  - 7 test cũ pass **mà không sửa**;
  - thêm: icon render `aria-hidden` trước label, tên truy cập bằng đúng label;
  - thêm: `filledIcon` render trước `filled`;
  - thêm: dòng "Đang chọn: …" chỉ chứa label.
- [ ] Chạy `RepairVesselLevel.test.tsx` và `MatchFunctionsLevel.test.tsx`. Ở bước này chúng phải xanh mà chưa cần sửa.
- [ ] Ảnh chụp phóng to 400 % của 4 icon trên nền trắng và nền `--lh-selection-bg`: `shots/K4/icons-zoom.png`. Dùng một trang test tạm hoặc story Playwright trong `.superpowers/`, **không commit**.
- [ ] Không cần Decision Log ở task này (chưa đổi hành vi hiển thị).
- [ ] Commit `feat(ch1): blood-part icons, plasma tokens and optional TapOrDrag icons`.

## Task K5: Chương 1 dùng icon mới và câu chữ huyết tương

**File:**
- `src/games/vuong-quoc-mau/content.ts`, `src/games/vuong-quoc-mau/content.test.ts` (mới);
- `src/games/vuong-quoc-mau/DecodeCellsLevel.tsx` + `.test.tsx`;
- `src/games/vuong-quoc-mau/MatchFunctionsLevel.tsx` + `.test.tsx`;
- `src/games/vuong-quoc-mau/RepairVesselLevel.tsx` + `.test.tsx`;
- `e2e/helpers/chapters.ts` (chỉ khối chương 1);
- `docs/changelogs.html`.

- [ ] `parts` thành `{ name, icon }[]`; `clues[1].why`, `fns[0]`, `MATCH_HINT` đúng spec §4.3. Cập nhật comment đầu file.
- [ ] 3 level dùng `BloodPartIcon` theo bảng spec §4.5. Không còn 🔴 ⚪ ✨ 💧 làm hình thành phần máu trong thư mục chương 1. Kiểm bằng `grep`.
- [ ] `content.test.ts` (unit):
  - có 4 phần, 4 chức năng; `answers` là một hoán vị và bằng `[3, 2, 0, 1]`;
  - các câu huyết tương khớp từng ký tự;
  - `clues.length * 10 === 40`.
- [ ] Sửa test:
  - `MatchFunctionsLevel.test.tsx:19` thành `^${name}`;
  - `MatchFunctionsLevel.test.tsx:66` theo `MATCH_HINT` mới;
  - regex emoji trong `RepairVesselLevel.test.tsx:24,59,63`.
- [ ] Thêm test:
  - thẻ Huyết tương có `[data-part="plasma"]` và tên truy cập bắt đầu bằng `Huyết tương`;
  - vị trí 1 sau khi ghép hiện chức năng mới cùng icon;
  - Giải mã tế bào: chọn đúng mẫu 2 thì hiện `✅ ` cộng câu dài của giáo viên;
  - Vá thành mạch: bộ đếm tiểu cầu hiện đúng số icon, tên truy cập có số lượng.
- [ ] Sửa `e2e/helpers/chapters.ts:69` (bỏ emoji) và `:76` (`/^Tiểu cầu/`). Dòng `:61` sửa nếu shape của `parts` đổi.
- [ ] Ảnh chụp ở 360 và 1280 px, lưu vào `shots/K5/`:
  - lưới Giải mã tế bào;
  - Nối mạch ban đầu;
  - Nối mạch đã chọn Huyết tương;
  - Nối mạch đã ghép vị trí 1;
  - Nối mạch đã giải xong;
  - Vá thành mạch có 2 tiểu cầu;
  - focus-visible trên thẻ Huyết tương.
- [ ] Decision Log, tag `Game`, `Design`.
- [ ] Commit `fix(ch1): straw-yellow plasma and unified plasma function`.

## Task K6: Hình học và hình vẽ khớp bổ sung (chưa nối vào level)

**File:**
- `src/games/phao-dai-mien-dich/bindingShapes.ts` + `bindingShapes.test.ts` (mới);
- `src/games/phao-dai-mien-dich/ImmuneGlyphs.tsx` + `ImmuneGlyphs.test.tsx` (mới);
- `src/games/phao-dai-mien-dich/BindingStage.tsx` + `BindingStage.test.tsx` (mới).

- [ ] `bindingShapes.ts`: `Shape`, `SHAPE_NAME`, `fits`, `bumpPath(shape)`, `notchPath(shape)`, dựng từ một bộ kích thước chung (spec §6.1, §6.2).
- [ ] Test unit:
  - bảng 3×3 của `fits`;
  - mỗi shape có path nhô và path lõm khác nhau giữa các shape;
  - path không chứa `NaN`.
- [ ] `ImmuneGlyphs.tsx`: `Antigen` và `Antibody` theo spec §6.3; `aria-hidden`; có `data-shape`.
- [ ] `BindingStage.tsx`:
  - props `{ epitope, paratope?, state: "idle" | "docked" | "rejected", label }`;
  - các trạng thái và thời lượng theo spec §6.3;
  - export hằng `BIND_MS` (≤ 450) và `BOUNCE_MS` (≤ 550);
  - reduced-motion qua `useReducedMotion()`, có `data-motion="reduced"`;
  - không dùng `<mask>` hay `clipPath` theo id.
- [ ] Test DOM:
  - `role="img"` và `aria-label`;
  - `data-shape` đúng;
  - mock `@/components/icons/useReducedMotion` (giống `AdventureMap.test.tsx`): khi reduced thì không có animation, khi bình thường thì có.
- [ ] Ảnh chụp phóng to các tổ hợp (3 epitope × 3 paratope, trạng thái `docked`/`rejected` cuối) ở cỡ hiển thị 96 px: `shots/K6/pairs.png`. **Claude phải duyệt ảnh này trước khi làm K7.** Ghi vào ledger và dừng chờ duyệt.
- [ ] Commit `feat(ch2): complementary antigen-antibody shapes and binding stage`.

## Task K7: Nhiệm vụ 3 chương 2 dùng khớp bổ sung

**File:**
- `src/games/phao-dai-mien-dich/content.ts` (chỉ phần level 3 và `TEXTS[2]`), `src/games/phao-dai-mien-dich/content.test.ts`;
- `src/games/phao-dai-mien-dich/AntigenLevel.tsx` + `.test.tsx`;
- `e2e/helpers/chapters.ts` (chỉ khối chương 2, nhiệm vụ 3);
- `docs/changelogs.html`.

- [ ] `content.ts`:
  - `AntigenRound { epitope; paratopes }`, `ANTIGEN_ROUNDS` đúng spec §6.1;
  - xoá `Symbol3`, `SYMBOL_NAME`, `antigenMismatch`;
  - câu chữ đúng bảng spec §6.5;
  - sửa comment đầu file (dòng 1–2) cho đúng: ■ giờ là hình vuông nhiễu.
- [ ] `content.test.ts` thêm:
  - bất biến "mỗi vòng có đúng 1 paratope khớp, các paratope khác nhau, có 2 vòng";
  - mọi câu ở §6.5 khớp từng ký tự;
  - `ANTIGEN_WRONG_PICK` không bắt đầu bằng "❌".
- [ ] `AntigenLevel.tsx` theo spec §6.4:
  - quyết định đúng/sai và trạng thái tô màu đều gọi `fits`;
  - "đã khớp" được đặt đồng bộ ngay lúc bấm;
  - hiệu ứng nằm trong `ROUND_PAUSE_MS`;
  - sai thì không khóa nút;
  - "Thử lại" xoá trạng thái rung;
  - chữ hiển thị không có tên hình;
  - giữ guard `if (matched || timedOut) return`.
- [ ] Viết lại `AntigenLevel.test.tsx`. Chọn kháng thể theo dữ liệu (`paratopes.findIndex((p) => fits(epitope, p))`), không theo chữ. Mỗi ca dưới đây là một `it`:
  - đi đường hoàn hảo được 100;
  - chữ hiển thị không có tên hình nào (`SHAPE_NAME`), `aria-label` có;
  - chọn sai thì +1 lỗi, đúng một "❌", không nút nào bị disabled;
  - kháng thể khớp không bao giờ báo lỗi ở cả 2 vòng;
  - chọn đúng trong lúc đang rung sai thì thành công, không thêm lỗi;
  - bấm đúng liên tiếp nhiều lần chỉ có 1 lần thành công, `play("success")` gọi 1 lần, 1 lần sang vòng;
  - 1 sai được 85, 2 sai được 70;
  - 1 gợi ý được 85;
  - reduced-motion tắt hiệu ứng;
  - chọn đúng ở 14,9 s thì không hết giờ;
  - hết giờ tính 1 lỗi, Thử lại đưa đồng hồ về 15 s và xoá rung, kết quả 85;
  - unmount giữa lúc rung, khớp, nghỉ hay đếm ngược thì không còn timer (kiểm bằng `vi.getTimerCount()`, không đếm `-1`), không gọi `onComplete`;
  - câu hỏi cuối: sai thì +1 lỗi; đúng thì hiện `HOÀN THÀNH!` và khóa các lựa chọn.
- [ ] `e2e/helpers/chapters.ts:107-111`:
  - chọn theo `aria-label` "vùng gắn lõm hình tam giác" / "… tròn";
  - chờ vòng 2 bằng `Mẫu 2/2`.
- [ ] Ảnh chụp, lưu vào `shots/K7/`:
  - vòng 1 ở 360, 390 và 768 px;
  - đang khớp (khoảng 200 ms) và đã khớp ở 390 px;
  - đang rung sai ở 390 px;
  - đã khớp khi bật reduced-motion ở 390 px;
  - vòng 2 có thanh thời gian ở 360 px;
  - màn hết giờ ở 360 px;
  - câu hỏi cuối ở 360 px;
  - focus-visible trên kháng thể ở 390 px.
- [ ] Decision Log, tag `Game`, `Design`: xử lý S1.
- [ ] Commit `feat(ch2): antigen level uses complementary lock-and-key fit`.

## Task K8: Kiểm chứng toàn bộ

**File:**
- `docs/specs/2026-10-20-nextjs-migration-design.md`: chỉ thêm "(đã xử lý 2026-10-21, xem `docs/specs/2026-10-21-teacher-content-fixes-design.md`)" vào cuối 3 dòng S1, S2, S3;
- `e2e/guard.spec.ts`;
- `docs/changelogs.html`.

- [ ] Mở rộng khối 360×640 trong `e2e/guard.spec.ts`: kiểm không cuộn ngang ở các route sau, và thêm một khối 390×844.
  - `/vuong-quoc-mau/nhiem-vu-1..3`
  - `/phao-dai-mien-dich/nhiem-vu-2..3`
  - `/me-cung-trai-tim/nhiem-vu-3`

  Seed tiến độ giống cách các test hiện có đang làm.
- [ ] Cổng đầy đủ (tắt dev server trước): `npm run lint && npm run typecheck && npm run format:check && npm run test && npm run build && npm run test:e2e`. Dán **đuôi output thật** của từng lệnh vào ledger.
- [ ] Golden path e2e vẫn ra 300/300 "Huyền thoại Sự sống".
- [ ] Bảng đối chiếu trong ledger: mục tiêu chí chấp nhận (spec §9, 1–8) | bằng chứng (test, ảnh, output) | đạt/không.
- [ ] Decision Log, tag `Testing`, `Docs`: tổng kết đợt; ghi rủi ro "câu nhiễu nhiệm vụ 2 dễ đoán" để giáo viên cân nhắc.
- [ ] Commit `test: verification and decision log for teacher content fixes`. **Không push.**

## 2. Thứ tự

Làm tuần tự: K1 → K2 → K3 → K4 → K5 → K6 → (Claude duyệt ảnh K6) → K7 → K8.

- `git show --stat <commit>` của mỗi task chỉ được chứa đúng file liệt kê trong task đó.
- Gặp chỗ không rõ thì ghi câu hỏi vào ledger và dừng, không đoán.

## 3. Ảnh chụp

- Chụp bằng Playwright. Script đặt trong `.superpowers/sdd/2026-10-21-teacher-content/` (gitignored, không commit).
- Chạy trên bản `npm run build && npm run start` hoặc `next dev`. Seed `heart_quest_progress` để mở khóa level cần chụp.
- Xem mẫu seed trong `.superpowers/sdd/2026-10-21-adventure-map/shoot.mjs`.
- Ảnh trạng thái cuối chụp với `reducedMotion: "reduce"`. Ảnh "đang khớp" và "đang rung" chụp không bật reduced-motion.
- Lưu vào `.superpowers/sdd/2026-10-21-teacher-content/shots/<task>/<trạng-thái>-<rộng>.png`.
