STATUS: DONE
# IMG12 — Sheet từ vựng T22–T23 — vòng r1 — 2026-12-06
## Đã làm
- Dùng image_gen tạo đúng một PNG cuối cho mỗi mã còn thiếu: v_t23_e và v_t23_f, theo nguyên văn prompt được giao.
- v_t23_e tạo lại một lần vì bản đầu có tạ sát mép và mèo sát ranh ô. v_t23_f cũng tạo lại một lần vì hình chú hề lấn ranh ô rất nhẹ; bản tạo lại lấn ranh nhiều hơn nên giữ bản đầu. Đã mở xem PNG cuối của cả hai ảnh.
- Bỏ qua sáu mã đã có file theo yêu cầu; không ghi đè.
## File thay đổi / tạo mới
- assets-src/sheets/v_t23_e.png — sheet 5 cảnh, 1536×1024, PNG gốc.
- assets-src/sheets/v_t23_f.png — sheet 5 cảnh, 1536×1024, PNG gốc.
- reviews/IMG12-report.md — báo cáo.
- HANDOFF.md — dòng bàn giao và trả khóa writer về NONE.
## Bằng chứng
- Kiểm tra kích thước bằng System.Drawing.Image.FromFile (kích thước thật):
  - v_t22_d: 1264×848 (có sẵn, bỏ qua)
  - v_t22_e: 1264×848 (có sẵn, bỏ qua)
  - v_t23_a: 1264×848 (có sẵn, bỏ qua)
  - v_t23_b: 1264×848 (có sẵn, bỏ qua)
  - v_t23_c: 1264×848 (có sẵn, bỏ qua)
  - v_t23_d: 1264×848 (có sẵn, bỏ qua)
  - v_t23_e: 1536×1024 (mới)
  - v_t23_f: 1536×1024 (mới)
- Đã mở hai PNG mới bằng view_image: lưới 3×2, năm cảnh theo thứ tự, ô dưới phải trống, không thấy chữ/số hay hình chạm nhau; v_t23_f có lấn ranh ô nhẹ.
- NOT RUN: slicer/build/test vì phạm vi yêu cầu chỉ tạo và xem PNG gốc, không cắt ảnh hoặc sửa code.
## Lệch so với yêu cầu / nợ
- Sáu ảnh có sẵn chỉ 1264×848, dưới mức 1536×1024; giữ nguyên theo yêu cầu bỏ qua mã đã có file. Chưa đánh giá trực quan sáu ảnh này trong lượt IMG12.
- Ảnh còn lỗi thấy được trong hai PNG mới: v_t23_e cảnh “weak” chỉ thể hiện cây héo, không thể hiện nước; v_t23_f cảnh “funny” và “nice” lấn ranh ô vài pixel nhưng các hình không chạm nhau. Đã hết lượt tạo lại cho hai mã.
## Câu hỏi cho Owner/Claude
- Không có.
