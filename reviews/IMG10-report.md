STATUS: DONE
# IMG10 — Sheet giao thông, địa điểm và sinh hoạt — vòng r1 — 2026-12-06

## Đã làm
- Dùng image_gen tạo 8 sheet theo nguyên văn prompt trong prompts/vocab-images/PROMPTS.md; mỗi mã lưu đúng một PNG gốc.
- Mở xem từng sheet sau khi tạo. Tạo lại v_t19_a một lần vì lần đầu có chữ trên taxi; tạo lại v_t20_d một lần vì lần đầu có nét giống chữ trên bảng trưng bày.
- Bản cuối: mỗi sheet có đúng 5 hình trong 5 ô đầu, ô dưới bên phải trắng; hình tách nhau, không thấy chữ hoặc số.

## File thay đổi / tạo mới
- assets-src/sheets/v_t19_a.png — 1536×1024, 1.372.188 byte.
- assets-src/sheets/v_t19_b.png — 1536×1024, 1.366.559 byte.
- assets-src/sheets/v_t19_c.png — 1536×1024, 1.425.375 byte.
- assets-src/sheets/v_t20_a.png — 1536×1024, 1.485.513 byte.
- assets-src/sheets/v_t20_b.png — 1536×1024, 1.520.375 byte.
- assets-src/sheets/v_t20_c.png — 1536×1024, 1.402.357 byte.
- assets-src/sheets/v_t20_d.png — 1536×1024, 1.747.917 byte.
- assets-src/sheets/v_t21_a.png — 1536×1024, 1.573.464 byte.
- reviews/IMG10-report.md — báo cáo này.
- HANDOFF.md — thêm một dòng bàn giao; writer là NONE.

## Bằng chứng
- Đã mở xem trực tiếp từng PNG bằng view_image.
- PowerShell đọc PNG IHDR: cả 8 file đều 1536×1024; số byte lấy từ file đã lưu.
- NOT RUN: slicer/build/test vì task chỉ yêu cầu PNG gốc và cấm cắt ảnh, sửa public/, src/, tools/.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi còn lại trong 8 ảnh cuối.

## Câu hỏi cho Owner/Claude
- Không có.
