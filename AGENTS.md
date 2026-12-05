# AGENTS.md — Quy tắc bắt buộc cho mọi agent (Codex, Antigravity, Claude)

1. **Đọc trước khi làm:** `README.md`, `DECISIONS.md`, `HANDOFF.md`, prompt batch được giao, và các docs mà prompt đó nêu. Đọc code/file hiện có; không giả định module đã tồn tại.
2. **Một task ID một lần** (từ `docs/08_BACKLOG.md`). Trước khi làm, ghi plan ngắn (file sẽ đổi, phụ thuộc, tiêu chí đạt). Gặp quyết định mới về sản phẩm, style hay kiến trúc thì **dừng** và ghi `STATUS: BLOCKED` kèm câu hỏi, không tự quyết.
3. **Ranh giới ghi:**
   - Codex: `design/`, `assets-src/`, `public/img/`, `public/audio/`, `data/`, `reviews/<TASK>-report.md`, file Figma được giao.
   - Antigravity: `src/`, `tests/`, `public/` (trừ `img/`, `audio/`), file cấu hình build, `reviews/<TASK>-report.md`.
   - Claude: `docs/`, `prompts/`, `reviews/*-claude-review-*.md`, `HANDOFF.md`, `DECISIONS.md`, `tools/`.
   - Không sửa file ngoài phạm vi của mình. Cần sửa thì ghi đề xuất trong report.
4. **Khoá writer:** chỉ một agent ghi Figma tại một thời điểm. Đầu `HANDOFF.md` có dòng `FIGMA WRITER:` và `REPO WRITER:`; chỉ nhận việc khi đúng tên mình hoặc `NONE`, xong trả về `NONE`.
5. **Giữ thay đổi chưa commit.** Không `git stash`, `reset`, `checkout --`, không xoá file của người khác. Không commit/push trừ khi prompt nói rõ.
6. **Không bịa:** không bịa link Figma, test pass, số liệu hay ảnh. Chưa chạy được thì ghi `NOT RUN` kèm lý do.
7. **An toàn trẻ em và bản quyền:** không dùng nhân vật, logo hay thương hiệu có bản quyền trong ảnh/asset; video bên thứ ba chỉ **nhúng** (YouTube IFrame), không tải về. Font chỉ dùng OFL/Google Fonts. Không quảng cáo, không chat, không link ra ngoài ở khu của bé. Không gửi dữ liệu/ghi âm của bé ra ngoài thiết bị.
8. **Nội dung tiếng Anh** phải đúng chính tả Anh–Mỹ thống nhất (mặc định **American English**, xem DECISIONS D-006). Nghĩa tiếng Việt có dấu đầy đủ.
9. **Báo cáo khi xong (bắt buộc — đây là tín hiệu để Claude review):** ghi `reviews/<TASK>-report.md` theo mẫu bên dưới, cập nhật một dòng đầu `HANDOFF.md`, trả writer về `NONE`. Dòng đầu tiên của report **phải** là `STATUS: DONE`, `STATUS: BLOCKED` hoặc `STATUS: STOPPED`.
10. Không tự ghi `APPROVED`. Chỉ Owner duyệt.

## Mẫu report (`reviews/<TASK>-report.md`)

```markdown
STATUS: DONE
# <TASK> — <tên ngắn> — vòng r<n> — <ngày>
## Đã làm
- ...
## File thay đổi / tạo mới
- path — mô tả
## Bằng chứng
- Lệnh đã chạy + kết quả (build, test, lint, slicer…), hoặc NOT RUN + lý do
- Ảnh chụp / PNG export / link Figma node (nếu có)
## Lệch so với yêu cầu / nợ
- ...
## Câu hỏi cho Owner/Claude
- ...
```

## Definition of Done (tóm tắt, chi tiết ở `docs/09_QA.md`)

Đạt tiêu chí của task, có bằng chứng thật, build/test chạy được (nếu là code), không vi phạm mục 3–8, có report và HANDOFF. Thiếu phần nào thì ghi `BLOCKED`/`STOPPED`, không ghi `DONE`.
