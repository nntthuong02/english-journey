STATUS: DONE
# IMG09 — Sheet cảm xúc, thời tiết và nghề nghiệp — vòng r1 — 2026-12-06

## Đã làm
- Dùng `image_gen` tạo đúng một PNG cho mỗi mã theo nguyên văn prompt trong `prompts/vocab-images/PROMPTS.md`.
- Mở xem từng PNG ngay sau khi tạo; cả 8 sheet có đúng số hình và vị trí, ô cần trống vẫn trống, hình tách nhau, không thấy chữ hoặc số. Không ảnh nào cần tạo lại.
- Giữ nguyên PNG gốc; không cắt, thu nhỏ, nén lại hoặc commit.

## File thay đổi / tạo mới
- `assets-src/sheets/v_t16_b.png` — 1536×1024, 1.508.599 byte.
- `assets-src/sheets/v_t16_c.png` — 1536×1024, 1.164.061 byte.
- `assets-src/sheets/v_t17_a.png` — 1536×1024, 1.527.681 byte.
- `assets-src/sheets/v_t17_b.png` — 1536×1024, 1.506.848 byte.
- `assets-src/sheets/v_t17_c.png` — 1536×1024, 1.085.087 byte.
- `assets-src/sheets/v_t18_a.png` — 1536×1024, 1.523.828 byte.
- `assets-src/sheets/v_t18_b.png` — 1536×1024, 1.441.320 byte.
- `assets-src/sheets/v_t18_c.png` — 1536×1024, 1.516.053 byte.
- `reviews/IMG09-report.md` — báo cáo này.
- `HANDOFF.md` — thêm dòng bàn giao; writer giữ `NONE`.

## Bằng chứng
- Đọc PNG IHDR bằng PowerShell: cả 8 file đều 1536×1024; số byte ghi ở trên lấy từ các file đã lưu.
- Đã mở xem trực tiếp từng file bằng `view_image` sau khi tạo.
- NOT RUN: slicer/build/test vì task chỉ yêu cầu PNG gốc và cấm cắt ảnh, sửa `public/`, `src/`, `tools/`.

## Lệch so với yêu cầu / nợ
- Không thấy lỗi còn lại trong 8 ảnh.

## Câu hỏi cho Owner/Claude
- Không có.
