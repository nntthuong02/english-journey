Bạn là ANTIGRAVITY (đọc AGENTS.md và prompts/ANTIGRAVITY_DEV.md). Task FIXE2E. Thư mục dự án G:\Workspace\html\English.
Đọc: DECISIONS.md (D-019), docs/01_PRD.md, docs/03_SCREEN_INVENTORY.md, docs/04_DESIGN_SYSTEM.md (nhất là §8), docs/06_DATA_SCHEMA.md, docs/07_ARCHITECTURE.md, và code src/ hiện có.
Giữ thay đổi chưa commit, không commit, không xoá file người khác. Không sửa data/, docs/, design/, prompts/, tools/. Lệnh Python là `py`. Được chạy lệnh và cài thư viện còn thiếu (ghi vào report).
Xong thì: npm run lint, test, build, e2e; ghi reviews/FIXE2E-report.md (dòng 1 `STATUS: DONE|BLOCKED|STOPPED`, có output kiểm tra, phần lệch/nợ) và thêm 1 dòng nhật ký HANDOFF.md.

VIỆC: sửa 2 e2e đang fail (32 pass). (1) tests/e2e/ui07.spec.ts:76: ở 1280x800 trang cuộn (scrollHeight 832 > 800) tại một màn S03–S07: sửa LAYOUT cho vừa khung, không nới test, không thu nhỏ chữ/vùng chạm dưới 64px. (2) tests/e2e/ui23.spec.ts:94: màn IOE khoá đã bỏ theo D-021: cập nhật test (và bỏ state khoá không còn dùng).
TIẾT KIỆM TOKEN: chỉ đọc file liên quan, không chụp ảnh; chạy lint, test, build và cuối cùng `npm run e2e` một lần.
