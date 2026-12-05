# 01 — PRD: Kiddo English

## 1. Mục tiêu

| Mục tiêu sau 1 năm học | Đo bằng |
|---|---|
| Nhận ra, đọc, viết đúng ~**500 từ** cơ bản | Tỉ lệ từ ở hộp SRS ≥ 4; bài viết lại từ (cấp 7) đúng ≥ 80% |
| Dùng được ~**60 mẫu câu** giao tiếp/hỏi–đáp ở trường và ở nhà | Hoàn thành nhập vai hội thoại; nhiệm vụ "Tiếng Anh quanh em" |
| Kể lại truyện 4–6 câu theo tranh; nói 30–60 giây về một chủ đề | Bản ghi kể lại và Show & Tell được phụ huynh đánh giá ≥ 2/3 sao |
| (Nâng cao) Sẵn sàng thi **IOE lớp 1** | Điểm thi thử, tỉ lệ đúng theo từng dạng câu |

## 2. Người dùng

- **Bé 6–7 tuổi** (lớp 1, đã có nền phonics cơ bản): đọc tiếng Việt chưa giỏi, tập trung 10–15 phút, thao tác chạm/kéo, chưa quen gõ phím.
- **Phụ huynh:** theo dõi tiến độ, nghe bản ghi của bé, chỉnh giới hạn thời gian, xác nhận nhiệm vụ ở nhà. Có trình độ tiếng Anh không đồng đều, nên mọi hướng dẫn đều có tiếng Việt.
- **Giáo viên** (giai đoạn sau): trình chiếu, in phiếu.

## 3. Nguyên tắc sản phẩm

1. Có âm thanh trước, chữ sau. Mọi hướng dẫn có giọng đọc tiếng Việt và nút 🔊 phát lại.
2. Bé đi theo một lộ trình duy nhất mỗi ngày (bản đồ phiêu lưu), không phải tự chọn từ menu dài.
3. Phiên học 10–15 phút. Nhắc nghỉ sau 20 phút (phụ huynh chỉnh được).
4. Không đếm giờ (trừ chế độ thi thử IOE), không trừ điểm. Sai thì gợi ý rồi làm lại.
5. Vùng chạm ≥ 64 px, chữ tiếng Anh cho bé đọc ≥ 32 px, bố cục ngang cho máy tính bảng.
6. Không quảng cáo, không chat, không link ra ngoài ở khu của bé. Dữ liệu và ghi âm ở trên máy.

## 4. Tính năng

### 4.1 Lõi (MVP → giai đoạn 3)

| Mã | Tính năng | Mô tả ngắn | Giai đoạn |
|---|---|---|---|
| F01 | Hồ sơ bé | Chọn avatar và tên, tối đa 3 bé trên một máy | MVP |
| F02 | Bản đồ phiêu lưu | 24 đảo (chủ đề), mỗi đảo có các trạm (bài học); mở khoá tuần tự | MVP |
| F03 | Flashcard | Mặt trước là hình và 🔊. Mặt sau là từ tô màu theo âm, IPA (nhỏ, cho phụ huynh), nghĩa tiếng Việt, câu ví dụ. Có tốc độ chậm 🐢, chạm từng chữ để nghe âm, ghi âm và nghe so sánh | MVP |
| F04 | Bài điền/nối chữ 7 cấp | L1 nghe chọn hình · L2 thiếu 1 chữ · L3 thiếu nguyên âm hoặc 2 chữ · L4 xếp chữ · L5 nối từ–hình · L6 nối nửa từ / chữ đầu–hình · L7 nghe viết cả từ (bàn phím ảo ít phím). Ẩn chữ theo trọng tâm phonics và lỗi hay gặp | MVP |
| F05 | Ôn tập ngắt quãng (SRS) | Leitner 5 hộp (1–3–7–14–30 ngày). Mỗi ngày trộn 5–10 từ cần ôn vào bài | MVP |
| F06 | Phần thưởng | Sao, album sticker theo chủ đề, thú cưng ảo lớn dần, chuỗi ngày học nhẹ nhàng | MVP (sao, sticker) / GĐ3 (thú cưng) |
| F07 | Hội thoại | 40 đoạn 2–6 câu, nhân vật cố định. Ba chế độ: xem và nghe · nhập vai (ghi âm) · chọn câu đáp | GĐ2 |
| F08 | Truyện ngắn | 30 truyện 4–8 trang, đọc theo (highlight từ), chạm từ để nghe, 3 câu hỏi bằng tranh | GĐ2 |
| F09 | Picture map + Mind map | Kéo tranh xếp Đầu–Giữa–Cuối; mind map nhân vật ở giữa với Who/Where/What/Feeling. In ra PDF | GĐ2 |
| F10 | Kể lại 3 cấp | Tranh + câu điền trống → tranh + từ khoá → chỉ tranh; ghi âm; phụ huynh khen | GĐ2 |
| F11 | Phonics | Âm 26 chữ, ghép CVC, âm ghép, vần, đếm âm tiết | GĐ3 |
| F12 | Mini game | Lật thẻ tìm cặp, bingo nghe, bắn bong bóng chữ, I Spy, Simon Says | GĐ3 |
| F13 | Tiếng Anh quanh em | Nhiệm vụ ở nhà mỗi ngày, phụ huynh bấm xác nhận; nhãn dán in được | GĐ3 |
| F14 | Trang phụ huynh | Cổng phép tính; thời gian học, từ đã thuộc, từ hay sai, bản ghi, cài đặt (thời gian, tốc độ giọng) | MVP (cơ bản) / GĐ3 |
| F15 | Offline / PWA | Cài lên máy, học không mạng (trừ video) | GĐ3 |

