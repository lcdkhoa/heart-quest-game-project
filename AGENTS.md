# AGENTS.md — Heart Quest (Hồng Hồng phiêu lưu kí)

Hướng dẫn chung cho mọi coding agent (Claude Code, Codex, Cursor, Copilot, Gemini…) làm việc trong repo này.
File `CLAUDE.md` import file này và bổ sung phần riêng cho Claude.

## 1. Dự án

- **Tên:** Heart Quest AI (EN) · Hồng Hồng phiêu lưu kí (VI).
- **Lĩnh vực:** Giáo dục, môn Khoa học tự nhiên 8 — phần Sinh học (máu, miễn dịch, hệ tuần hoàn).
- **Người dùng:** học sinh lớp 8. Toàn bộ UI bằng tiếng Việt, phải giữ đúng dấu.
- **Nhân vật dẫn đường:** Hồng Hồng (tế bào hồng cầu).

### Luồng chơi hiện tại (nguồn: `index.html`)

`welcome` (nhập tên, lớp) → `map` (3 vùng đất, mở khóa tuần tự) → mỗi chương: `video` (phải xem hết) → `brief` (nhiệm vụ) → `game` (iframe `games/gameN.html`) → `reward` (bảo vật) → sau đủ 3 chương: `gate` (ghép bảo vật ↔ vai trò) → `treasure` → `certificate` (in A4 / tải PDF / xuất CSV).

| Chương | Tên | Video | Game | Thang điểm thô (`max`) |
|---|---|---|---|---|
| 1 | Vương quốc Máu | `assets/video1.mp4` | `games/game1.html` | 75 |
| 2 | Pháo đài Miễn dịch | `assets/video2.mp4` | `games/game2.html` | 500 |
| 3 | Mê cung Trái tim | `assets/video3.mp4` | `games/game3.html` | 100 |

Điểm mỗi chương được quy đổi về 100 (`round(raw/max*100)`), tổng tối đa 300. Danh hiệu: ≥270 "Huyền thoại Sự sống", ≥210 "Chuyên gia Sự sống", còn lại "Nhà thám hiểm Sự sống".

### Hợp đồng game → shell trong baseline

Bản Next.js bỏ iframe (xem mục 2), nhưng ý nghĩa dữ liệu kết quả (`raw`, `max`, `errors`, `hints`) là nguồn tham chiếu cho cách tính điểm. Trong baseline, game gửi lên parent khi hoàn thành:

```js
window.parent.postMessage({ hq: 'complete', chapter: N, raw, max, errors, hints }, '*')
```

Shell chỉ chấp nhận khi: đang ở màn game, chưa nhận lần nào, `e.source` là iframe hiện tại, `chapter` khớp, `raw`/`max` là số và `max > 0`.

### Lưu trữ

- Không có backend, không tài khoản. Tiến độ lưu `localStorage` key `heart_quest_ai_integrated_v1`
  (shape: `name, className, scores[4], cleared[4], errors[4], hints[4], watched[4], certificate, completedDate`; index 0 bỏ trống).
- `game1.html` ghi thêm key riêng `heartQuestAdventure`.
- PDF giấy chứng nhận được dựng thủ công từ canvas (không dùng thư viện), CSV có BOM UTF-8.

## 2. Trạng thái & hướng đi

- **Baseline (chỉ tham khảo, gitignored, không commit):** `_baseline/` gồm `index.html` (shell SPA tự viết), `games/game1-3.html` (3 game độc lập, chạy trong iframe), `assets/` (3 ảnh + 3 video ~20 MB). Mọi đường dẫn baseline ở mục 1 đều nằm dưới `_baseline/`.
- **Mục tiêu:** viết lại thành Next.js (bản stable mới nhất tại thời điểm scaffold, App Router, TypeScript). Repo chỉ commit code Next.js.
- Kiến trúc chi tiết: xem `docs/` (tạo khi spec được duyệt). Khi chưa có spec + plan được duyệt thì **không scaffold, không cài dependency**.

