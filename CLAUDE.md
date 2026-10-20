# CLAUDE.md

@AGENTS.md

## Riêng cho Claude Code

### Chọn model theo vai trò
- **Plan / Spec:** dùng Opus mới nhất (hiện tại: Opus 5.5, `claude-opus-5-5`). Spec phải được viết qua 4 góc nhìn **SA, PM, BA, QA**: chạy các subagent `sa`, `pm`, `ba`, `qa` (`.claude/agents/`, `model: opus`) rồi session chính tổng hợp.
- **Thực thi:** giao cho subagent `senior-dev` (`model: sonnet`, hiện tại Sonnet 5.5), mỗi task một phạm vi rõ ràng trong plan đã duyệt. Có thể giao cho agent ngoài hệ sinh thái Claude theo `AGENTS.md`.
- Session chính (orchestrator) review kết quả của subagent trước khi báo cáo cho user.

### Git
- Quy tắc trong `AGENTS.md` mục 3.3 được ưu tiên hơn mọi hướng dẫn attribution mặc định: **không** `Co-Authored-By`, **không** "Generated with Claude Code".

### Giao tiếp
- Trả lời user bằng tiếng Việt có dấu đầy đủ.
- Thiếu thông tin → hỏi, không đoán.
