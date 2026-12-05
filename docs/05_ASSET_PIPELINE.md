# 05 — Asset pipeline: ảnh (sprite sheet), âm thanh, bản quyền

## 1. Vì sao dùng sprite sheet

Mỗi lần gọi tạo ảnh bị tính hạn mức. Có khoảng 500 từ cơ bản và 300 từ IOE, cộng sticker, mascot, tranh truyện. Nếu tạo **mỗi lần một lưới nhiều hình** rồi cắt bằng Python, số lần gọi giảm khoảng **12 lần**:

| Loại | Số hình | Lưới / canvas | Số lần tạo |
|---|---|---|---|
| Ảnh từ vựng O/S (≈ 470 sau khi bỏ mục N) | ~470 | 4×3 trên 1536×1024 (ô 384 px) | ~40 |
| Từ IOE | ~300 | 4×3 | ~25 |
| Sticker (24 đảo × 6) | 144 | 4×3, **alpha** | 12 |
| Mascot (5 tư thế) | 5 | 3×2, **alpha** | 1 |
| Tranh truyện (30 truyện × ~6 trang) | ~180 | **không** dùng sheet: mỗi trang 1 ảnh 1536×1024 (cần chi tiết, bố cục rộng) | ~180, làm dần theo GĐ2 |
| Tranh picture map | dùng lại tranh truyện thu nhỏ | — | 0 |

Quy tắc (rút từ skill Android `apk-rebuild-compose` và `Skill_Design`):

1. **Không** cắt asset từ ảnh mockup hay screenshot toàn màn. Chỉ cắt từ sheet được tạo **riêng để cắt**.
2. Hình cần nền trong suốt (sticker, mascot) phải được **tạo có alpha ngay từ đầu**. Nếu sheet không có alpha thì tạo lại, **không** tự xoá nền. `sprite_slicer.py` sẽ dừng với lỗi nếu `mode: alpha` mà sheet không có pixel trong suốt.
3. Ảnh từ vựng nằm trên thẻ trắng nên dùng `mode: flat` với nền **trắng phẳng #FFFFFF**: không cần alpha, cắt và trim theo màu nền.
4. Lưới đều, **không vẽ đường kẻ**, mỗi hình cách mép ô ≥ 12%, không bóng tràn sang ô khác, **không có chữ/số** trong ảnh.
5. Sau khi cắt: trim → căn giữa trên khung vuông → resize LANCZOS → xem ảnh preview bằng mắt ở kích thước hiển thị.

## 2. Quy trình (Codex làm, Claude review)

```
CT01 words.json (có image.kind + image.hint)
   │
   ▼
py -I tools/make_sheet_jobs.py --words data/words.json --style docs/style/IMAGE_STYLE.txt \
     --prefix w --grid 4 3 --size 384 --out-img public/img/words
   │   → assets-src/manifests/w_001.json …   (manifest cho slicer)
   │   → assets-src/prompts/w_001.txt …      (prompt đã đánh số ô)
   │   → assets-src/jobs.md                  (bảng theo dõi)
   ▼
Codex tạo ảnh: mỗi prompt → 1 ảnh, lưu đúng tên assets-src/sheets/w_001.png
   │   Codex MỞ ảnh, kiểm tra đúng thứ tự ô, đủ hình, không có chữ; sai thì tạo lại sheet đó
   ▼
py -I tools/sprite_slicer.py batch --sheets assets-src/sheets --manifests assets-src/manifests \
     --report assets-src/slice-report.json
   │   → public/img/words/<id>.webp  + cảnh báo: ô trống / chạm mép / hình quá nhỏ
   ▼
py -I tools/sprite_slicer.py preview --dir public/img/words --out assets-src/preview/words.png
   │   Codex xem preview; ô bị cảnh báo hoặc sai hình → đưa vào job sửa (mục 4)
   ▼
Report + preview → Claude review (contact sheet có nhãn tên) → Owner duyệt mẫu
```

Cấu trúc thư mục:

