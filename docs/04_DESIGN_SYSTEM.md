# 04 — Design system

> Phong cách **chưa chốt**. DS01 tạo 3 style board để Owner chọn (cổng G-STYLE). Bảng token dưới đây là **giá trị khởi điểm đề xuất**; sau G-STYLE, Codex cập nhật giá trị chốt vào Figma Variables và vào file này (mục 7).

## 1. Định hướng hình ảnh (gợi ý cho DS01)

| Mã | Tên | Mô tả |
|---|---|---|
| ST-A | **Sunny Island** | Đảo nhiệt đới tươi sáng, nền trời xanh nhạt, thẻ trắng bo tròn lớn, minh hoạ vector phẳng có viền mềm, mascot là chú chim/rùa nhỏ |
| ST-B | **Paper Craft** | Cảm giác giấy cắt dán, màu pastel ấm, bóng giấy nhẹ, chữ tay tròn |
| ST-C | **Soft 3D Clay** | Hình khối đất sét 3D mềm, màu kẹo, bóng mềm, nút phồng |

Tiêu chí chọn: rõ ràng cho trẻ 6 tuổi, ảnh từ vựng đọc được ở 120 px, phong cách tạo hàng loạt bằng AI vẫn **nhất quán** (vector phẳng thường ổn định nhất), chữ tiếng Anh tương phản cao.

## 2. Token khởi điểm

### Màu (vai trò → giá trị đề xuất)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `color.bg` | `#FFF9EC` | nền app |
| `color.surface` | `#FFFFFF` | thẻ, flashcard |
| `color.primary` | `#2F80ED` | nút chính, tab đang chọn |
| `color.primary.pressed` | `#1F64C4` | |
| `color.accent` | `#FFB020` | sao, phần thưởng |
| `color.success` | `#27AE60` | đúng |
| `color.error` | `#EB5757` | sai (dùng nhẹ, kèm icon, không chỉ dựa vào màu) |
| `color.text` | `#1F2A44` | chữ chính |
| `color.text.muted` | `#5B6478` | chữ phụ |
| `color.vowel` | `#E8505B` | nguyên âm trong từ (tô màu theo âm) |
| `color.consonant` | `#2F80ED` | phụ âm |
| `color.digraph` | `#9B51E0` | âm ghép (sh, ch, ee…) |
| `color.topic.T01…T24` | 24 màu đảo | màu nhận diện chủ đề |

Tương phản chữ/nền ≥ 4.5:1 (chữ thường) và ≥ 3:1 (chữ ≥ 24 px đậm).

### Chữ

| Style | Font | Cỡ / dòng | Dùng cho |
|---|---|---|---|
| `type.word.xl` | Andika Bold | 64 / 72 | từ trên flashcard |
| `type.word.l` | Andika Bold | 40 / 48 | thẻ chữ, bài điền |
| `type.sentence` | Andika Regular | 32 / 44 | câu truyện, hội thoại |
| `type.title` | Baloo 2 ExtraBold | 36 / 44 | tiêu đề màn |
| `type.ui` | Nunito Bold | 20 / 28 | nút, nhãn |
| `type.body` | Nunito Regular | 18 / 26 | chữ phụ huynh |
| `type.ipa` | Nunito Regular | 16 / 22 | phiên âm (cho phụ huynh) |

Chữ tiếng Việt kiểm tra dấu đầy đủ (Baloo 2, Nunito, Andika đều hỗ trợ tiếng Việt).

### Kích thước, bo góc, bóng

`space`: 4, 8, 12, 16, 24, 32, 48 · `radius`: 12 (nhỏ), 20 (thẻ), 32 (flashcard), 999 (pill) · `shadow.card`: 0 4 0 rgba(31,42,68,.12) (bóng đặc dưới, kiểu nút nổi) · `touch.min`: **64 px** · lề màn tablet 32 px.

## 3. Component lõi (DS02)

