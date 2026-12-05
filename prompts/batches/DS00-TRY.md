# DS00-TRY — Thử tạo file Figma mới + màn Home (S01 Bản đồ) (Codex)

Owner yêu cầu ngày 05/12/2026: "thử cho codex tạo figma mới và tạo màn home tôi xem". Đây là bản **thử**, chưa qua G-STYLE. Dùng tạm hướng ST-A Sunny Island.

```text
Bạn là CODEX DESIGNER (đọc prompts/CODEX_DESIGNER.md). Task DS00-TRY. Thư mục dự án G:\Workspace\html\English.
Đọc: AGENTS.md, HANDOFF.md, docs/01_PRD.md (§3), docs/02_CURRICULUM.md (§1 bảng 24 chủ đề), docs/03_SCREEN_INVENTORY.md (S01 và mục "Thành phần dùng chung"), docs/04_DESIGN_SYSTEM.md (§1 ST-A, §2 token, §3 IslandNode/TopBarKid/Button/Mascot).
Skill Figma: đọc G:\Workspace\Skill\AI_Agent_Dev_Android\.agents\skills\figma-connect-and-design\SKILL.md + references/connection.md + references/native-ui.md; G:\Workspace\Skill_Design\AGENTS.md. Dùng skill figma-use / figma-generate-design / figma-create-new-file có trong môi trường của bạn.
Giữ nguyên thay đổi chưa commit, không stash/reset, không xoá file người khác. Ghi "FIGMA WRITER: CODEX" vào HANDOFF.md khi bắt đầu, trả "NONE" khi xong.

Bước 0 — Kiểm tra tool thật: có Figma MCP writer (tạo file, use_figma) không, có tool tạo ảnh không. Thiếu writer hoặc không tạo được file → STATUS: BLOCKED, ghi rõ lỗi/thiếu quyền, dừng.

Bước 1 — Tạo file Figma MỚI tên "Kiddo English — Design" trong drafts/team mặc định của tài khoản đang kết nối (nếu bắt buộc chọn team mà có nhiều team: chọn team đầu tiên có quyền edit và ghi tên team vào report; không đổi sharing). Tạo page "00 Foundations (try)" và "01 Home (try)".

Bước 2 — Foundations tối thiểu (page 00): Variables collection "kiddo" gồm các màu/space/radius ở docs/04 §2; text styles word.xl, title, ui, body (font Andika / Baloo 2 / Nunito; nếu Figma thiếu font thì dùng font Google gần nhất có tiếng Việt và ghi lại). Component set: Button (primary/secondary/icon × default/pressed), IslandNode (locked/current/done/review-badge), TopBarKid, AudioButton. Dùng Auto Layout, bind Variables.

Bước 3 — Màn Home = S01 Bản đồ phiêu lưu, frame "S01/Default/Tablet" 1280×800 trên page 01, phong cách ST-A Sunny Island (đảo nhiệt đới tươi sáng, trời xanh nhạt, biển, thẻ trắng bo tròn lớn, vector phẳng viền mềm, thân thiện trẻ 6 tuổi):
- Top bar: avatar + tên bé "Bin", tổng sao "⭐ 128", nút 🔊 "nghe hướng dẫn", nút sticker, nút phụ huynh (nhỏ, góc phải).
- Bản đồ cuộn ngang có đường đi nối các đảo T01→…; hiển thị rõ khoảng 8 đảo đầu (T01 Greetings & me … T08 Family) với tên tiếng Anh + tiếng Việt nhỏ; trạng thái: T01–T03 done (sao), T04 current (to hơn, phát sáng, mascot đứng cạnh), T05–T08 locked; đảo có badge "3" từ cần ôn ở T02.
- Nút lớn dưới cùng: "Bài hôm nay" (primary) và "Ôn tập (3)" (secondary). Vùng chạm ≥ 64 px.
- Mascot: nhân vật gốc (vd chú rùa nhỏ đội mũ), không giống nhân vật có bản quyền.
- Ảnh minh hoạ (đảo, mascot, nền biển) có thể tạo bằng tool tạo ảnh rồi đặt làm image fill; tạo nhiều đảo trong MỘT sprite sheet nền trong suốt rồi cắt bằng tools/sprite_slicer.py (mode alpha; xem docs/05) để tiết kiệm lượt tạo ảnh. Nếu không tạo được ảnh, dựng đảo bằng vector/shape trong Figma. Chữ, nút, badge luôn là layer thật, dùng instance của component Bước 2.
- Thêm frame "S01/Default/Desktop" 1440×900 nếu còn thời gian (không bắt buộc).

Bước 4 — Kiểm tra: đọc lại node (ID, kích thước, instance, font), xuất PNG design/exports/DS00-TRY/S01-Default-Tablet.png (và page foundations: design/exports/DS00-TRY/foundations.png), MỞ từng PNG xem; sửa lỗi thấy được (chữ tràn, đè hình, thiếu dấu tiếng Việt) rồi xuất lại.

Report reviews/DS00-TRY-report.md (dòng 1 STATUS: DONE|BLOCKED|STOPPED; mẫu trong AGENTS.md) gồm: link file Figma, fileKey, node-id frame S01 và component set, danh sách component/Variables đã tạo, số lượt tạo ảnh đã dùng, ảnh đã cắt (nếu có), lệch so với yêu cầu. Tạo report SAU CÙNG. Thêm 1 dòng đầu HANDOFF.md. Không tự ghi APPROVED, không commit.
```

## AC (Claude kiểm)
- File Figma mới mở được, có frame `S01/Default/Tablet` 1280×800.
- Nút/badge/chữ là layer thật, dùng instance; vùng chạm ≥ 64 px; tiếng Việt đủ dấu.
- PNG export mở được, bố cục đúng mô tả, phong cách thân thiện trẻ em, không vi phạm bản quyền.
