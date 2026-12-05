# WIRE3 (Antigravity)

```text
Bạn là ANTIGRAVITY (đọc AGENTS.md và prompts/ANTIGRAVITY_DEV.md). Task WIRE3. Thư mục dự án G:\Workspace\html\English.
Đọc: DECISIONS.md (D-019), docs/01_PRD.md, docs/03_SCREEN_INVENTORY.md, docs/04_DESIGN_SYSTEM.md (nhất là §8), docs/06_DATA_SCHEMA.md, docs/07_ARCHITECTURE.md, và code src/ hiện có.
Giữ thay đổi chưa commit, không commit, không xoá file người khác. Không sửa data/, docs/, design/, prompts/, tools/. Lệnh Python là `py`. Được chạy lệnh và cài thư viện còn thiếu (ghi vào report).
Xong thì: npm run lint, test, build, e2e; ghi reviews/WIRE3-report.md (dòng 1 `STATUS: DONE|BLOCKED|STOPPED`, có output kiểm tra, phần lệch/nợ) và thêm 1 dòng nhật ký HANDOFF.md.

GIAI ĐOẠN NỐI LOGIC (sau khi xong giao diện). Không đổi bố cục nếu không cần. Dùng các module đã có trong src/ (data, db, srs, practice, audio, ioe, video). Chưa có file audio thật: dùng Web Speech API dự phòng. Thêm e2e cho luồng chính.
VIỆC: IOE S23–S28 và luyện nói S29–S33. BẮT BUỘC xáo trộn thứ tự đáp án khi hiển thị (data hiện dồn đáp án đúng ở vị trí 0). data/show-and-tell.json và danh sách video có thể chưa có: xử lý trạng thái trống.
```
