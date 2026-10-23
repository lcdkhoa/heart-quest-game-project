---
name: heart-quest-art-direction
description: Use when designing, mocking up, or building any visual surface in Heart Quest (Hồng Hồng phiêu lưu kí) — a new page, game level, card, button, badge, animation, illustration or AI image prompt — or when reviewing UI for "không giống phần còn lại", whimsical/storybook style, giao diện, đồ họa, minh họa, màu sắc.
---

# Heart Quest — hướng đồ họa

## Tổng quan

Heart Quest là **truyện tranh phiêu lưu vẽ tay (storybook / cozy adventure)** đặt trên **brand sáng của Ngôi Nhà Nhỏ**. Hai lớp không trộn lẫn:

- **Khung (chrome)**: token Nhà Nhỏ, nền linen sáng, chữ mực ấm. Trầm, dễ đọc.
- **Điểm nhấn game**: tranh vẽ raster, nút đỏ 3D bóng cứng, giấy da + ruy băng rơm, tiêu đề viền đỏ, hiệu ứng lấp lánh. Vui, có trọng lượng như đồ chơi.

Skill này chỉ quyết **đồ họa**. Route, hành vi, nội dung mới vẫn đi theo quy trình spec/plan trong `AGENTS.md` (hỏi user trước).

Nguyên tắc: *màn nào là "khoảnh khắc phiêu lưu" (chào, bản đồ, mở cổng, nhận bảo vật) thì đẩy whimsical lên tối đa; màn nào là "đọc/làm bài" thì giữ khung trầm, chỉ dùng điểm nhấn ở CTA và phản hồi.*

## Bảng tra nhanh

| Cần | Dùng | Đừng |
|---|---|---|
| Màu | `theme.palette.*` hoặc `var(--lh-*)` (`src/styles/semantic.ts`). Thiếu thì **thêm token mới** vào `semanticCssVars()` | Hex rời trong component; đọc ramp tier-1 trực tiếp |
| Màu tranh SVG đặc thù (giải phẫu, đảo, Hồng Hồng) | File palette riêng có comment như `mapPalette.ts`, `vesselPalette.ts` | Rải hex trong JSX |
| Nền "khoảnh khắc phiêu lưu" | **Tranh raster WebP** trong `public/images/<khu>/`, `<picture>` tách desktop 16:9 / mobile 9:16 khi bố cục khác nhau | SVG vẽ tay cảnh lớn (đã bị thay ở D-55, D-57, D-76); gradient CSS giả cảnh; nền tối |
| CTA **tiến vào** phiêu lưu (bước vào nhiệm vụ, vượt thử thách, bắt đầu) | `QuestCtaButton` (đỏ `--lh-blood-red`, bóng cứng `0 6px 0 var(--lh-blood-shadow)`, font display 800, ấn xuống `translateY`). Mỗi màn tối đa **một** nút này | `ModernButton` pine phẳng cho hành động "bước vào phiêu lưu" |
| Nút **điều hướng** (Về bản đồ, quay lại) / form / hộp thoại | `ModernButton` (`buttonVariant="secondary"` như `Hud.tsx`, `ChapterReward.tsx`), `Modern*` khác theo theme | Nút đỏ 3D cho điều hướng; tự dựng lại component |
| Trạng thái tiến độ (đã qua / đang ở / khóa) | Theo đường nhiệm vụ `ChapterBrief.tsx`: đã qua = leaf `--lh-quest-done*` + `CheckIcon` + điểm `raw/max`; đang ở = đỏ + nhịp sáng pulse; khóa = xám + `LockIcon`. Bảo vật nhận/chưa nhận theo `RelicBag.tsx` | Tự đặt bộ màu trạng thái mới |
| Độ sâu kiểu đồ chơi | Bóng **cứng không blur**: `0 Npx 0 <màu đậm>` (CTA 6px, giấy da 8px, chip/HUD 3–4px) | `shadows[n]` mềm cho phần tử game (để dành cho khung) |
| Thẻ nội dung game | Giấy da: `--lh-parchment`, viền 2px `--lh-parchment-edge`, `0 8px 0 var(--lh-parchment-shadow)`, bo 22px, có thể dán băng ruy băng `::before` xoay nhẹ | Card trắng phẳng MUI mặc định |
| Nhãn/chip nổi trên tranh | Viên thuốc kính mờ `--lh-hud-glass`, bo 999, chữ 700, giãn chữ 0.04–0.1em | Chữ trần đặt thẳng lên tranh |
| Tiêu đề "khoảnh khắc" | Mẫu ở `WelcomeForm.tsx` (cỡ `clamp(3rem, 8.4vw, 6.4rem)` cho tên game; màn khác chưa có cỡ chuẩn → đề xuất trong mockup cho user duyệt). Baloo 2 800, chữ trắng `--lh-title-fill` + viền `WebkitTextStroke` `--lh-title-stroke` + `paintOrder: "stroke fill"` + bóng `0 0.09em 0 var(--lh-title-drop)`, xoay ≈ -3deg; phụ đề là ruy băng rơm (`--lh-ribbon`, `clipPath` đuôi cắt) | Tiêu đề h1 MUI phẳng ở màn phiêu lưu |
| Tiêu đề màn đọc | `PageHeading` (`RouteGuard.tsx`), h1–h4 Baloo 2, từ h5 trở xuống Be Vietnam Pro | Baloo dưới ~22px |
| Icon | `src/components/icons` (`IconBase`: 24×24, stroke 2, round cap, `currentColor`); bảo vật dùng `BADGE_PATHS` (`features/certificate/badges.ts`); thành phần máu dùng `BloodPartIcon` | **Emoji** và ký hiệu chữ làm hình (✓ → ➜ ↑ ↓ ♥ …) trong UI — đã dọn sạch ở D-81. Thiếu icon thì thêm icon mới theo `IconBase`; câu chữ thì viết bằng lời |
| Hồng Hồng | `/images/hong-hong.webp`, `/images/hong-hong-cutout.webp`, hoặc `HongHongSprite` trên bản đồ | Vẽ hồng cầu có nhân, có lỗ thủng, hoặc tâm đậm hơn viền |
| Ăn mừng | `Confetti`, `useSparks` (canvas), `SparkleIcon`, quầng sáng/nhấp nháy vàng `--lh-relic-gold` | Ăn mừng ở màn đọc bình thường |
| Giấy chứng nhận | Cuộn giấy da trung cổ, font `--font-cert-title` (Grenze Gotisch) + `--font-cert-body` (EB Garamond), chỉ dùng ở đó | Font cert ở nơi khác |

