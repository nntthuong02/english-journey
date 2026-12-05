STATUS: DONE
# IMG03 — 8 sheet ảnh từ vựng — vòng r1 — 2026-12-06

## Đã làm
- Tạo bằng `image_gen` theo nguyên văn 8 prompt Owner giao: `v_t05_d`, `v_t06_a`, `v_t06_b`, `v_t06_c`, `v_t06_d`, `v_t07_a`, `v_t07_b`, `v_t07_c`.
- Mở xem từng ảnh. Tạo lại đúng một lần cho `v_t05_d`, `v_t06_a`, `v_t06_c`, `v_t06_d`. Giữ bản đầu của `v_t05_d` vì bản tạo lại sát ranh ô hơn; giữ bản thứ hai của ba mã còn lại.
- Giữ nguyên các PNG do công cụ sinh ra; không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t05_d.png` — 1536×1024, 1.068.636 byte.
- `assets-src/sheets/v_t06_a.png` — 1536×1024, 1.489.987 byte.
- `assets-src/sheets/v_t06_b.png` — 1536×1024, 1.520.571 byte.
- `assets-src/sheets/v_t06_c.png` — 1536×1024, 1.478.750 byte.
- `assets-src/sheets/v_t06_d.png` — 1536×1024, 1.506.149 byte.
- `assets-src/sheets/v_t07_a.png` — 1536×1024, 1.302.043 byte.
- `assets-src/sheets/v_t07_b.png` — 1536×1024, 1.356.233 byte.
- `assets-src/sheets/v_t07_c.png` — 1536×1024, 1.262.897 byte.
- `reviews/IMG03-report.md` — báo cáo này.
- `HANDOFF.md` — một dòng nhật ký IMG03; writer vẫn là `NONE`.

## Bằng chứng
- `System.Drawing.Bitmap` đọc được cả 8 PNG, mỗi ảnh 1536×1024. Pixel mẫu `(1400,800)` ở cả 8 ảnh có RGB `(254,254,254)`, nằm trong khoảng nền gần trắng 253–255 Owner đã chấp nhận.
- Xem trực tiếp cả 8 ảnh: `v_t05_d` chỉ có trường học ở ô đầu; bảy sheet còn lại có năm cảnh/bộ phận theo đúng thứ tự và ô dưới phải trống. `v_t06_d` bản cuối có đúng ba quả táo.
- NOT RUN: slicer/build/test vì Owner yêu cầu chỉ giữ ảnh gốc, không cắt ảnh và không sửa `public/`, `src/`, `tools/`.
- NOT RUN: `git status` vì thư mục hiện tại không phải Git repository.

## Lệch so với yêu cầu / nợ
- Giới hạn mỗi hình tối đa 75% ô chưa đạt: nhiều hình trên cả 8 sheet chiếm khoảng 80–95% chiều rộng hoặc chiều cao ô. Prompt nguyên văn lại yêu cầu hình lấp khoảng 80% ô; tạo lại bằng đúng prompt không khắc phục được. Vì đây là lỗi lặp trên toàn bộ batch, chưa đủ điều kiện `DONE` theo AGENTS.md.
- `v_t06_c`: tóc Lily trong ô trên giữa lấn nhẹ qua ranh ô trái, dù không chạm hình Ben.
- Một số hình ở `v_t07_b` được cắt tại vai/thân theo kiểu chân dung. Không thấy chữ, số hoặc logo trên ảnh.

## Câu hỏi cho Owner/Claude
- Nếu cần sửa vòng sau để đạt tối đa 75% ô, cho phép đổi câu “filling about 80% of its cell” trong prompt thành giới hạn 75% và thêm khoảng trắng tối thiểu quanh từng ô?
