# Góp ý của giáo viên và team (nhận 2026-10-21, lưu nguyên văn)

Spec xử lý: `docs/specs/2026-10-21-teacher-content-fixes-design.md`.

---

## 1. CHƯƠNG 1 – CHỈNH SỬA MÀU SẮC VÀ CHỨC NĂNG HUYẾT TƯƠNG

### 1.1. Chỉnh sửa màu sắc

Hiện tại huyết tương đang được minh họa bằng màu xanh, chưa phù hợp với màu sắc thực tế.

**Yêu cầu chỉnh sửa:**
- Đổi màu huyết tương từ xanh sang **vàng nhạt (vàng rơm)**.
- Màu tham khảo: `#F5D76E` hoặc `#F8DE7E`.
- Áp dụng đồng bộ cho các hình minh họa, mô phỏng, biểu tượng, nhiệm vụ tương tác và vị trí có huyết tương.
- Giữ nguyên màu đỏ của hồng cầu và đặc điểm nhận diện các thành phần máu khác.
- Bảo đảm màu vàng dễ quan sát, không làm mất độ tương phản của chữ và giao diện.

### 1.2. Chỉnh sửa chức năng huyết tương

**Nội dung chính xác cần hiển thị:**

“Huyết tương là thành phần dịch lỏng màu vàng nhạt của máu, có chức năng vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.”

**Nội dung ngắn gọn dùng trong thẻ kiến thức hoặc trò chơi:**

“Huyết tương: Vận chuyển các chất và góp phần duy trì máu ở trạng thái lỏng.”

### 1.3. Rà soát câu hỏi

- Kiểm tra toàn bộ câu hỏi, đáp án và lời giải thích liên quan đến huyết tương.
- Sửa các thông tin mô tả huyết tương có màu xanh.
- Bảo đảm chức năng huyết tương được diễn đạt thống nhất.
- Không thay đổi các câu hỏi đã chính xác.

---

## 2. CHƯƠNG 2 – PHÁO ĐÀI MIỄN DỊCH – NHIỆM VỤ 2: ĐIỀU ĐỘNG BẠCH CẦU

### 2.1. Nội dung cần chỉnh sửa

Các câu mô tả hiện tượng thực bào cần thể hiện rõ rằng chỉ **một số loại bạch cầu** có khả năng thực bào, không phải tất cả bạch cầu.

### 2.2. Thay nội dung câu hỏi

**Câu hỏi:** “Phát biểu nào mô tả đúng hiện tượng thực bào?”

**Đáp án đúng:**

“Một số bạch cầu có khả năng nhận diện, dùng chân giả bao lấy và tiêu hóa tác nhân gây bệnh.”

**Thông báo khi học sinh bắt đúng vi khuẩn:**

“🛡️ Tuyệt vời! Bạch cầu thực bào đã bao lấy và tiêu hóa vi khuẩn!”

**Thông tin mở rộng (nếu có phần giải thích):**
“Bạch cầu trung tính và đại thực bào là những tế bào có khả năng thực bào.”

### 2.3. Yêu cầu lập trình

- Thay đổi nội dung tại tất cả màn hình có mô tả hoạt động thực bào.
- Kiểm tra cả câu hỏi, đáp án, thông báo hoàn thành và phản hồi.
- Không bắt buộc học sinh phải ghi nhớ tên các loại bạch cầu.
- Giữ nguyên hoạt ảnh bạch cầu bắt vi khuẩn và cơ chế tương tác hiện tại.
- Đảm bảo việc thay đổi nội dung không gây lỗi chấm điểm.

---

## 3. CHƯƠNG 2 – PHÁO ĐÀI MIỄN DỊCH – NHIỆM VỤ 3: GIẢI MÃ KHÁNG NGUYÊN

### 3.1. Thay đổi cơ chế ghép kháng nguyên – kháng thể

