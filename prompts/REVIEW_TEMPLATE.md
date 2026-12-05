# Mẫu review của Claude — `reviews/<TASK>-claude-review-r<n>.md`

~~~markdown
# <TASK> — review Claude vòng <n> — <ngày>

**Kết luận:** `PASS` | `PASS với nợ` | `CHANGES_REQUESTED` | `BLOCKED`
**Đối chiếu:** AC trong prompts/batches/<TASK>.md, docs/09_QA.md §3 (<loại>), DECISIONS.
**Đã kiểm:** <đã mở N PNG / chạy lệnh X, kết quả / đếm N file>

## Lỗi chặn (P0/P1)
| # | Mức | Vị trí (frame/file/màn) | Vấn đề | Tiêu chí vi phạm |
|---|---|---|---|---|

## Nợ (P2, không chặn)
- ...

## Bạn cần xem
- [<Screen ID/state> (<node-id>)](https://www.figma.com/design/<fileKey>/?node-id=<a-b>)
- `design/exports/<TASK>/<file>.png`

## Prompt sửa (giao cho <Codex|Antigravity>)
```text
Bạn là <CODEX|ANTIGRAVITY>. Task <TASK> vòng r<n+1>. Đọc AGENTS.md và reviews/<TASK>-claude-review-r<n>.md.
Giữ nguyên thay đổi chưa commit, không stash/reset. Nhận writer khi HANDOFF ghi NONE, xong trả NONE.
Chỉ sửa các lỗi sau, giữ nguyên mọi thứ khác:
1. <vị trí>: <vấn đề> → <sửa thành, có số liệu/token/text cụ thể>. Kiểm tra: <điều kiện đạt>.
Xuất lại bằng chứng bị ảnh hưởng, ghi reviews/<TASK>-r<n+1>-report.md (dòng 1 STATUS:), thêm dòng HANDOFF. Không tự ghi APPROVED.
```

## Cập nhật
- Backlog: <TASK> → <trạng thái>
- HANDOFF: đã thêm dòng
~~~

Quy tắc: mỗi mục prompt sửa chỉ xử lý **một vùng**. Cần đổi quyết định (scope, style, nội dung chương trình) thì ghi "cần Owner quyết định", không tự đổi.
