STATUS: DONE
# IMG08 — Sheet từ v_t14_d đến v_t16_a — vòng r1 — 2026-12-06

## Đã làm
- Bỏ qua 5 mã đã có file: `v_t14_d`, `v_t15_a`, `v_t15_b`, `v_t15_c`, `v_t15_d`.
- Tạo đúng một ảnh cho mỗi mã còn thiếu bằng `image_gen`: `v_t15_e`, `v_t15_f`, `v_t16_a`. Sao chép PNG gốc vào `assets-src/sheets/`, không cắt, thu nhỏ hoặc nén lại.
- Mở xem từng ảnh mới. Cả ba có 5 hình đúng thứ tự trong lưới 3×2, ô dưới phải trống, hình tách nhau, không thấy chữ hay số; không cần tạo lại.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t15_e.png` — 1536×1024, 1.272.584 byte.
- `assets-src/sheets/v_t15_f.png` — 1536×1024, 1.360.780 byte.
- `assets-src/sheets/v_t16_a.png` — 1536×1024, 1.429.140 byte.
- `reviews/IMG08-report.md` — báo cáo này.

## Bằng chứng
- Đọc PNG IHDR bằng PowerShell để xác nhận kích thước thật của cả 8 mã:
  - `v_t14_d`: 1536×1024 (đã có, bỏ qua).
  - `v_t15_a`: 1536×1024 (đã có, bỏ qua).
  - `v_t15_b`: 1536×1024 (đã có, bỏ qua).
  - `v_t15_c`: 1536×1024 (đã có, bỏ qua).
  - `v_t15_d`: 1536×1024 (đã có, bỏ qua).
  - `v_t15_e`: 1536×1024 (mới tạo).
  - `v_t15_f`: 1536×1024 (mới tạo).
  - `v_t16_a`: 1536×1024 (mới tạo).
- Đã xem từng PNG mới ngay sau khi tạo và sau khi sao chép vào dự án.
- NOT RUN: slicer, build và test vì task chỉ yêu cầu PNG gốc và cấm cắt ảnh hoặc sửa `public/`, `src/`, `tools/`.

## Lệch so với yêu cầu / nợ
- `v_t16_a`: ba nhân vật hàng trên được vẽ nửa người; không nhìn thấy quần short xanh của Ben. Đây là lỗi nhỏ; cảm xúc và bố cục vẫn rõ.
- `HANDOFF.md` chưa cập nhật vì yêu cầu IMG08 cấm sửa `docs/` và chỉ định không sửa các file ngoài ảnh và report; file này cũng thuộc phạm vi ghi của Claude theo AGENTS.md.

## Câu hỏi cho Owner/Claude
- Claude cập nhật dòng bàn giao IMG08 trong `HANDOFF.md` khi review nếu cần.
