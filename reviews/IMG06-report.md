STATUS: DONE
# IMG06 — 8 sheet động vật và thức ăn — vòng r1 — 2026-12-06

## Đã làm
- Tạo đúng một PNG gốc cho mỗi mã theo nguyên văn prompt trong `prompts/vocab-images/PROMPTS.md`, bằng công cụ `image_gen`; mở xem từng ảnh.
- Tạo lại `v_t11_e` một lần vì bản đầu có cảnh sở thú lấn nhẹ qua ranh giới ô dưới giữa. Bản cuối nằm trong ô.
- Giữ nguyên PNG gốc, không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t11_d.png` — 1536×1024, 1.408.607 byte.
- `assets-src/sheets/v_t11_e.png` — 1536×1024, 1.403.847 byte.
- `assets-src/sheets/v_t12_a.png` — 1536×1024, 1.364.548 byte.
- `assets-src/sheets/v_t12_b.png` — 1536×1024, 1.468.991 byte.
- `assets-src/sheets/v_t12_c.png` — 1536×1024, 1.447.908 byte.
- `assets-src/sheets/v_t12_d.png` — 1536×1024, 1.304.018 byte.
- `assets-src/sheets/v_t12_e.png` — 1536×1024, 1.357.320 byte.
- `assets-src/sheets/v_t12_f.png` — 1536×1024, 1.647.572 byte.
- `reviews/IMG06-report.md` — báo cáo này.
- `HANDOFF.md` — thêm dòng bàn giao IMG06 và trả khóa writer về `NONE`.

## Bằng chứng
- `System.Drawing.Image::FromFile` mở được cả tám PNG; mỗi ảnh có kích thước thực 1536×1024. Kích thước byte lấy từ `Get-Item`.
- Đã xem trực tiếp từng sheet: năm hình đúng thứ tự trên lưới 3×2, ô dưới phải trống, các hình có khoảng trắng tách biệt, không thấy chữ hoặc số.
- NOT RUN: slicer/build/test vì Owner yêu cầu giữ ảnh gốc, không cắt hoặc sửa `public/`, `src/`, `tools/`.
- NOT RUN: `git status` không dùng được vì thư mục này không phải Git repository.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi còn lại trong tám ảnh cuối.

## Câu hỏi cho Owner/Claude
- Không có.
