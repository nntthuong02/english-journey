STATUS: DONE
# CT04 — 30 truyện ngắn và hoạt động kể lại — vòng r1 — 2026-12-05

## Đã làm
- Viết 30 truyện riêng biệt, mỗi truyện 4 trang, phủ đủ 24 chủ đề; mỗi trang có nội dung tiếng Anh, `imagePrompt` tiếng Anh, danh sách từ, đường dẫn ảnh/audio dự kiến và `timings: []`.
- Mỗi truyện có một câu hỏi hiểu bài với nghĩa tiếng Việt, picture map 4 mốc, mind map 4 nhánh và retell hai cấp.
- Tính `knownWordRatio` từ văn bản từng truyện bằng từ trong `data/words.json`; tách các thành tố của mục nhiều từ và chấp nhận dạng số nhiều/ngôi thứ ba thêm `s` hoặc `es`. Không tính tiêu đề, quiz, map hay prompt ảnh.

## File thay đổi / tạo mới
- `data/stories/st_*.json` — 30 file truyện mới.
- `reviews/CT04-report.md` — báo cáo và 20 mẫu dưới đây.
- `HANDOFF.md` — thêm một dòng nhật ký CT04; không sửa hai dòng WRITER.

## Bằng chứng
- PowerShell `ConvertFrom-Json` đọc được 30/30 file; kiểm tra cấu trúc: 30 truyện, 24 chủ đề, 120 trang, mỗi truyện 4 trang, quiz/pictureMap/mindMap/retell đủ, `imagePrompt` mỗi trang, `timings` rỗng. 0 lỗi.
- Kiểm tra câu bằng biểu thức tách dấu `. ! ?`: tối đa 8 từ/câu. Tính lại tỷ lệ từ từ văn bản với `data/words.json`: thấp nhất 0,905; 0 giá trị lệch với trường `knownWordRatio`.
- NOT RUN: `npm run validate:data` và các script Python; máy không nhận lệnh `node`, `npm`, `python` trên PATH. Không cài Python theo yêu cầu. Claude cần chạy bộ kiểm tra Python khi review.
- NOT RUN: kiểm tra hình và audio thực tế; AS04/AU02 chưa tạo asset. Các đường dẫn trong JSON là đích dự kiến, không phải file đã tồn tại.

## 20 mẫu nội dung trang đầu

| Truyện | Tựa | Trang 1 |
|---|---|---|
| `st_t01_new_friend` | A New Friend | A girl says hello. |
| `st_t02_ten_blocks` | Ten Blocks | One block. Two blocks. |
| `st_t03_blue_ball` | The Blue Ball | Look! A blue ball! |
| `st_t04_shape_game` | A Shape Game | Draw a circle. Draw a square. |
| `st_t05_lost_pencil` | The Lost Pencil | A pencil on the desk. |
| `st_t06_quiet_song` | The Quiet Song | Stand up. Listen, please. |
| `st_t07_two_hands` | Two Hands Help | Look at my hand. |
| `st_t08_moms_hat` | Mom's Hat | Mom can wear a red hat. |
| `st_t09_kite_and_ball` | The Kite and the Ball | A kite and a ball. |
| `st_t10_duck_and_chick` | Duck and Chick | A duck and a chick walk. |
| `st_t10_small_puppy` | The Small Puppy | A small puppy. A big ball. |
| `st_t11_sleepy_lion` | The Sleepy Lion | A lion can run fast. |
| `st_t12_pancake_day` | Pancake Day | Breakfast! A pancake and honey. |
| `st_t12_shared_cookie` | One Cookie, Two Friends | One cookie. Two friends. |
| `st_t13_rabbit_carrot` | A Carrot for Rabbit | A rabbit in the garden. |
| `st_t14_rainy_boots` | Rainy Boots | Rain! Look at my boots. |
| `st_t15_cat_in_box` | The Cat and the Box | A box in the living room. |
| `st_t15_night_lamp` | The Night Lamp | Night! A boy in bed. |
| `st_t16_sad_friend` | A Sad Friend | A sad girl at the park. |
| `st_t17_windy_kite` | A Windy Day | Windy weather today! |

## Lệch so với yêu cầu / nợ
- Không tạo ảnh theo yêu cầu; các trường `image` và `audio` chỉ là đường dẫn để AS04/AU02 thực hiện sau. Không có word timings trước khi có audio.
- Chưa chạy validator của dự án vì không có Node trên PATH; Claude cần xác nhận lại schema và chất lượng ngôn ngữ trong review.

## Câu hỏi cho Owner/Claude
- Không có quyết định sản phẩm mới cần Owner chốt.
