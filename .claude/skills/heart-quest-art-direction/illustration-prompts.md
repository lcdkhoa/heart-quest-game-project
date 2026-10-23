# Prompt & xử lý tranh minh họa

Tranh do user tạo bằng công cụ AI rồi gửi lại; agent soạn prompt, không tự sinh ảnh. Prompt viết **tiếng Anh** (mô hình ảnh hiểu tốt hơn), giải thích cho user bằng tiếng Việt.

## Khung prompt

```
[STYLE] Hand-painted storybook illustration in the style of a cozy indie adventure game key art:
soft gouache and watercolor textures, clean cel-shaded shapes, warm sunlight, gentle grain.

[SCENE] <khung cảnh: biến cơ quan/tế bào thành địa danh phiêu lưu — island, castle, river of blood,
heart-shaped mountain, floating red blood cells, soap bubbles, fluffy clouds>

[HONG HONG — chỉ khi cần nhân vật] Hong Hong, a cute round red blood cell mascot, glossy bright red
biconcave disc body (a smooth donut-like disc with a shallow dimple in the center, no hole,
center lighter than the rim, no nucleus), big friendly brown eyes, rosy cheeks, small smile,
thin red arms and short red legs.

[COMPOSITION] <tỉ lệ>; <vùng trống dành cho UI, ví dụ "the left 45% is calm open sky with no
important detail (space for title and UI)">; <đường chân trời / vị trí điểm nhấn>.

[COLORS] sky blue #5DB8EA, meadow greens #9DD08A to #4E9E57, accents vermillion #D34A2F and
straw gold #E1B966.

No text, no letters, no logo, no watermark.
```

Prompt gốc đầy đủ của màn chào: `docs/mockups/2026-10-23-home-storybook/mockup.html` (mục "Prompt tạo hình nền").

## Quy tắc

- **Chừa chỗ cho UI** ngay trong bố cục tranh; chữ do app dựng, tranh không có chữ.
- Cảnh cần cả desktop lẫn mobile → hai prompt riêng (16:9 và 9:16), cùng phong cách và cùng các địa danh.
- Nếu app đã vẽ Hồng Hồng đè lên tranh (sprite trên bản đồ), tranh **không** được có nhân vật đó (D-57).
- Hình có nội dung Sinh học (hồng cầu, bạch cầu, ngăn tim, phế nang) phải đúng khoa học; tranh sai thì báo user, không tự chỉnh.
- Không làm biến thể đêm/tối (app chỉ có giao diện sáng).

## Xử lý file

- Nén **WebP**: cảnh lớn khoảng 1280×720 q80 (~60 KB); ảnh thẻ xem trước 640×360; ảnh nền toàn màn giữ bản gốc ~1672px khi user cung cấp.
- Đặt trong `public/images/<khu>/` với tên slug tiếng Việt không dấu (`cong-dong.webp`, `ban-do-ngang.webp`).
- Lớp tương tác (ổ khóa, nút, quầng sáng) là SVG/HTML phủ lên ảnh, toạ độ đo theo pixel gốc của ảnh và ghi chú rõ: **thay ảnh thì phải đo lại**.
- Viền ảnh hòa vào nền bằng `mask-image` (radial hoặc linear), không cắt thô.
- Ảnh trang trí: `alt=""` + `aria-hidden`; ảnh mang nội dung: `alt` tiếng Việt mô tả.