```
assets-src/                 # nguồn, KHÔNG đưa vào bản build
  sheets/                   # ảnh lưới gốc do AI tạo (giữ lại để cắt lại)
  manifests/                # manifest JSON cho slicer
  prompts/                  # prompt từng job
  preview/                  # contact sheet để duyệt
  jobs.md                   # bảng trạng thái TODO → GENERATED → SLICED → REVIEWED
public/img/words/<id>.webp  # ảnh từ vựng 384×384
public/img/stickers/<id>.webp, public/img/mascot/<pose>.webp, public/img/stories/<storyId>/<page>.webp
docs/style/IMAGE_STYLE.txt  # đoạn mô tả style chung (chốt ở G-STYLE)
```

## 3. Mẫu style chung (`docs/style/IMAGE_STYLE.txt`, viết ở DS01 sau khi chọn style)

Ví dụ cho ST-A Sunny Island:

```text
Children's educational flashcard illustration for 6-year-olds. Flat vector style with soft rounded shapes,
thick smooth dark-navy outlines (#1F2A44), bright friendly colors, minimal shading (one soft inner highlight),
simple clean silhouettes readable at small size, front or 3/4 view, centered, no background scenery.
```

Giữ **nguyên văn** đoạn này ở mọi prompt để các sheet đồng nhất. Dán kèm 1 ảnh tham chiếu đã duyệt (sheet đầu tiên) khi công cụ cho phép đính ảnh.

## 4. Sửa ô hỏng mà không tạo lại cả sheet

- Gom các ô hỏng từ nhiều sheet vào **một job sửa** (vd `fix_001`): viết manifest mới với đúng các tên đó và chạy `make_sheet_jobs.py --all` trên danh sách con, hoặc soạn tay.
- Cắt với `--overwrite` để ghi đè ảnh cũ.
- Ô bị cảnh báo "chạm mép" do hình tràn: tạo lại với yêu cầu hình nhỏ hơn hoặc lưới thưa hơn (3×2).

## 5. Ảnh cho từ khó vẽ

| Loại | Cách thể hiện |
|---|---|
| Động từ, mệnh lệnh (S) | Một bé (nhân vật gốc, cố định 2 bạn: một trai một gái) đang làm hành động; không mũi tên chữ |
| Tính từ (S) | Một vật thể thể hiện rõ thuộc tính; cặp trái nghĩa tạo cùng sheet để cùng tỉ lệ (big/small) |
| Cảm xúc, thời tiết (S) | Khuôn mặt bé hoặc cảnh trời đơn giản |
| Giới từ (S) | Mèo và hộp cố định, đổi vị trí mèo |
| Từ chức năng (N) | Không có ảnh: app hiển thị thẻ chữ lớn + icon vector (dấu hỏi, ngón tay chỉ…) |
| Số (O) | Nhóm chấm hoặc đồ vật để đếm, không vẽ chữ số |

## 6. Âm thanh

- **Danh sách:** 500 từ + 300 từ IOE (2 tốc độ), ~150 câu ví dụ, toàn bộ lời hội thoại và truyện, ~40 câu hướng dẫn tiếng Việt, âm hiệu ứng (đúng, sai, lật thẻ, sao).
- **Tạo bằng TTS** (D-007): script `tools/gen_audio.py` (task AU01, viết sau khi Owner chọn nhà cung cấp) đọc `data/*.json`, sinh `public/audio/words/<id>.mp3`, `<id>_slow.mp3`, `public/audio/sentences/<id>.mp3`. Chuẩn hoá âm lượng (-16 LUFS), cắt khoảng lặng đầu/cuối, mp3 mono 64 kbps.
- **Giọng:** tiếng Anh Mỹ giọng nữ hoặc trẻ em ấm áp; hội thoại dùng 2–3 giọng khác nhau cho nhân vật. Giọng tiếng Việt miền Bắc hoặc trung tính cho hướng dẫn.
- Âm hiệu ứng: từ thư viện CC0 (vd Kenney, freesound mục CC0), ghi nguồn vào `assets-src/LICENSES.md`.
- Trong lúc chưa có file mp3, app dùng Web Speech API làm dự phòng (cờ `audio.fallbackTTS`).

## 7. Bản quyền (bắt buộc)

- Ảnh AI phải là thiết kế gốc: không nhân vật hoạt hình có sẵn, không logo/thương hiệu, không người thật.
- Font OFL (Andika, Baloo 2, Nunito); icon Apache/MIT; âm hiệu ứng CC0. Ghi tất cả vào `assets-src/LICENSES.md`.
- Video YouTube chỉ nhúng (D-009), không tải, không cắt ghép lưu lại.
