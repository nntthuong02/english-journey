STATUS: DONE
# IMG05 — 8 sheet thú nuôi và động vật — vòng r1 — 2026-12-06

## Đã làm
- Tạo một PNG gốc cho mỗi mã bằng `image_gen` theo nguyên văn prompt trong `prompts/vocab-images/PROMPTS.md`; mở xem từng ảnh.
- `v_t10_e` được tạo lại một lần vì cảnh nông trại ở bản đầu lấn sang ô bên trái. Bản cuối đã giữ cảnh trong ô dưới giữa.
- Giữ nguyên PNG gốc, không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t10_a.png` — 1536×1024, 1.445.429 byte.
- `assets-src/sheets/v_t10_b.png` — 1536×1024, 1.348.980 byte.
- `assets-src/sheets/v_t10_c.png` — 1536×1024, 1.370.325 byte.
- `assets-src/sheets/v_t10_d.png` — 1536×1024, 1.357.235 byte.
- `assets-src/sheets/v_t10_e.png` — 1536×1024, 1.470.524 byte.
- `assets-src/sheets/v_t11_a.png` — 1536×1024, 1.599.199 byte.
- `assets-src/sheets/v_t11_b.png` — 1536×1024, 1.376.946 byte.
- `assets-src/sheets/v_t11_c.png` — 1536×1024, 1.411.671 byte.
- `reviews/IMG05-report.md` — báo cáo này.
- `HANDOFF.md` — một dòng nhật ký IMG05; writer giữ `NONE`.

## Bằng chứng
- `System.Drawing.Image::FromFile` mở được cả tám PNG; mỗi ảnh có kích thước thật 1536×1024. Kích thước byte lấy từ `Get-Item`.
- Đã xem trực tiếp từng sheet: năm hình đúng thứ tự trên lưới 3×2, ô dưới phải trống, hình không chạm nhau, không thấy chữ hoặc số.
- NOT RUN: slicer/build/test vì Owner yêu cầu giữ ảnh gốc và không cắt ảnh, không sửa `public/`, `src/`, `tools/`.
- NOT RUN: `git status` không dùng được vì thư mục này không phải Git repository.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi còn lại trong tám ảnh cuối.

## Câu hỏi cho Owner/Claude
- Không có.
