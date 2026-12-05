# 03 — Screen Inventory & luồng

Khung thiết kế (D-004): **Tablet 1280×800 ngang** (chính) · **Desktop 1440×900** (IOE thi thử, phụ huynh) · **Mobile 390×844** (chỉ trang phụ huynh).
Tên frame Figma: `<ID>/<State>/<Viewport>`, vd `S03/Back/Tablet`. Route dùng làm tên component trang.

## 1. Danh sách màn

| ID | Màn | Route | Trạng thái cần vẽ | GĐ | Batch Figma |
|---|---|---|---|---|---|
| S00 | Chọn hồ sơ bé | `/` | Default, Empty (chưa có bé), Create (chọn avatar + tên) | MVP | DS03 |
| S01 | Bản đồ phiêu lưu (24 đảo) | `/map` | Default, Đảo khoá, Đảo đang học, Đảo hoàn thành, Có từ cần ôn (badge) | MVP | DS03 |
| S02 | Đảo chủ đề: lộ trình trạm | `/topic/:topicId` | Default, Trạm khoá/mở/xong, Bài hôm nay nổi bật | MVP | DS03 |
| S03 | Flashcard | `/topic/:topicId/cards` | Front, Back (flip), Slow audio, Recording, Playback compare, Hết bộ thẻ | MVP | DS04 |
| S04 | Bài điền/xếp chữ (L1–L4, L7) | `/practice/:sessionId` | L1 Listen-pick, L2 Missing-1, L3 Missing-vowels, L4 Scramble, L7 Listen-type; Correct, Wrong + hint, Retry | MVP | DS04 |
| S05 | Bài nối (L5, L6) | `/practice/:sessionId` (type match) | Default, Dragging, Matched, Wrong | MVP | DS04 |
| S06 | Kết thúc phiên | `/practice/:sessionId/done` | Sao + sticker nhận được, Nút về bản đồ | MVP | DS04 |
| S07 | Ôn tập hôm nay (SRS) | `/review` | Có từ cần ôn, Không có từ (khen) | MVP | DS04 |
| S08 | Album sticker | `/stickers` | Đủ/thiếu sticker theo đảo | MVP | DS05 |
| S09 | Cổng phụ huynh | `/parent/gate` | Câu phép tính, Sai | MVP | DS05 |
| S10 | Phụ huynh: tổng quan | `/parent` | Tablet, Desktop, Mobile; Chưa có dữ liệu | MVP | DS05 |
| S11 | Phụ huynh: cài đặt | `/parent/settings` | Giới hạn thời gian, tốc độ giọng, hồ sơ bé, xoá dữ liệu (confirm) | MVP | DS05 |
| S12 | Nhắc nghỉ | overlay | Hết thời gian | MVP | DS05 |
| S13 | Hội thoại | `/dialog/:id` | Watch, Role-play (đến lượt bé, đang ghi), Choose reply, Playback cả đoạn | GĐ2 | DS06 |
| S14 | Đọc truyện | `/story/:id` | Trang đọc (highlight từ), Chạm từ (popup hình+âm), Trang cuối | GĐ2 | DS06 |
| S15 | Câu hỏi sau truyện | `/story/:id/quiz` | Who/Where/What, Đúng/Sai | GĐ2 | DS06 |
| S16 | Picture map | `/story/:id/picture-map` | Trống, Đang kéo, Đúng thứ tự | GĐ2 | DS06 |
| S17 | Mind map | `/story/:id/mind-map` | Đầy đủ, Đang điền nhánh | GĐ2 | DS06 |
| S18 | Kể lại | `/story/:id/retell` | Cấp 1 (câu trống), Cấp 2 (từ khoá), Cấp 3 (chỉ tranh), Đang ghi, Phụ huynh khen | GĐ2 | DS06 |
| S19 | Phonics | `/phonics`, `/phonics/:pack` | Bảng chữ, Ghép CVC, Âm ghép, Vần | GĐ3 | DS07 |
| S20 | Mini game hub + 5 game | `/games/*` | Hub, Memory, Bingo, Bubble, I Spy, Simon Says | GĐ3 | DS07 |
| S21 | Tiếng Anh quanh em | `/missions` | Nhiệm vụ hôm nay, Chờ phụ huynh xác nhận, Xong | GĐ3 | DS07 |
| S22 | Thú cưng ảo | `/pet` | 3 cấp lớn, cho ăn bằng sao | GĐ3 | DS07 |
| S23 | IOE hub | `/ioe` | Khoá (<70%), Mở, Tiến độ theo dạng | GĐ4 | DS08 |
| S24 | IOE luyện theo dạng | `/ioe/practice` | 11 dạng Q1–Q11 (mỗi dạng 1 frame), Đúng/Sai + giải thích tiếng Việt | GĐ4 | DS08 |
| S25 | IOE thi thử | `/ioe/exam/:id` | Desktop + Tablet; đồng hồ, số câu, câu tiếp, hết giờ | GĐ4 | DS08 |
| S26 | IOE báo cáo | `/ioe/exam/:id/result` | Điểm, biểu đồ theo dạng, 5 kỹ năng cần luyện | GĐ4 | DS08 |
| S27 | Sổ lỗi sai | `/ioe/mistakes` | Có lỗi, Trống | GĐ4 | DS08 |
| S28 | Luyện chuột & bàn phím | `/ioe/keyboard` | Kéo thả, Gõ từ (QWERTY ảo + bàn phím thật), Bấm loa | GĐ4 | DS08 |
| S29 | Shadowing player | `/video/:id` | Bước 1 Xem, 2 Nhắc lại (đang dừng chờ bé), 3 Nói cùng (phụ đề ẩn dần), 4 Lồng tiếng; Không nhúng được (mở YouTube) | GĐ5 | DS09 |
| S30 | Thư viện video | `/videos` | Theo chủ đề, 3 sao mỗi video | GĐ5 | DS09 |
| S31 | Công cụ thêm video (phụ huynh) | `/parent/videos/new` | Dán link, Đánh dấu câu, Gõ lời, Lưu | GĐ5 | DS09 |
| S32 | Show & Tell | `/show-and-tell/:topic` | Cấp 1 ghép tranh, Cấp 2 ảnh của bé, Cấp 3 tự do, Máy nhắc chữ, Đang quay, Tự đánh giá | GĐ5 | DS09 |
| S33 | Sân khấu của bé | `/stage` | Danh sách bản nói, Xem lại, Tải về | GĐ5 | DS09 |

