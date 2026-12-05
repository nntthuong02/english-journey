STATUS: DONE
# IMG04 — 8 sheet ảnh từ vựng — vòng r1 — 2026-12-06

## Đã làm
- Tạo đúng một ảnh bằng `image_gen` cho mỗi mã theo nguyên văn prompt Owner giao; mở xem từng ảnh sau khi tạo.
- Giữ PNG gốc, không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t07_d.png` — 1536×1024, 1.322.430 byte.
- `assets-src/sheets/v_t08_a.png` — 1536×1024, 1.570.842 byte.
- `assets-src/sheets/v_t08_b.png` — 1536×1024, 1.508.618 byte.
- `assets-src/sheets/v_t08_c.png` — 1536×1024, 1.696.061 byte.
- `assets-src/sheets/v_t09_a.png` — 1536×1024, 1.458.102 byte.
- `assets-src/sheets/v_t09_b.png` — 1536×1024, 1.314.718 byte.
- `assets-src/sheets/v_t09_c.png` — 1536×1024, 1.358.782 byte.
- `assets-src/sheets/v_t09_d.png` — 1536×1024, 1.387.053 byte.
- `reviews/IMG04-report.md` — báo cáo này.
- `HANDOFF.md` — một dòng nhật ký IMG04; writer là `NONE`.

## Bằng chứng
- `System.Drawing.Image::FromFile` mở được cả 8 PNG; mỗi ảnh có kích thước thực 1536×1024. Kích thước byte ghi ở trên lấy từ `Get-Item`.
- Xem trực tiếp cả 8 ảnh: mỗi sheet có năm hình đúng thứ tự lưới 3×2, ô dưới phải trống, hình không chạm nhau; không thấy chữ, chữ số hoặc logo.
- NOT RUN: slicer/build/test vì Owner yêu cầu chỉ giữ ảnh gốc, không cắt ảnh và không sửa `public/`, `src/`, `tools/`.
- NOT RUN: `git status` vì thư mục hiện tại không phải Git repository.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi cần tạo lại. `v_t09_d` có chấm trên xúc xắc theo vật thật, không có chữ số.

## Câu hỏi cho Owner/Claude
- Không có.
