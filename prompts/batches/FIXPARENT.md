# FIXPARENT (Antigravity) — gộp khu vực phụ huynh thành "Cài đặt", hiện sẵn đăng nhập/đồng bộ

```text
Bạn là ANTIGRAVITY (đọc AGENTS.md và prompts/ANTIGRAVITY_DEV.md). Task FIXPARENT. Thư mục G:\Workspace\html\English.
Giữ thay đổi chưa commit, không commit/push, không xoá file người khác. Không sửa data/, docs/, design/, prompts/, tools/. Không đụng src/cloud logic.
Yêu cầu Owner: "show ra luôn chứ lại phải ấn vào mở cài đặt khó nhìn; phụ huynh thì đổi thành setting cũng được để dễ hiểu".

VIỆC
1. Đổi nhãn "Phụ huynh" thành "Cài đặt" ở nơi bé/phụ huynh bấm vào (TopBarKid.tsx, MapScreen.tsx menu icon + shortLabel) và tiêu đề "Khu vực phụ huynh" (ParentHeader.tsx) thành "Cài đặt". Nút "Cài đặt" trong ParentHeader (tab) đổi tên cho khỏi trùng, ví dụ "Tuỳ chỉnh" hoặc gộp (xem mục 2). Giữ cổng phụ huynh S09 (bài toán người lớn) nhưng chữ hiển thị nói "Cài đặt". Giữ route cũ.
2. Màn S10 hiện trống kiểu "Chưa có dữ liệu học tập ... Mở cài đặt" bắt phải bấm thêm. Sửa: trang Cài đặt hiện NGAY các mục quan trọng, không cần bấm nút "Mở cài đặt": thẻ "Đồng bộ đám mây" (đăng nhập Google, đồng bộ ngay, đăng xuất) đặt ở trên cùng; dưới là thời gian học, hồ sơ bé... Tiến độ/thống kê (S10) hiển thị bên dưới hoặc tab cạnh, miễn là đăng nhập thấy ngay khi vào. Có thể gộp S10+S11 thành một trang cuộn, hoặc S11 là trang mặc định và S10 là mục "Tiến độ". Chọn cách ít sửa nhất, ghi lý do. Xoá nút "Mở cài đặt" thừa.
3. Giữ nhãn dưới icon, responsive 1440/1280/768/390, đủ chữ lớn dễ đọc.
4. Cập nhật test/e2e theo nhãn mới. npm run lint, test, build, e2e phải qua. Chụp S10/S11 mới ở 1280 và 390.
Ghi reviews/FIXPARENT-report.md (dòng 1 `STATUS: DONE|BLOCKED|STOPPED`) và 1 dòng HANDOFF.md.
```