## Màu theo vai trò

- **Pine** `primary` — hành động khung, focus ring, link. **Son/đỏ máu** `--lh-blood-red` — CTA game, Hồng Hồng, trạng thái "đang ở đây" (nhịp sáng pulse). Son **không phải** màu lỗi.
- **Rơm/vàng bảo vật** `--lh-relic-gold*` — bảo vật, phần thưởng, ruy băng, viền focus của CTA đỏ.
- **Leaf** `--lh-quest-done*` — đã hoàn thành/đúng. **Crimson** `error` — sai. **Lake** `info` — thông tin.
- Chưa mở khóa: trắng đen/xám + `LockIcon` + chữ, không chỉ dựa vào màu.
- App **chỉ có giao diện sáng**. Không thêm dark mode, không nền đêm.

## Chuyển động

- Đường cong thân thiện `motion.ease` = `cubic-bezier(0.2, 0.8, 0.2, 1)`; nhanh 120 / thường 200 / chậm 320ms.
- Vốn từ đã có (tìm `keyframes` trong `src/`): `bob`, `float`, `pop`, `shake` (sai), `glow`/`aura`/`twinkle`/`shimmer` (bảo vật), `march`/`flow` (nét đứt chạy dọc đường đi/tia năng lượng), `fall` (confetti), `draw` (nét tự vẽ). Dùng lại trước khi tạo mới.
- Hiệu ứng chỉ là lớp trình bày: **trạng thái game cập nhật ngay**, animation không khóa thao tác.
- Mọi animation/transition tắt khi `prefers-reduced-motion` (`useReducedMotion()` hoặc `@media (prefers-reduced-motion: reduce)`). `Confetti` trả `null`, `useSparks` không vẽ.

## Tranh minh họa

Phong cách: **gouache + màu nước vẽ tay, khối cel-shaded sạch, nắng ấm, hạt nhẹ, bầu trời xanh mây bông, tông tươi sáng**; thế giới bên trong cơ thể được "phiêu lưu hóa" (đảo, lâu đài, sông máu, hồng cầu bay, bong bóng). Ảnh không chứa chữ. Viết prompt và nén ảnh theo `illustration-prompts.md` trong thư mục skill này.

## Làm một màn mới

1. Xác định màn là "khoảnh khắc phiêu lưu" hay "đọc/làm bài" (xem Tổng quan).
2. Mở màn gần nhất làm mẫu: chào `features/shell/WelcomeForm.tsx`, bảng nhiệm vụ `ChapterBrief.tsx`, bản đồ `features/map/`, cổng `features/gate/GateScene.tsx`, level `src/games/*`.
3. Làm mockup HTML trong `docs/mockups/<ngày>-<tên>/mockup.html` để user duyệt; khi code thì chép 1:1 màu, kích thước, bố cục từ mockup đã duyệt.
4. Mobile trước (học sinh dùng điện thoại): vùng chạm ≥ 44px, không cuộn ngang, đổi bố cục dưới 640–700px.
5. Màu mới → token `--lh-*` mới có comment, không hex rời.

## Lỗi hay gặp

- Gõ emoji hoặc ✓/→ vào nhãn nút, chip, câu phản hồi cho nhanh — sai. Nút/nhãn: icon (`startIcon`/`endIcon`); phản hồi trong `ModernAlert`: đã có icon theo `severity`, chỉ viết chữ; mũi tên mang nghĩa trong câu: viết bằng lời.
- Dùng `--lh-scene-sky-portrait` làm nền chung — nó chỉ là màu trời khớp đỉnh ảnh `bg-mobile.webp` của màn chào.
- Bóng mềm `boxShadow: theme.shadows[3]` cho nút/thẻ game → mất cảm giác đồ chơi; dùng bóng cứng.
- Đoán khi thiếu tranh: hỏi user cấp ảnh (kèm prompt soạn sẵn), dùng placeholder tạm, không tự vẽ SVG cảnh lớn.
- Tự đổi nội dung Sinh học trong hình (hồng cầu, ngăn tim…) cho "đẹp hơn" — báo user, không tự sửa.
