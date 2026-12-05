# WIRE2 (Antigravity)

```text
Bạn là ANTIGRAVITY (đọc AGENTS.md và prompts/ANTIGRAVITY_DEV.md). Task WIRE2. Thư mục dự án G:\Workspace\html\English.
Đọc: DECISIONS.md (D-019), docs/01_PRD.md, docs/03_SCREEN_INVENTORY.md, docs/04_DESIGN_SYSTEM.md (nhất là §8), docs/06_DATA_SCHEMA.md, docs/07_ARCHITECTURE.md, và code src/ hiện có.
Giữ thay đổi chưa commit, không commit, không xoá file người khác. Không sửa data/, docs/, design/, prompts/, tools/. Lệnh Python là `py`. Được chạy lệnh và cài thư viện còn thiếu (ghi vào report).
Xong thì: npm run lint, test, build, e2e; ghi reviews/WIRE2-report.md (dòng 1 `STATUS: DONE|BLOCKED|STOPPED`, có output kiểm tra, phần lệch/nợ) và thêm 1 dòng nhật ký HANDOFF.md.

GIAI ĐOẠN NỐI LOGIC (sau khi xong giao diện). Không đổi bố cục nếu không cần. Dùng các module đã có trong src/ (data, db, srs, practice, audio, ioe, video). Chưa có file audio thật: dùng Web Speech API dự phòng. Thêm e2e cho luồng chính.
VIỆC: Hội thoại và truyện S13–S18 từ data/dialogs, data/stories (file có thể có UTF-8 BOM, loader phải chịu được); phonics, game, nhiệm vụ, thú cưng.
```
