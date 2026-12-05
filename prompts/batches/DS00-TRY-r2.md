# DS00-TRY vòng r2 — ảnh thật + icon đẹp (Codex)

Owner 05/12/2026: icon cần tạo ảnh hoặc SVG cho đẹp; nhiều icon tạo chung một ảnh rồi cắt bằng tool Python trong docs.

```text
Bạn là CODEX DESIGNER. Task DS00-TRY vòng r2. Thư mục G:\Workspace\html\English.
Đọc: AGENTS.md, HANDOFF.md, docs/03 (S01), docs/04, docs/05, reviews/DS00-TRY-claude-review-r1.md, reviews/DS00-TRY-report.md.
File Figma KkhlR6CjkTi9HAT4SZOLpQ, frame S01 3:54. Giữ thay đổi chưa commit, không stash/reset. Ghi FIGMA WRITER: CODEX khi bắt đầu, trả NONE khi xong.

Phong cách ảnh (dùng nguyên văn ở mọi prompt ảnh, lưu vào docs/style/IMAGE_STYLE.txt): "Children's educational app art for 6-year-olds, sunny tropical island theme. Glossy flat vector style, soft rounded shapes, thick smooth dark-navy outlines (#1F2A44), bright friendly colors, one soft highlight and gentle inner shading, readable at small size. Original design, no text, no letters, no numbers."

A. ẢNH — BẮT BUỘC tạo bằng tool tạo ảnh, KHÔNG thay bằng shape/emoji/glyph. Không có tool hoặc không ra được alpha thật thì STATUS: BLOCKED.
 1. Sheet ICON lưới 4x3, 1536x1024, nền trong suốt: speaker, turtle_speed (rùa = đọc chậm), sticker_album, parent_gear, star, lock, check, review_cards, play_today, arrow_right, avatar_kid, heart. Mỗi icon dạng nút nổi dễ thương, cùng cỡ, cùng góc nhìn, hình đơn giản nhận ra được ở 32px.
 2. Sheet ĐẢO lưới 4x2, nền trong suốt: 8 đảo minh hoạ theo chủ đề: t01 bé vẫy tay chào, t02 đồ vật để đếm, t03 cầu vồng và hộp màu, t04 khối hình, t05 đồ dùng học tập, t06 lớp học nhỏ, t07 bé vận động, t08 gia đình.
 3. Mascot rùa đội mũ, alpha, 1 ảnh.
 4. Nền biển trời 1536x1024, không đảo, không chữ.
 Cắt sheet bằng tool: viết manifest assets-src/manifests/ui_icons.json và ui_islands.json (grid, mode "alpha", format "png", size 256 cho icon, 512 cho đảo, out "public/img/ui" và "public/img/islands"), lưu sheet gốc vào assets-src/sheets/ cùng tên, rồi:
   py -I tools/sprite_slicer.py batch --sheets assets-src/sheets --manifests assets-src/manifests --report assets-src/slice-report.json
   py -I tools/sprite_slicer.py preview --dir public/img/ui --out assets-src/preview/ui.png --cols 6
   py -I tools/sprite_slicer.py preview --dir public/img/islands --out assets-src/preview/islands.png --cols 4
 Mở sheet và preview, xử lý mọi cảnh báo (tạo lại sheet nếu hình tràn ô). Không sửa tool; nếu tool có lỗi thì ghi trong report.
 Icon nào tạo ảnh ra không đẹp/không rõ ở 32px thì được thay bằng SVG vector (tự vẽ nhiều màu, cùng style, hoặc Material Symbols Rounded) và ghi rõ trong report.

B. SỬA MÀN S01 trong Figma (đặt ảnh đã cắt làm image fill):
 1. Nền biển trời full frame; xoá hình tròn vàng và mây elip.
 2. Đảo đặt so le trực tiếp trên biển, bỏ thẻ trắng, nối bằng đường nét đứt thấy liên tục T01→T08.
 3. Bỏ mã "T0x"; nhãn trên pill trắng, tiếng Anh >=24px, tiếng Việt >=18px, không chồng nhau.
 4. Done có icon sao; current to hơn, viền sáng, mascot đứng cạnh không đè nhãn; locked giảm bão hoà + icon lock; badge ôn "3" ở góc trên phải đảo T02.
 5. TopBarKid: dùng icon mới, mỗi nút tròn >=64px, gom nhóm bên phải. Nút "Bài hôm nay" và "Ôn tập (3)" có icon play_today/review_cards.
 6. Cập nhật component (TopBarKid, IslandNode, AudioButton, Button) dùng icon mới; tạo component Icon cho các icon. Màn dùng instance.

Xuất design/exports/DS00-TRY/S01-Default-Tablet-r2.png (và foundations-r2.png), mở kiểm tra, sửa lỗi thấy được. Report reviews/DS00-TRY-r2-report.md (dòng 1 STATUS:, ghi số lượt tạo ảnh, output slicer, link node), thêm 1 dòng đầu HANDOFF. Không ghi APPROVED, không commit.
```
