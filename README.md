# Kiddo English — Web học tiếng Anh cho học sinh lớp 1

> Tên tạm, Owner đổi được. Web/PWA giúp bé lớp 1 nhớ khoảng **500 từ cơ bản + 60 mẫu câu**, nhớ mặt chữ lâu bằng flashcard và bài điền/nối chữ, luyện hội thoại, đọc truyện và kể lại bằng mind map / picture map, ôn **IOE** và **luyện nói** qua shadowing video và mini-presentation.

## Vai trò (xem `docs/10_AI_WORKFLOW.md`)

| Vai | Ai | Làm gì |
|---|---|---|
| Product Owner | Owner (người dùng) | Duyệt scope, style, UI, nội dung, merge/release |
| Lead / Planner / Reviewer / Điều phối | **Claude Code** | Viết docs, chia task, giao việc qua CLI, **review** kết quả, viết prompt sửa. **Không** tự code app, **không** tự ghi Figma |
| UI Designer + Image/Content | **Codex** (CLI) | Style board, Figma (design system, màn hình), tạo ảnh bằng sprite sheet, soạn dữ liệu nội dung |
| Frontend Engineer | **Antigravity** (CLI `chat` hoặc MCP) | Code web app theo docs + Figma đã duyệt |

## Đọc theo thứ tự

| File | Nội dung |
|---|---|
| `AGENTS.md` | Quy tắc bắt buộc cho mọi agent |
| `DECISIONS.md` | Quyết định đã chốt / đang đề xuất |
| `HANDOFF.md` | Nhật ký bàn giao + khoá writer (ai đang ghi) |
| `docs/01_PRD.md` | Mục tiêu, người dùng, tính năng, phạm vi theo giai đoạn |
| `docs/02_CURRICULUM.md` | 24 chủ đề, **500 từ**, 60 mẫu câu, phonics, IOE, luyện nói |
| `docs/03_SCREEN_INVENTORY.md` | Danh sách màn (ID), trạng thái, luồng |
| `docs/04_DESIGN_SYSTEM.md` | Style, token, font, component, quy tắc UI cho trẻ 6 tuổi |
| `docs/05_ASSET_PIPELINE.md` | Tạo ảnh bằng sprite sheet + cắt bằng Python, âm thanh, bản quyền |
| `docs/06_DATA_SCHEMA.md` | Cấu trúc JSON: từ, câu, hội thoại, truyện, câu hỏi, video, tiến độ |
| `docs/07_ARCHITECTURE.md` | Stack, cấu trúc thư mục, thuật toán (SRS, thích ứng), lưu trữ |
| `docs/08_BACKLOG.md` | Task ID, người làm, phụ thuộc, tiêu chí đạt |
| `docs/09_QA.md` | Definition of Done, checklist review UI / asset / code |
| `docs/10_AI_WORKFLOW.md` | Cách Claude giao việc cho Codex / Antigravity qua CLI và review |
| `prompts/` | Prompt vai trò + prompt từng batch, mẫu review |
| `tools/` | `sprite_slicer.py`, `make_sheet_jobs.py` |

## Trạng thái hiện tại

- Giai đoạn: **G-PLAN** — chờ Owner duyệt bộ docs.
- Chưa có code app, chưa có Figma, chưa có asset.
- Các câu hỏi Owner cần chốt: xem `DECISIONS.md` mục "Đang chờ Owner".

## Câu lệnh Owner dùng ở session Claude mới

> Đọc CLAUDE.md, docs/10_AI_WORKFLOW.md và HANDOFF.md, rồi tiếp tục điều phối: giao task tiếp theo trong docs/08_BACKLOG.md và review kết quả.