**Cơ chế cũ:** Học sinh chọn kháng thể mang ký hiệu giống hệt ký hiệu trên kháng nguyên.

**Cơ chế mới:** Học sinh chọn kháng thể có vùng gắn mang hình dạng **khớp bổ sung** với phần tương ứng trên kháng nguyên, theo mô hình chìa khóa – ổ khóa.

Ví dụ:
- Kháng nguyên có phần nhô hình tam giác → ghép với kháng thể có vùng gắn lõm hình tam giác.
- Kháng nguyên có phần nhô hình tròn → ghép với kháng thể có vùng gắn lõm hình tròn.
- Những hình dạng không tương thích phải được tính là sai.

Đây là mô hình trực quan đơn giản hóa nhằm giúp học sinh hiểu tính đặc hiệu của tương tác kháng nguyên – kháng thể.

### 3.2. Chỉnh sửa lời hướng dẫn

**Hướng dẫn mới:**

“Quan sát hình dạng kháng nguyên và chọn kháng thể có vùng gắn phù hợp, giống như chìa khóa khớp với ổ khóa.”

**Khi chọn đúng:**

“✅ Chính xác! Kháng thể đã nhận diện và gắn đặc hiệu với kháng nguyên phù hợp.”

**Khi chọn sai:**

“❌ Chưa chính xác! Vùng gắn của kháng thể chưa phù hợp với kháng nguyên. Hãy thử lại nhé!”

### 3.3. Chỉnh sửa câu hỏi cuối nhiệm vụ

**Câu hỏi:**

“Vì sao kháng thể chỉ gắn đặc hiệu với những kháng nguyên phù hợp?”

**Đáp án đúng:**

“Vì vùng gắn của kháng thể có cấu trúc phù hợp với những vị trí nhất định trên kháng nguyên.”

### 3.4. Yêu cầu lập trình quan trọng

- Phải thay đổi thực sự hình dạng minh họa, không chỉ sửa câu chữ.
- Chỉnh sửa logic nhận diện đúng/sai theo nguyên tắc khớp bổ sung.
- Các phương án gây nhiễu phải có hình dạng không khớp.
- Không để xảy ra lỗi chọn đúng nhưng hệ thống thông báo sai.
- Khi ghép đúng, có hiệu ứng hai cấu trúc khớp vào nhau.
- Khi ghép sai, hiển thị phản hồi và cho phép thử lại.
- Kiểm tra đầy đủ hoạt động trên máy tính và màn hình cảm ứng.
- Giữ nguyên tiến trình nhiệm vụ, điểm số và điều kiện mở khóa chặng tiếp theo.

---

## 4. CHƯƠNG 3 – MÊ CUNG TRÁI TIM – NHIỆM VỤ 3: SỬA BẢN ĐỒ TUẦN HOÀN

### 4.1. Nội dung cần chỉnh sửa

**Câu hỏi cũ:**

“Động mạch phổi phải xuất phát từ đâu?”

Cách diễn đạt này có thể khiến học sinh hiểu nhầm “động mạch phổi phải” là tên nhánh động mạch phổi bên phải.

### 4.2. Thay câu hỏi mới

**Câu hỏi:**

“Động mạch phổi xuất phát từ ngăn tim nào?”

**Các phương án:**
- A. Tâm thất trái
- B. Tâm nhĩ phải
- C. Tâm thất phải

**Đáp án đúng: C. Tâm thất phải.**

**Giải thích:**

“Động mạch phổi nhận máu từ tâm thất phải và đưa máu đến phổi để thực hiện trao đổi khí.”

### 4.3. Yêu cầu lập trình

- Thay câu hỏi cũ bằng câu hỏi mới.
- Giữ nguyên ba phương án, đảm bảo phương án C được chấm đúng.
- Cập nhật nội dung giải thích sau khi trả lời.
- Kiểm tra câu hỏi ở các vị trí có thể được sử dụng lại.
- Không thay đổi những phần khác trong nhiệm vụ.
