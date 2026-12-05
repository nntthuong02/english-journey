STATUS: DONE
# IMG11 — Sheet hoạt động hằng ngày và vận động — vòng r1 — 2026-12-06

## Đã làm
- Dùng image_gen tạo đúng một PNG gốc cho từng mã chưa có: v_t21_b, v_t21_c, v_t21_d, v_t21_e, v_t21_f, theo nguyên văn prompt được giao.
- Mở xem từng ảnh mới sau khi lưu. Cả năm ảnh có đúng 5 cảnh theo lưới 3×2, ô cuối trống, không thấy chữ/số hoặc cảnh chạm nhau. Không cần tạo lại.
- Bỏ qua ba mã đã có sẵn: v_t22_a, v_t22_b, v_t22_c; mở xem để ghi nhận nợ nhưng không thay đổi file.

## File thay đổi / tạo mới
- assets-src/sheets/v_t21_b.png — PNG gốc, 1536×1024, 1.523.045 byte.
- assets-src/sheets/v_t21_c.png — PNG gốc, 1536×1024, 1.569.101 byte.
- assets-src/sheets/v_t21_d.png — PNG gốc, 1536×1024, 1.599.737 byte.
- assets-src/sheets/v_t21_e.png — PNG gốc, 1536×1024, 1.525.704 byte.
- assets-src/sheets/v_t21_f.png — PNG gốc, 1536×1024, 1.304.294 byte.
- reviews/IMG11-report.md — báo cáo này.
- HANDOFF.md — thêm một dòng bàn giao và trả REPO WRITER về NONE.

## Bằng chứng
- Đã mở xem trực tiếp cả tám PNG bằng view_image.
- PowerShell đọc PNG IHDR và độ dài file đã lưu: năm ảnh mới đều 1536×1024.
- Mã có sẵn: v_t22_a.png — 1264×848, 660.062 byte; v_t22_b.png — 1264×848, 702.147 byte; v_t22_c.png — 1264×848, 656.204 byte.
- NOT RUN: slicer/build/test vì task chỉ yêu cầu PNG gốc và cấm cắt ảnh, sửa public/, src/, tools/.

## Lệch so với yêu cầu / nợ
- Ba ảnh có sẵn v_t22_a, v_t22_b, v_t22_c nhỏ hơn mức tối thiểu 1536×1024 của prompt. Theo yêu cầu bỏ qua mã đã có, không tạo lại hoặc phóng ảnh.
- v_t22_c: mép trên của bảng rổ ở cảnh hàng dưới hơi vượt lên vùng hàng trên; các cảnh vẫn tách nhau. Đây là ảnh đã có sẵn, không sửa.
- Không thấy lỗi còn lại ở năm ảnh mới.

## Câu hỏi cho Owner/Claude
- Nếu cần chuẩn hóa ba ảnh v_t22_a–c lên ít nhất 1536×1024, giao task tạo lại riêng vì IMG11 yêu cầu bỏ qua file đã có.
