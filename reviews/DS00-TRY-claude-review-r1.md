# DS00-TRY — review Claude vòng 1 — 05/12/2026

**Kết luận:** `CHANGES_REQUESTED`. Kỹ thuật đạt (file, component, Variables, PNG), hình ảnh chưa đạt: giống wireframe, chưa ra ST-A Sunny Island.
**Đã kiểm:** report, mở 2 PNG. Chưa tự đọc lại node trong Figma (số instance, font, biến lấy theo report của Codex).

## Lỗi chặn
| # | Mức | Vị trí | Vấn đề | Tiêu chí |
|---|---|---|---|---|
| 1 | P1 | S01 đảo | Đảo chỉ là 2 hình oval trong thẻ trắng, 8 thẻ giống nhau; không có minh hoạ đảo, không theo chủ đề; 0 lượt tạo ảnh | docs/04 §1 |
| 2 | P1 | S01 bố cục | Lưới 2×4 thẻ, đường đi bị thẻ che, không giống bản đồ phiêu lưu | docs/03 S01 |
| 3 | P1 | S01 chữ | Hiện mã "T01…" cho trẻ; chữ tiếng Việt khoảng 14 px quá nhỏ | docs/04 §2 |
| 4 | P1 | T02 | Số "3" nằm giữa đảo, đọc như số thứ tự; badge cần ôn phải ở góc, kèm sao hoàn thành | docs/03 S01 |
| 5 | P1 | TopBarKid | Icon là emoji/glyph, nút sticker và phụ huynh không có nền hay vùng chạm rõ ≥ 64 px | docs/04 §4 |
| 6 | P1 | Nền, mascot | Hình tròn vàng và mây elip trông như lỗi; rùa đè mép thẻ, sơ sài | docs/04 §6 |

## Nợ (P2)
- Chưa có frame Desktop; cuộn ngang mới là mockup tĩnh.

## Ghi chú cho prompt sau
Prompt DS00-TRY cho phép dựng bằng vector nếu không tạo được ảnh, nên Codex bỏ qua tạo ảnh. Vòng r2 phải bắt buộc tạo ảnh bằng sprite sheet, không được thay bằng shape.

## Bạn cần xem
- [S01/Default/Tablet (3:54)](https://www.figma.com/design/KkhlR6CjkTi9HAT4SZOLpQ?node-id=3-54)
- `design/exports/DS00-TRY/S01-Default-Tablet.png`

## Prompt sửa (giao cho Codex)
```text
Bạn là CODEX DESIGNER. Task DS00-TRY vòng r2. Thư mục G:\Workspace\html\English. Đọc AGENTS.md, docs/04, docs/05, reviews/DS00-TRY-claude-review-r1.md.
File Figma KkhlR6CjkTi9HAT4SZOLpQ, frame 3:54. Giữ thay đổi chưa commit, không stash/reset. Nhận writer khi HANDOFF ghi NONE, xong trả NONE.
1. BẮT BUỘC tạo ảnh bằng tool tạo ảnh (không thay bằng shape): sheet 4x2 nền trong suốt gồm 8 đảo minh hoạ theo chủ đề (T01 vẫy tay chào, T02 đồ vật để đếm, T03 cầu vồng sơn màu, T04 khối hình, T05 đồ dùng học tập, T06 lớp học, T07 bé và cơ thể, T08 gia đình), không chữ/số; 1 ảnh mascot rùa đội mũ có alpha; 1 ảnh nền biển trời 1536x1024 không có đảo, không chữ. Cắt bằng tools/sprite_slicer.py mode alpha. Không có tool tạo ảnh hoặc alpha thật thì STATUS: BLOCKED.
2. Bố cục bản đồ: đảo đặt so le trực tiếp trên biển (bỏ thẻ trắng), nối bằng đường đi nét đứt nhìn thấy liên tục T01→T08.
3. Nhãn: bỏ mã "T0x"; tên tiếng Anh ≥ 24 px, tiếng Việt ≥ 18 px, trên pill trắng.
4. Trạng thái: done có sao; current to hơn, viền sáng, mascot đứng cạnh không đè nhãn; locked giảm bão hoà, có ổ khoá; badge ôn "3" ở góc trên phải đảo T02.
5. TopBarKid: icon vector Material Symbols Rounded (loa, sticker, bánh răng), mỗi nút tròn ≥ 64 px, gom nhóm bên phải.
6. Xoá hình tròn vàng và mây elip trang trí.
Xuất design/exports/DS00-TRY/S01-Default-Tablet-r2.png, mở kiểm tra. Report reviews/DS00-TRY-r2-report.md (dòng 1 STATUS:, ghi số lượt tạo ảnh), thêm dòng HANDOFF. Không ghi APPROVED, không commit.
```
