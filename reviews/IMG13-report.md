STATUS: DONE
# IMG13 — Sheet giới từ T24 — vòng r1 — 2026-12-06
## Đã làm
- Tạo một PNG gốc cho v_t24_a bằng image_gen theo nguyên văn prompt được giao; mở xem bản tạo và file đã lưu. Không cần tạo lại.
- Bỏ qua v_t24_b vì file đã tồn tại; không ghi đè.
## File thay đổi / tạo mới
- assets-src/sheets/v_t24_a.png — PNG gốc mới.
- reviews/IMG13-report.md — báo cáo này.
## Bằng chứng
- System.Drawing.Image.FromFile: v_t24_a 1536×1024, 1.260.762 byte; v_t24_b 1264×848, 271.324 byte.
- Copy-Item từ đầu ra image_gen sang assets-src/sheets/v_t24_a.png; mở xem bằng view_image. Có 5 cảnh đúng thứ tự trong lưới 3×2, ô dưới phải trống, không thấy chữ/số; các cảnh không chạm nhau hay lấn ô.
- NOT RUN: slicer/build/test vì task chỉ yêu cầu PNG gốc, không cắt ảnh hoặc sửa code.
## Lệch so với yêu cầu / nợ
- v_t24_b có sẵn và chỉ 1264×848, dưới mức 1536×1024; giữ nguyên theo yêu cầu bỏ qua mã đã có file. Chưa đánh giá trực quan file này trong lượt IMG13.
- Ảnh còn lỗi quan sát được trong v_t24_a: không có.
- Không cập nhật HANDOFF.md vì quy tắc ranh giới ghi của AGENTS.md giao file đó cho Claude; đề nghị Claude thêm dòng bàn giao IMG13. Hai khóa writer vẫn là NONE.
## Câu hỏi cho Owner/Claude
- Claude cập nhật dòng bàn giao IMG13 trong HANDOFF.md khi review.