**Thành phần dùng chung (vẽ trong DS02):** Top bar của bé (nút về, tên bài, sao), nút loa 🔊, nút 🐢, nút ghi âm (idle/recording/playback), thẻ chữ cái (letter tile: default/selected/correct/wrong/hidden), ô trống điền chữ, thẻ hình, nút chính/phụ, popup đúng/sai, popup phần thưởng, thanh tiến độ phiên, badge số từ cần ôn, mascot (5 tư thế: chào, khen, gợi ý, buồn nhẹ, ngủ), bàn phím ảo, nút "nghe hướng dẫn tiếng Việt".

## 2. Luồng chính

```mermaid
flowchart LR
  S00[Chọn bé] --> S01[Bản đồ]
  S01 --> S02[Đảo chủ đề]
  S01 --> S07[Ôn hôm nay]
  S02 --> S03[Flashcard] --> S04[Điền/xếp chữ] --> S05[Nối] --> S06[Kết thúc]
  S02 --> S13[Hội thoại] --> S06
  S02 --> S14[Truyện] --> S15[Câu hỏi] --> S16[Picture map] --> S17[Mind map] --> S18[Kể lại] --> S06
  S02 --> S29[Shadowing] --> S06
  S02 --> S32[Show & Tell] --> S33[Sân khấu]
  S06 --> S01
  S01 --> S23[IOE] --> S24 & S25
  S25 --> S26 --> S27
  S01 -. nút phụ huynh .-> S09 --> S10 --> S11
```

## 3. Quy tắc trạng thái chung

- Mọi màn bé dùng có nút 🔊 "nghe hướng dẫn" ở góc trên, đọc tiếng Việt.
- Đúng: hiệu ứng sao + âm "Great job!" (≤ 1 giây). Sai: rung nhẹ thẻ + gợi ý (lần 1 tô màu chữ cần sửa, lần 2 hiện đáp án và cho làm lại). Không có màn "Thất bại".
- Mất mạng: chỉ video bị ảnh hưởng, hiện thẻ "Cần mạng để xem video".
- Mic bị từ chối: hiện hướng dẫn cho phụ huynh, bài vẫn tiếp tục được khi bỏ qua phần ghi âm.
- Giảm chuyển động (prefers-reduced-motion): tắt hiệu ứng lớn.