### 4.2 Nâng cao: IOE Challenge (GĐ4)

Mở khi bé thuộc ≥ 70% số từ cơ bản.

| Mã | Tính năng |
|---|---|
| F20 | +300 từ mở rộng (dùng lại F03/F04/F05, gói `ioe`) |
| F21 | Phonics nâng cao (từ khác âm, âm ghép, nguyên âm đôi, vần) + 12 thẻ ngữ pháp mini |
| F22 | Ngân hàng ~2.000 câu, 11 dạng (Q1–Q11, `docs/02` §6); luyện thích ứng 10 câu/lượt, 3 mức độ |
| F23 | Sổ lỗi sai: câu sai hỏi lại sau 1 và 3 ngày, đổi tranh/thứ tự đáp án |
| F24 | Thi thử có giờ (3 cấp đề), báo cáo theo dạng câu, 5 kỹ năng cần luyện |
| F25 | Luyện chuột và bàn phím (kéo thả, gõ từ trên bàn phím thật, bấm nút loa) |
| F26 | Thử thách cuối tuần 15 câu, bảng thành tích cá nhân |

> Cấu trúc đề IOE khối 1 chưa có nguồn chính thức được xác minh. Tỉ lệ các dạng câu trong thi thử phải **cấu hình được** (`data/ioe/exam-config.json`) để chỉnh khi có thể lệ năm thi.

### 4.3 Luyện nói (GĐ5)

| Mã | Tính năng |
|---|---|
| F30 | Trình phát shadowing: chia câu theo mốc thời gian, tự dừng sau mỗi câu (khoảng dừng = 1,5 × độ dài câu), tốc độ 0.75x, lặp câu, phụ đề karaoke ẩn dần qua 3 lượt, ghi âm từng câu và so sánh |
| F31 | Lồng tiếng: tắt tiếng video đúng đoạn của vai bé đóng, ghi âm rồi phát lại "phim do bé lồng tiếng" |
| F32 | Thư viện video theo chủ đề; công cụ cho phụ huynh/giáo viên dán link YouTube, bấm đánh dấu câu khi video chạy, gõ lời thoại |
| F33 | Show & Tell: khung bài nói cố định, 20 chủ đề, 3 cấp (ghép tranh → ảnh thật của bé → nói tự do), máy nhắc chữ bằng tranh, ghi âm/quay video lưu trên máy, tự đánh giá 3 sao |
| F34 | Sân khấu của bé: thư viện bản nói theo thời gian, tải về để gửi gia đình |

### 4.4 Sau này (chưa làm)

Chế độ giáo viên (trình chiếu, in phiếu, giao bài), đồng bộ nhiều máy, bài hát karaoke tự sản xuất.

## 5. Lịch học mẫu một chủ đề (1 tuần)

| Ngày | Hoạt động (10–15 phút) |
|---|---|
| 1 | Flashcard nhóm A (8–12 từ) + điền chữ L1–L2 + 5 phút shadowing (bước Xem, Nhắc lại) |
| 2 | Flashcard nhóm B + ôn nhóm A + nối chữ L5–L6 |
| 3 | Hội thoại (xem → nhập vai → chọn câu đáp) + điền chữ L3–L4 |
| 4 | Truyện + câu hỏi + shadowing (Nói cùng, Lồng tiếng) |
| 5 | Picture map / mind map → kể lại + game ôn + L7 cho từ đã ở hộp ≥ 3 |
| Cuối tuần | Show & Tell 30–60 giây về chủ đề tuần |

24 chủ đề + 6 tuần ôn ≈ 30–35 tuần học.

## 6. Không làm (non-goals)

Không chấm phát âm tự động, không có lớp học trực tuyến, không chat, không mạng xã hội, không thanh toán trong giai đoạn 1–5.

## 7. Chỉ số theo dõi (đo trên máy, xem ở trang phụ huynh)

Tỉ lệ còn nhớ sau 7 và 30 ngày (SRS), số phiên mỗi tuần, tỉ lệ hoàn thành bài, số bản kể lại / Show & Tell, điểm thi thử theo dạng câu.
