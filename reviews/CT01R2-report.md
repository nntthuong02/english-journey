STATUS: DONE
# CT01R2 — Sửa nội dung từ vựng — vòng r2 — 2026-12-05

## Đã làm
- Viết lại câu ví dụ tiếng Anh và bản dịch tiếng Việt cho đủ 500 mục; câu ngắn, tự nhiên, chú ý danh từ không đếm được như rice, bread, corn, cheese, butter.
- Thay `image.hint` của 342 từ bằng đúng mô tả trong `prompts/vocab-images/hints.txt`; viết mô tả cụ thể cho 158 từ còn lại.
- Soát bảng IPA và `phonicsFocus` theo từng chủ đề; chỉnh 13 chuỗi IPA và 57 trọng tâm phonics, gồm `go out`, `tiger`, `fruit`.
- Giữ nguyên `id`, `word`, `topic` và thứ tự 500 mục.

## File thay đổi / tạo mới
- `data/words.json` — câu ví dụ, mô tả ảnh, một số IPA và trọng tâm phonics.
- `reviews/CT01R2-report.md` — báo cáo và 20 mẫu.
- `HANDOFF.md` — một dòng nhật ký.

## Bằng chứng
- PowerShell `ConvertFrom-Json`: đọc được 500 mục; đối chiếu `docs/02_CURRICULUM.md` thấy 500/500 từ đúng chủ đề và thứ tự, không trùng ID.
- Kiểm tra 500 câu: 0 câu tiếng Anh quá 7 từ, 0 bản dịch rỗng.
- Kiểm tra `phonicsFocus`: 0 trọng tâm không xuất hiện trong cách viết của từ; 0 IPA thiếu cặp dấu `/`.
- So sánh nguồn mô tả: 342/342 `image.hint` có trong `hints.txt` khớp nguyên văn; 158 mục còn lại có mô tả riêng; 0 chuỗi `centeW`.
- NOT RUN: `tools/check_words.py` vì môi trường không có Python và yêu cầu không cài Python. Lệnh `node` cũng không có trong PATH. Chưa đối chiếu từng IPA với mục từ của từ điển ngoài; Claude cần rà IPA chuyên môn trong review.
- Không tạo ảnh hoặc Figma trong task này.

## 20 mẫu nội dung

| Từ | Example EN | Example VI | Image hint |
|---|---|---|---|
| good morning | Good morning, Dad! | Chào buổi sáng, bố! | Lily stretching in bed by a window with a rising sun |
| thirteen | Thirteen leaves fall down. | Mười ba chiếc lá rơi xuống. | exactly 13 orange dots: two rows of 5 and 3 below |
| orange | I painted an orange sun. | Mình tô một mặt trời màu cam. | a big paint splash, pure orange color (no fruit) |
| triangle | The roof looks like a triangle. | Mái nhà trông như hình tam giác. | a flat green triangle shape |
| pencil case | My pencil case has three pens. | Hộp bút của mình có ba cây bút. | a zipped blue fabric pencil case with a pencil peeking out |
| go out | May I go out, please? | Cho em ra ngoài được không ạ? | Ben walking out through an open classroom door |
| tooth | My tooth is loose. | Răng của mình sắp rụng. | one clean white tooth |
| grandmother | My grandmother grows flowers. | Bà mình trồng hoa. | an elderly woman with gray hair in a rocking chair |
| teddy bear | I hug my teddy bear. | Mình ôm gấu bông. | a plush brown teddy bear sitting with open arms |
| tiger | A tiger has black stripes. | Hổ có những sọc đen. | an orange tiger with black stripes walking among trees |
| rice | I eat rice with vegetables. | Mình ăn cơm với rau. | a bowl of cooked white rice |
| bread | Dad cuts some bread for breakfast. | Bố cắt ít bánh mì cho bữa sáng. | a sliced loaf of brown bread with two slices beside it |
| corn | I eat corn on the cob. | Mình ăn ngô nguyên bắp. | an ear of yellow corn |
| gloves | I wear gloves in the snow. | Mình đeo găng tay khi trời tuyết. | a pair of blue winter gloves with five fingers each |
| floor | Please pick up toys from the floor. | Hãy nhặt đồ chơi trên sàn. | a wooden floor with a toy ball resting on it |
| scared | I feel scared in the dark. | Mình sợ khi ở trong bóng tối. | Lily looking frightened, hands near her face |
| rainy | It's rainy; take your umbrella. | Trời mưa, hãy mang ô. | a child with an umbrella in the rain |
| firefighter | The firefighter puts out the fire. | Lính cứu hỏa dập lửa. | a firefighter in plain safety gear holding a hose by a fire truck |
| helicopter | A helicopter flies over the trees. | Trực thăng bay trên những tán cây. | a red helicopter flying above green hills with rotor visible |
| post office | Mom visits the post office today. | Hôm nay mẹ đến bưu điện. | a post office with a mailbox and envelopes |

## Lệch so với yêu cầu / nợ
- Không có lệch nội dung đã biết. Chưa chạy validator Python và chưa xác minh từng IPA với từ điển ngoài như ghi ở trên.

## Câu hỏi cho Owner/Claude
- Claude vui lòng chạy `tools/check_words.py` và rà IPA trong review.