### Quyết định đã chốt với user (2026-10-20)
| Chủ đề | Quyết định |
|---|---|
| Game | Viết lại thành React component ngay, **không dùng iframe**. HTML baseline chỉ để tham khảo. |
| Tên | Bỏ chữ "AI": "Heart Quest" / "Hồng Hồng phiêu lưu kí". |
| Lưu trữ | Hiện tại `localStorage`. Sắp tới có backend (đăng nhập, lưu điểm…) → lớp lưu trữ phải tách interface để thay được. |
| Ngôn ngữ | Chỉ tiếng Việt, không i18n. |
| Hành vi | Được phép đổi so với baseline, nhưng **phải hỏi user kỹ** từng thay đổi khi soạn spec/plan. |
| Styling | MUI + design token; tham khảo và copy common component từ `D:\personal_repo\littlehouse-project` (Ngôi Nhà Nhỏ) để quy chuẩn; được sáng tạo thêm vì đây là web game học, module con của Ngôi Nhà Nhỏ. **Theo brand sáng của Ngôi Nhà Nhỏ + điểm nhấn game** (không giữ nền tối của baseline). |
| Video | Online: link YouTube theo component video của Ngôi Nhà Nhỏ (tạm mock link). mp4 của baseline đóng gói kèm app (`public/media`), dùng khi YouTube không dùng được — offline, bị chặn, lỗi (D-11). Nút "Bước vào nhiệm vụ" chỉ xuất hiện khi video tới cuối. Lần xem đầu: ẩn thanh tua, điều khiển tự làm (Phát/Tạm dừng, Lùi 10 giây, Xem lại từ đầu). Từ lần hai: điều khiển mặc định, tua tự do (D-09). |
| Route | Slug tiếng Việt không dấu: `/`, `/ban-do`, `/vuong-quoc-mau`, `/phao-dai-mien-dich`, `/me-cung-trai-tim`, `/cua-ai-cuoi`, `/kho-bau`, `/giay-chung-nhan`. Trang giới thiệu nhiệm vụ của chương: `/<chuong>/nhiem-vu`. Mỗi level là route riêng `/<chuong>/nhiem-vu-<n>`. Vào route chưa mở khóa → kiểm tra đã pass chặng/level trước chưa, chưa thì quay về. |
| Dữ liệu | Chưa có người dùng thật → schema mới hoàn toàn, không migrate dữ liệu baseline, không cần version. |
| Chứng nhận | Giữ cách dựng PDF từ canvas như baseline; phong cách cuộn giấy da thời trung cổ. |
| Deploy | Hiện tại Vercel; sau này có thể Oracle hoặc Azure/AWS → tránh phụ thuộc tính năng riêng của Vercel. DNS do Cloudflare quản lý. |
| Offline | Cho phép PWA chạy offline — **giai đoạn 2** (sau bản web). |
| Hạn & phạm vi | Bản web chơi trọn 3 chương lên Vercel **trước 2026-10-22**. PWA, Docker/standalone, backend: giai đoạn 2. |
| Backend (sau) | Dùng chung tài khoản Ngôi Nhà Nhỏ (better-auth của littlehouse). |
| Hành vi chi tiết | Xem `docs/specs/2026-10-20-nextjs-migration-design.md` §12 (Q1–Q28) và D-10, D-11. |
| Tên miền | Hiện độc lập; khi deploy: `honghongphieuluuki.ngoinhanho.com.vn`. |

## 3. Quy tắc bắt buộc

### 3.1 Không bịa, đủ chứng cứ mới code
- Không bịa API, prop, config, version, tên file, hành vi thư viện. Kiểm tra trong code / docs chính thức trước.
- Không code khi chưa đủ chứng cứ. Thiếu thông tin hoặc có nhiều cách hiểu → **hỏi user**, không tự đoán.
- Khi port từ HTML cũ: hành vi, nội dung học thuật, điểm số, đáp án phải giữ nguyên trừ khi user yêu cầu đổi. Nội dung Sinh học sai thì báo user, không tự sửa.

### 3.2 Test & kiểm chứng
1. Bắt đầu bằng lint và type-check.
2. Chạy test nhỏ nhất liên quan tới thay đổi.
3. Chỉ mở rộng sang integration / e2e khi thật sự cần.
4. Không retry lỗi một cách mù quáng. Đọc evidence (log, stack trace, output) và sửa root cause.
5. Không tuyên bố "xong / pass" khi chưa chạy lệnh kiểm chứng và thấy output.

