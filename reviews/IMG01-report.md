STATUS: DONE
# IMG01 — 8 sheet ảnh từ vựng — vòng r1 — 2026-12-05

## Đã làm
- Tạo bằng image_gen theo nguyên văn 8 prompt trong `prompts/vocab-images/PROMPTS.md`: `v_t01_a`, `v_t01_b`, `v_t01_c`, `v_t01_d`, `v_t02_a`, `v_t02_b`, `v_t02_c`, `v_t02_d`.
- Mở xem từng ảnh; đếm các nhóm số 1–20 bằng mắt. `v_t01_c` đã tạo lại đúng 1 lần vì bàn tay người đưa quà chạm mép trái.
- Giữ nguyên PNG do công cụ sinh ra; không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t01_a.png` — 1536×1024.
- `assets-src/sheets/v_t01_b.png` — 1536×1024.
- `assets-src/sheets/v_t01_c.png` — 1536×1024; bản tạo lại.
- `assets-src/sheets/v_t01_d.png` — 1536×1024.
- `assets-src/sheets/v_t02_a.png` — 1536×1024.
- `assets-src/sheets/v_t02_b.png` — 1536×1024.
- `assets-src/sheets/v_t02_c.png` — 1536×1024.
- `assets-src/sheets/v_t02_d.png` — 1536×1024.
- `reviews/IMG01-report.md` — báo cáo này.
- `HANDOFF.md` — dòng bàn giao và trả khoá writer.

## Bằng chứng
- `System.Drawing.Bitmap` đọc cả 8 PNG: mỗi ảnh 1536×1024; vùng ô dưới phải trống khi xem ảnh.
- Kiểm bằng mắt: thứ tự ô đúng; các nhóm số 1–20 đúng số lượng; không thấy chữ/số hay các hình ở hai ô chạm nhau.
- Pixel mẫu tại (1400,800) ở cả 8 ảnh có RGB gần trắng, thường (254,254,254), không phải (255,255,255). Góc (1535,1023) cũng khoảng 253–254.
- NOT RUN: slicer/build/test; yêu cầu chỉ lưu ảnh gốc, không cắt và không sửa `public/`, `src/`, `tools/`.

## Lệch so với yêu cầu / nợ
- Cả 8 ảnh: nền gần trắng nhưng không thuần `#FFFFFF`; không sửa pixel vì phải giữ PNG gốc nguyên vẹn.
- `v_t01_c`: bàn tay người đưa quà ở ô dưới trái vẫn bị cắt ở mép canvas sau lần tạo lại tối đa.
- `IMG01` chưa có dòng task riêng trong `docs/08_BACKLOG.md`; thực hiện theo lệnh giao trực tiếp của Owner.

## Câu hỏi cho Owner/Claude
- Có chấp nhận nền gần trắng và tay cắt mép ở `v_t01_c`, hay cần giao vòng tạo ảnh mới với giới hạn khác?