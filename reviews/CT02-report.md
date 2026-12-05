STATUS: DONE
# CT02 — 68 mẫu câu theo chương trình — vòng r1 — 2026-12-05

## Đã làm
- Soạn thủ công 68 mục mẫu câu từ toàn bộ `docs/02_CURRICULUM.md` §2 (tiêu đề ghi 60, bảng thực tế có 68 mục). Mỗi mục có ít nhất hai ví dụ hoặc hai cặp hỏi–đáp, tổng cộng 188 dòng tiếng Anh kèm tiếng Việt.
- Mỗi dòng tối đa 8 từ. Nội dung dùng tiếng Anh Mỹ và bối cảnh quen thuộc với học sinh lớp 1.

## File thay đổi / tạo mới
- `data/sentences.json` — 68 mẫu, 188 dòng, ID `snake_case`.
- `reviews/CT02-report.md` — báo cáo và 20 mẫu kiểm đọc.
- `HANDOFF.md` — thêm một dòng nhật ký CT02; giữ nguyên hai dòng WRITER.

## Bằng chứng
- PowerShell `ConvertFrom-Json` trên `data/sentences.json`, `words.json`, `topics.json`: 68 mẫu, 188 dòng, 68 ID mẫu duy nhất, 188 ID dòng duy nhất, 500 từ; 0 lỗi cấu trúc cơ bản, 0 dòng trên 8 từ, 0 bản dịch trống, tất cả topic tồn tại.
- PowerShell đếm từ nguyên dạng, không chuẩn hóa: **413/737 = 56,0%** token trùng nguyên văn một mục độc lập trong `words.json`. Phép đếm này tính cả từ ngữ pháp chưa nằm trong 500 mục (`is`, `it`, `are`, `I'm`...) và tên nhân vật.
- PowerShell đếm từ vựng học tập: **564/608 = 92,8%**. Phép đếm tách các cụm từ có trong `words.json` thành từ thành phần, nhận dạng số nhiều và `-ing` thông dụng, loại 129 token ngữ pháp/tên nhân vật khỏi mẫu số. 44 token nội dung còn lại chưa có trong danh sách từ, chủ yếu là phần bắt buộc của mẫu câu §2 như `want`, `borrow`, `birthday`, `feel`, `job`.
- NOT RUN: Node, `npm run validate:data` và script Python vì `node` không có trên PATH của phiên này và theo chỉ đạo không cài Python. Claude sẽ chạy các script Python khi review. Chưa kiểm bằng Zod của app.

## 20 mẫu kiểm đọc

| ID | Tiếng Anh | Tiếng Việt |
|---|---|---|
| `hello_hi` | Hello, Mom! | Con chào mẹ! |
| `your_name` | My name is Ben. | Mình tên là Ben. |
| `how_are_you` | I'm fine, thank you. | Mình khỏe, cảm ơn bạn. |
| `how_old` | I'm six. | Mình sáu tuổi. |
| `how_many` | Five pencils. | Năm cây bút chì. |
| `what_color` | It's red. | Nó màu đỏ. |
| `what_shape` | It's a circle. | Đó là hình tròn. |
| `whats_this` | It's a pencil. | Đó là cây bút chì. |
| `may_go_out` | May I go out, Teacher? | Thưa cô, em ra ngoài được không ạ? |
| `touch_head` | Touch your nose, please. | Em chạm vào mũi mình nhé. |
| `whos_this` | This is my mom. | Đây là mẹ mình. |
| `have_kite` | No, I don't. | Không, mình không có. |
| `whats_that` | It's a panda. | Đó là gấu trúc. |
| `what_want` | I want soup, please. | Mình muốn ăn súp ạ. |
| `wearing_hat` | I'm wearing a blue shirt. | Mình đang mặc áo sơ mi màu xanh dương. |
| `where_cat` | It's under the table. | Nó ở dưới bàn. |
| `weather_like` | It's rainy. | Trời mưa. |
| `be_pilot` | I want to be a vet. | Mình muốn làm bác sĩ thú y. |
| `go_school` | I go to school by bus. | Mình đến trường bằng xe buýt. |
| `elephant_mouse` | The elephant is big, but cats are small. | Con voi to, còn những con mèo thì nhỏ. |

## Lệch so với yêu cầu / nợ
- Nếu hiểu `>=90% từ thuộc words.json` là **mọi token phải trùng nguyên văn một mục độc lập**, hiện chỉ đạt 56,0%. Các mẫu bắt buộc trong §2 dùng nhiều từ ngữ pháp không có trong danh sách 500 từ; cách hiểu này không thể được xác nhận đạt mà vẫn giữ câu tự nhiên. Theo cách tính từ vựng học tập mô tả ở trên đạt 92,8%.
- Chưa chạy `npm run validate:data` hay script Python; Claude cần kiểm ở môi trường review.

## Câu hỏi cho Owner/Claude
- Xác nhận quy tắc tính ngưỡng 90%: tính từ vựng học tập như trên, hay yêu cầu bổ sung từ ngữ pháp vào bộ 500 từ / đổi AC?