### 3.3 Git
- Author duy nhất: **lcdkhoa**. Dùng git config local của repo, không dựa vào config global.
- **Không** thêm `Co-Authored-By`, không thêm dòng "Generated with …" vào commit message hay PR description.
- Chỉ commit / push khi user yêu cầu. Không force-push, không `--no-verify`.
  - Ngoại lệ đã được duyệt cho **giai đoạn 1** (D-12): được push lên `main` khi một milestone đã qua đủ cổng kiểm chứng. Vercel deploy tự động từ `main`.

- Remote: `origin` = `https://github.com/lcdkhoa/heart-quest`.

### 3.4 Changelog (Decision Log) — bắt buộc sau mỗi thay đổi
- File: `docs/changelogs.html` (cùng định dạng với Decision Log của `littlehouse-project`). Dữ liệu nằm trong mảng `DECISIONS[]` ở cuối file.
- Sau **mỗi** thay đổi đáng kể (quyết định kiến trúc / hành vi / quy ước, hoặc hoàn thành một mảng việc), thêm **một** entry mới ở cuối mảng bằng cách `Edit` ngay trước `];`. Không cần đọc cả file.
- Entry cùng commit với thay đổi mà nó ghi lại.
- Đảo một quyết định cũ: thêm entry mới có `"reverses": true`, **không sửa lịch sử**.
- Chỉ bug-fix / refactor thuần / thêm test mà không đổi quyết định thì được bỏ qua.
- `decision`/`notes` nhận Markdown inline (`**bold**`, `` `code` ``). Tag phải nằm trong `TAG_ORDER` của file.

```js
{ "id":"D-08", "date":"2026-10-21", "decision":"**Tóm tắt in đậm.** Chi tiết…",
  "notes":"Bằng chứng, thứ cố ý KHÔNG làm, bẫy cho phiên sau…",
  "tags":["Routing","Testing"] },
```

### 3.5 Phong cách code
- Viết code giống code xung quanh: đặt tên, mật độ comment, idiom.
- UI text tiếng Việt có dấu đầy đủ; identifier và comment kỹ thuật bằng tiếng Anh.
- Tôn trọng `prefers-reduced-motion`, focus-visible, và hiển thị tốt trên mobile (học sinh dùng điện thoại/máy tính bảng).
- Hướng đồ họa (phong cách storybook, màu, nút, tranh minh họa, chuyển động, prompt tạo ảnh): đọc `.claude/skills/heart-quest-art-direction/SKILL.md` trước khi thiết kế hoặc dựng UI.

## 4. Quy trình làm việc theo vai trò

| Giai đoạn | Vai trò | Đầu ra |
|---|---|---|
| Plan / Spec | **SA** (kiến trúc), **PM** (phạm vi, ưu tiên, mốc), **BA** (luồng nghiệp vụ, yêu cầu, nội dung học thuật), **QA** (tiêu chí chấp nhận, kế hoạch test) | Spec trong `docs/`, được user duyệt |
| Thực thi | **Senior Dev** | Code + test theo plan đã duyệt |

Định nghĩa vai trò cho Claude Code: `.claude/agents/{sa,pm,ba,qa,senior-dev}.md`. Agent khác dùng các file này làm mô tả vai trò.

**Giới hạn sub-agent:** tối đa **2** sub-agent chạy cùng lúc. Cần nhiều vai/task hơn thì chạy theo đợt, mỗi đợt ≤ 2.

Agent ngoài hệ sinh thái Claude có thể nhận phần thực thi, nhưng phải tuân thủ toàn bộ file này và chỉ làm theo plan đã được duyệt.

## 5. Lệnh

Package manager: npm (Node 24). Bản gốc tĩnh: mở `_baseline/index.html` trực tiếp hoặc qua static server.

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Chạy dev server Next.js |
| `npm run build` / `npm run start` | Build / chạy bản production |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` / `npm run format:check` | Prettier ghi / kiểm tra |
| `npm run test` | Toàn bộ Vitest (project `unit` + `dom`) |
| `npm run test:unit` | Vitest project `unit` (node, `src/**/*.test.ts`) |
| `npm run test:dom` | Vitest project `dom` (jsdom, `src/**/*.test.tsx`) |
| `npm run test:e2e` | Playwright (build + start rồi chạy `e2e/`) |
