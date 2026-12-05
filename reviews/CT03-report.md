STATUS: DONE
# CT03 — 40 hội thoại — vòng r1 — 2026-12-05

## Đã làm
- Viết 40 hội thoại riêng, 123 lượt nói (mỗi hội thoại 3–4 lượt), nhân vật Ben và Lily; mèo xuất hiện trong tình huống phù hợp.
- 20 bối cảnh trong lớp và 20 bối cảnh ngoài lớp; mỗi file có một câu hỏi chọn đáp án với ba lựa chọn.

## File thay đổi / tạo mới
- `data/dialogs/*.json` — 40 file hội thoại theo docs/06 §4.
- `reviews/CT03-report.md` — báo cáo và 20 mẫu.
- `HANDOFF.md` — thêm một dòng nhật ký CT03, giữ nguyên hai dòng WRITER.

## Bằng chứng
- PowerShell `ConvertFrom-Json`: 40/40 file đọc được; 123 lượt; 20 bối cảnh ngoài lớp; không trùng ID; topic hợp lệ; mỗi hội thoại 2–6 lượt; Ben/Lily; câu tiếng Việt có dấu; đường dẫn audio khớp ID; lựa chọn đúng bằng câu đáp tiếp theo; vị trí đáp án 0/1/2 lần lượt 14/13/13; 0 lỗi.
- NOT RUN: `node` và Python không có trong PATH của môi trường này; Claude sẽ chạy script Python khi review.
- NOT RUN: build/test app; đây là task nội dung tĩnh. Scene `img/dialogs/*.webp` và audio `audio/dialogs/*.mp3` là đường dẫn tham chiếu cho các task asset/audio sau, chưa có file tài nguyên.

## 20 mẫu (10 trong lớp, 10 ngoài lớp)
1. `d_t01_hello` — **At the Classroom Door**: Good morning, Lily! / Chào buổi sáng, Lily!
2. `d_t02_count_pencils` — **Pencils on the Desk**: How many pencils are on my desk? / Có bao nhiêu cây bút chì trên bàn mình?
3. `d_t03_blue_crayon` — **The Blue Crayon**: Where is my blue crayon? / Bút sáp màu xanh của mình đâu rồi?
4. `d_t04_draw_shape` — **A Shape on the Board**: Look at my shape. What is it? / Nhìn hình mình vẽ này. Đây là hình gì?
5. `d_t05_borrow_eraser` — **Borrowing an Eraser**: Lily, may I borrow your eraser? / Lily ơi, mình mượn cục tẩy của bạn được không?
6. `d_t06_say_again` — **Please Say It Again**: Lily, can you say that again? / Lily, bạn nói lại được không?
7. `d_t07_touch_head` — **A Body Game in Class**: Touch your head, Ben! / Ben, bạn chạm vào đầu mình đi!
8. `d_t08_family_photo` — **A Photo on the Desk**: Who is in your photo, Lily? / Ai ở trong ảnh của bạn vậy, Lily?
9. `d_t12_lunch_box` — **Lunch Boxes at School**: What is in your lunch box, Ben? / Trong hộp cơm của bạn có gì, Ben?
10. `d_t24_cat_box_class` — **The Classroom Cat Picture**: Where is the cat in this picture? / Con mèo ở đâu trong bức tranh này?
11. `d_t01_park_goodbye` — **Goodbye at the Park**: It is time to go home, Ben. / Đến giờ về nhà rồi, Ben ơi.
12. `d_t02_ducks_pond` — **Ducks at the Pond**: How many ducks can you see? / Bạn nhìn thấy bao nhiêu con vịt?
13. `d_t03_kites_park` — **Kites at the Park**: Which kite is yours, Ben? / Con diều nào là của bạn, Ben?
14. `d_t07_knee_playground` — **At the Playground Bench**: Ben, are you OK? / Ben, bạn có ổn không?
15. `d_t10_cat_garden` — **The Cat in the Garden**: Where did your cat go, Lily? / Mèo của bạn đi đâu rồi, Lily?
16. `d_t11_zoo_giraffe` — **A Giraffe at the Zoo**: Look at that giraffe, Ben! / Nhìn con hươu cao cổ kia kìa, Ben!
17. `d_t13_water_after_play` — **Water After Play at the Park**: You look thirsty, Ben. / Bạn trông khát nước quá, Ben.
18. `d_t15_cat_bedroom` — **The Cat in Lily's Bedroom**: I cannot find my cat. / Mình không tìm thấy mèo của mình.
19. `d_t19_bus_stop` — **Waiting at the Bus Stop**: How do you go to school, Ben? / Bạn đến trường bằng gì, Ben?
20. `d_t20_library_books` — **At the Library**: Where can we find a book about cats? / Chúng mình tìm sách về mèo ở đâu?

## Lệch so với yêu cầu / nợ
- Chưa kiểm bằng validator Node/Python hoặc bằng app; kiểm tra cấu trúc bằng PowerShell.
- Chưa có ảnh cảnh và file audio để nghe/nhìn đối chiếu.

## Câu hỏi cho Owner/Claude
- Không có quyết định mới cần Owner chốt. Claude vui lòng kiểm nội dung và chạy validator khi review.