| Component | Variants / state | Ghi chú |
|---|---|---|
| Button | primary / secondary / icon; default, pressed (hạ 2 px, giảm bóng), disabled | Cao ≥ 64 px trên khu của bé |
| AudioButton | normal / slow; idle, playing | Icon loa và rùa |
| RecordButton | idle, recording (pulse đỏ), has-recording, playing | |
| Flashcard | front, back | 480×560 trên tablet; mặt sau: từ tô màu theo âm, IPA, nghĩa, câu ví dụ |
| LetterTile | default, selected, correct, wrong, hidden-slot, disabled | 72×88, chữ Andika 40 |
| PictureCard | default, selected, correct, wrong | ảnh 1:1 trên nền trắng |
| MatchLine | đang kéo, nối đúng, nối sai | |
| ProgressDots / ProgressBar | | Thanh tiến độ phiên |
| FeedbackToast | correct, try-again, hint | |
| RewardModal | star, sticker | |
| TopBarKid | back, title, stars | |
| IslandNode | locked, current, done, review-badge | trên bản đồ |
| StationNode | locked, open, done, today | trên lộ trình đảo |
| Mascot | hello, cheer, hint, sad-soft, sleep | ảnh alpha, xem `05` |
| VirtualKeyboard | ít phím (chỉ chữ cần dùng + nhiễu), QWERTY | |
| ParentCard, Chart | | trang phụ huynh |
| SubtitleKaraoke | full, keywords, hidden | shadowing |

Component lặp lại phải là **component + instance**, màu/kích thước gắn **Variables**, bố cục dùng **Auto Layout**. Chữ và nút luôn là layer chữ thật, không gộp vào ảnh.

## 4. Icon

Dùng một bộ icon vector mở, bo tròn, một độ dày nét (đề xuất **Material Symbols Rounded**, Apache 2.0, hoặc **Phosphor** Fill/Bold, MIT). Không tạo icon UI bằng AI. Icon điều hướng ≥ 32 px.

## 5. Chuyển động

Phản hồi ≤ 300 ms; lật thẻ 400 ms; sao bay ≤ 1 s. Tôn trọng `prefers-reduced-motion`.

## 6. Kiểm tra render (QA thiết kế)

Render đúng khung 1280×800. Kiểm tra: nút chính nổi hơn nút phụ, vùng chạm ≥ 64 px, chữ tiếng Anh dễ đọc ở khoảng cách 40 cm, ảnh không có ô nền thừa, dấu tiếng Việt đúng, nhãn không đè hình, cùng một component trông giống nhau ở mọi màn.

## 7. Giá trị đã chốt sau G-STYLE

_(Codex điền sau DS01/DS02, kèm link Figma Variables collection.)_

## 8. Bố cục WEB và responsive (Owner 05/12/2026, D-018)

**Figma:** mỗi màn một khung **1280×800** (cỡ laptop). Không vẽ thêm viewport.
**Code (Antigravity):** responsive cho desktop (>=1280), tablet (768–1279), mobile (<768).

- Container giữa màn, tối đa 1200 px; nền phủ full chiều ngang; lề 48 / 32 / 16; lưới 12 / 8 / 4 cột.
- Phần chính và nút hành động nằm trong 700 px chiều cao. Màn lớn hơn thì giữ kích thước tối đa, không phóng to vô hạn; mobile xếp một cột, được cuộn.
- Cỡ gợi ý: top bar 72–80; tiêu đề 32–40; nút chính cao 56–64, rộng <= 320; flashcard rộng 420–520, cao <= 560; ảnh lựa chọn 140–200; thẻ chữ 64–88; mascot <= 180; đảo 140–180.
- Vùng chạm: >= 64 px (desktop/tablet), >= 48 px (mobile). Có hover và focus bàn phím.
- Mỗi task FE dựng màn phải chụp Playwright ở 1440×900, 1280×800, 390×844: không tràn ngang, không chồng lấn.
