STATUS: DONE
# IMG07 — 8 sheet trái cây, rau củ, đồ uống và quần áo — vòng r1 — 2026-12-06

## Đã làm
- Tạo mỗi mã đúng một ảnh bằng `image_gen` theo nguyên văn prompt trong `prompts/vocab-images/PROMPTS.md`.
- Mở xem cả tám ảnh: lưới 3×2 có năm hình đúng thứ tự, ô dưới phải trống, các hình tách nhau; không thấy chữ hoặc số. Không ảnh nào cần tạo lại.
- Giữ nguyên PNG gốc, không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t13_a.png` — 1536×1024, 1.380.483 byte.
- `assets-src/sheets/v_t13_b.png` — 1536×1024, 1.410.820 byte.
- `assets-src/sheets/v_t13_c.png` — 1536×1024, 1.406.546 byte.
- `assets-src/sheets/v_t13_d.png` — 1536×1024, 1.433.527 byte.
- `assets-src/sheets/v_t13_e.png` — 1536×1024, 1.254.558 byte.
- `assets-src/sheets/v_t14_a.png` — 1536×1024, 1.307.942 byte.
- `assets-src/sheets/v_t14_b.png` — 1536×1024, 1.341.702 byte.
- `assets-src/sheets/v_t14_c.png` — 1536×1024, 1.297.560 byte.
- `reviews/IMG07-report.md` — báo cáo này.
- `HANDOFF.md` — thêm dòng bàn giao, trả khóa writer về `NONE`.

## Bằng chứng
- Đọc trực tiếp PNG IHDR bằng PowerShell: cả tám ảnh đều có kích thước thực 1536×1024; kích thước byte cũng lấy từ các file gốc.
- Đã mở xem từng sheet bằng `view_image` ngay sau khi tạo.
- NOT RUN: slicer/build/test vì task chỉ yêu cầu PNG gốc và cấm cắt ảnh, sửa `public/`, `src/`, `tools/`.
- NOT RUN: `git status` vì thư mục này không phải Git repository.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi còn lại trong tám ảnh.

## Câu hỏi cho Owner/Claude
- Không có.
