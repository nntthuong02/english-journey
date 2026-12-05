STATUS: BLOCKED
# AS01 — Ảnh từ vựng T05 (School things) — vòng r1 — 2026-12-05

## Đã làm
- Đọc `docs/05_ASSET_PIPELINE.md`, `docs/style/VOCAB_STYLE.txt`, `docs/02_CURRICULUM.md`, `docs/09_QA.md`, `tools/sprite_slicer.py`.
- Tạo đủ 3 manifest lưới 3×3 (`mode: "flat"`, `size: 320`, `pad: 0.08`, `format: "webp"`, `out: "public/img/words"`) cho 25 từ T05 tại `assets-src/manifests/w_t05_a.json`, `w_t05_b.json`, `w_t05_c.json` (`w_t05_c` gồm 7 từ + 2 ô `null`).
- Tạo đủ 3 prompt nguồn tại `assets-src/prompts/w_t05_a.txt`, `w_t05_b.txt`, `w_t05_c.txt` giữ nguyên văn `docs/style/VOCAB_STYLE.txt`, đánh số 9 ô kèm mô tả phân biệt rõ `bag` / `school_bag`, `book` / `notebook`, `crayon` / `marker`, `desk` / `chair`, `pencil` dài, không chữ/số/đường kẻ, nền `#FFFFFF`, cách mép ô ≥ 12%.
- Gọi tool tạo ảnh (`image-generator`, không vẽ bằng code) tổng **4 lượt gọi** (**1 lượt thành công**, **3 lượt lỗi hạn mức HTTP 429 `RESOURCE_EXHAUSTED`**):
  - `w_t05_a`: lượt 1 thành công (tạo ảnh 1024×1024; lưu tại `assets-src/sheets/w_t05_a.png`), lượt 2 thử tinh chỉnh bỏ đường kẻ mảnh bị `RESOURCE_EXHAUSTED` (reset sau ~4h57m).
  - `w_t05_b`: 1 lượt bị `RESOURCE_EXHAUSTED` (reset sau ~4h57m34s).
  - `w_t05_c`: 1 lượt bị `RESOURCE_EXHAUSTED` (reset sau ~4h57m35s).
- Cắt `w_t05_a.png` bằng `tools/sprite_slicer.py slice` thành 9 file `.webp` (320×320, RGB) trong `public/img/words/` và ghép preview tạm `assets-src/preview/words_t05.png` (9 ảnh hiện có).
- Mở kiểm tra bằng mắt cả `w_t05_a` và `assets-src/preview/words_t05.png`: đủ 9/9 từ đúng (`bag`, `book`, `crayon`, `eraser`, `notebook`, `pen`, `pencil`, `ruler`, `school_bag`), không chữ/số, không dính đường kẻ lưới sau cắt, phân biệt rõ `bag` (túi xách tay cam-vàng) với `school_bag` (ba lô xanh ngọc có quai đeo), `book` (sách bìa cứng) với `notebook` (vở gáy lò xo).

## File thay đổi / tạo mới
- `assets-src/manifests/w_t05_a.json`, `assets-src/manifests/w_t05_b.json`, `assets-src/manifests/w_t05_c.json` — manifest 3×3 cho 25 từ T05.
- `assets-src/prompts/w_t05_a.txt`, `assets-src/prompts/w_t05_b.txt`, `assets-src/prompts/w_t05_c.txt` — prompt nguồn theo `VOCAB_STYLE.txt`.
- `assets-src/sheets/w_t05_a.png` — sheet 3×3 (1024×1024) cho 9 từ đầu tiên (chuyển từ JPG gốc `w_t05_a_1796443487458.jpg` do `generate_image` sinh).
- `public/img/words/{bag,book,crayon,eraser,notebook,pen,pencil,ruler,school_bag}.webp` — 9 ảnh từ vựng 320×320 RGB đã cắt.
- `assets-src/preview/words_t05.png` — contact sheet preview hiện có 9/25 ảnh.
- `reviews/AS01-report.md` — báo cáo này.

## Bằng chứng
- **Số lượt tạo ảnh:** 4 lượt gọi (`w_t05_a` 1 thành công + 1 lỗi 429; `w_t05_b` 1 lỗi 429; `w_t05_c` 1 lỗi 429).
- **Cắt `w_t05_a`:**
  - Lệnh: `py -I tools/sprite_slicer.py slice --sheet assets-src/sheets/w_t05_a.png --manifest assets-src/manifests/w_t05_a.json --overwrite`
  - Kết quả: `== w_t05_a.png 1024x1024: 9 ảnh, 0 cảnh báo, 0 bỏ qua` (**0 cảnh báo slicer**).
- **Preview:**
  - Lệnh: `py -I tools/sprite_slicer.py preview --dir public/img/words --out assets-src/preview/words_t05.png --cols 5`
  - Kết quả: `Preview 9 ảnh -> assets-src\preview\words_t05.png`.
- **Kiểm tra kích thước webp:**
  - Lệnh: `py -I -c "from pathlib import Path; from PIL import Image; p=Path('public/img/words'); files=sorted(p.glob('*.webp')); print(len(files), [(f.name, Image.open(f).size, Image.open(f).mode) for f in files])"`
  - Kết quả: 9 file đều `(320, 320)`, mode `RGB`.
- **Cắt `w_t05_b` và `w_t05_c`:** **NOT RUN** — chưa có ảnh sheet gốc do hết hạn mức tạo ảnh (`RESOURCE_EXHAUSTED`, HTTP 429, reset sau ~4h57m).
- **Ảnh đã mở kiểm tra:** `w_t05_a_1796443487458.jpg` (bản gốc của `assets-src/sheets/w_t05_a.png`) và `assets-src/preview/words_t05.png`.

## Lệch so với yêu cầu / nợ
- **Chặn cổng (BLOCKED):** Thiếu 16/25 từ của T05 thuộc 2 sheet `w_t05_b` (`marker`, `glue`, `scissors`, `desk`, `chair`, `board`, `door`, `window`, `clock`) và `w_t05_c` (`computer`, `map`, `paper`, `pencil_case`, `sharpener`, `classroom`, `school`) do API tạo ảnh báo `RESOURCE_EXHAUSTED` (HTTP 429, thời gian reset ~4h57m).
- Sheet `w_t05_a.png` có đường kẻ chia lưới màu xám rất mảnh ở ranh giới ô, nhưng `INSET = 0.015` và `FLAT_TOL = 28` trong `sprite_slicer.py` đã loại hoàn toàn khi cắt: 0 cảnh báo slicer và ảnh trong `words_t05.png` có nền trắng sạch.

## Câu hỏi cho Owner/Claude
- Nhờ Owner/Claude chạy lại tạo `w_t05_b.png` và `w_t05_c.png` từ 2 prompt đã chuẩn bị sẵn (`assets-src/prompts/w_t05_b.txt`, `w_t05_c.txt`) sau khi quota tạo ảnh reset (~5 giờ), hoặc dùng công cụ/tài khoản khác có quota; sau đó cắt 2 sheet và chạy lại lệnh `preview` là đủ 25/25 ảnh.
