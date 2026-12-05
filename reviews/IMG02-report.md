STATUS: DONE
# IMG02 — Sprite sheet từ vựng t03–t05 — vòng r1 — 2026-12-06

## Đã làm
- Kiểm tra 8 mã được giao. Cả 8 PNG đã tồn tại nên bỏ qua tạo ảnh, không ghi đè file cũ.
- Mở xem từng ảnh và kiểm tra kích thước PNG gốc. Bố cục đúng 3×2, các hình ở đúng ô, ô cuối trống (riêng `v_t03_c` chỉ có 2 hình ở hàng đầu), không thấy chữ/số hoặc hình chạm nhau.

## File thay đổi / tạo mới
- `reviews/IMG02-report.md` — báo cáo kiểm tra.
- Không thay đổi các PNG hiện có trong `assets-src/sheets/`.

## Bằng chứng
- Đọc header PNG bằng PowerShell và mở xem trực tiếp từng file:
  - `v_t03_a.png` — 1536×1024, 1,320,821 byte.
  - `v_t03_b.png` — 1536×1024, 1,247,866 byte.
  - `v_t03_c.png` — 1536×1024, 1,106,362 byte.
  - `v_t04_a.png` — 1536×1024, 1,104,433 byte.
  - `v_t04_b.png` — 1536×1024, 1,084,241 byte.
  - `v_t05_a.png` — 1536×1024, 1,240,802 byte.
  - `v_t05_b.png` — 1536×1024, 1,173,381 byte.
  - `v_t05_c.png` — 1536×1024, 1,318,636 byte.
- NOT RUN: không tạo ảnh mới hay chạy slicer vì cả 8 mã đã có file; yêu cầu bỏ qua mã đã tồn tại và không chạy Python.

## Lệch so với yêu cầu / nợ
- `v_t03_a`, `v_t03_b`, `v_t05_c`: một số hình nhìn hơi lớn so với mức tối đa 75% ô; vẫn còn khoảng trắng và không chạm hình/ô khác. Đây là lỗi nhỏ được Owner cho phép ghi nợ.
- Ảnh còn lỗi bố cục, chạm nhau, chữ/số, sai số lượng: không thấy qua kiểm tra trực quan.
- Không cập nhật `HANDOFF.md`: file này thuộc ranh giới ghi của Claude theo AGENTS.md; đề nghị Claude cập nhật dòng bàn giao.

## Câu hỏi cho Owner/Claude
- Không có.
