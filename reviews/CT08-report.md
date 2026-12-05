STATUS: DONE
# CT08 — Show & Tell và sửa dữ liệu nội dung — vòng r1 — 2026-12-06

## Đã làm
- Viết lại ba câu gợi ý có lựa chọn riêng cho từng chủ đề trong 20 chủ đề Show & Tell của `docs/02_CURRICULUM.md` §7; giữ cấu trúc `frame`/`level1` của `docs/06_DATA_SCHEMA.md` §8. Sửa câu giới thiệu chủ đề thú cưng để không còn biến `{thing}` thiếu nguồn.
- Bỏ UTF-8 BOM ở cả 30 truyện và thêm hai câu hỏi nội dung riêng cho mỗi truyện: tổng 3 câu/truyện, với câu hỏi tiếng Việt có dấu và đáp án trải các vị trí.
- Sửa tiếng Việt mojibake trong năm file IOE được chỉ định; riêng q9 và q11 trộn lựa chọn và cập nhật `answer` tương ứng. Năm cụm bị hỏng dở dang được sửa theo nghĩa từ gốc: ruồi nhà, lạc đà, quả chà là, ấm trà, bài tập về nhà.

## File thay đổi / tạo mới
- `data/show-and-tell.json` — 20 chủ đề, mỗi chủ đề 3 câu gợi ý.
- `data/stories/*.json` — 30 truyện, bỏ BOM và đủ 3 câu quiz/truyện.
- `data/words-ioe.json`, `data/ioe/questions/q5.json`, `q9.json`, `q10.json`, `q11.json` — sửa tiếng Việt; q9 và q11 đổi vị trí đáp án.
- `reviews/CT08-report.md` — báo cáo và 20 mẫu bên dưới.
- `HANDOFF.md` — thêm một dòng nhật ký, giữ nguyên hai dòng WRITER.

## Bằng chứng
- PowerShell/.NET đọc strict UTF-8 và `ConvertFrom-Json` toàn bộ `data/`: **82 JSON hợp lệ, 0 BOM, 0 file có `Ã`, `áº`, `á»`, `Ä‘`**.
- Kiểm tra cấu trúc: **30 truyện đều có 3 quiz**; mỗi quiz có 3 lựa chọn, `answer` trong 0–2, loại who/what/where/how và `qVi` không rỗng. **20 Show & Tell đều có 3 câu `level1`** và mọi placeholder có danh sách `choices` tương ứng. Không có lỗi cấu trúc trong phép kiểm này.
- q9: 60 câu, vị trí đáp án đúng 0/1/2/3 lần lượt **15/15/15/15**. q11: 60 câu, cũng **15/15/15/15**.
- **NOT RUN:** Python validator của Claude — môi trường này không chạy Python theo yêu cầu Owner. **NOT RUN:** kiểm tra bằng Node — lệnh `node` không có trong PATH. **NOT RUN:** test/build app — task chỉ sửa dữ liệu; để Claude chạy script Python khi review.
- Không có Figma hay ảnh xuất vì task không yêu cầu.

## 20 mẫu nội dung Show & Tell
Các ví dụ dưới đây chọn một phương án có thật từ từng chủ đề; tên trong lời mở đầu do bé tự điền.

1. **Myself:** “I am six years old. Today I feel happy. I like to draw after school.”
2. **My family:** “This is my grandma. We like to read together. I love my family because they help me.”
3. **My pet:** “My pet is a rabbit. It is white. I feed my pet every day.”
4. **My favorite toy:** “My favorite toy is a kite. It is blue. I play with it in the park.”
5. **My school bag:** “My school bag is green. Inside it I have a ruler. I carry it to school.”
6. **My favorite food:** “My favorite food is noodles. I eat it with my family. It tastes delicious.”
7. **My room:** “There is a lamp in my room. I keep my book near the bed. I like to read in my room.”
8. **The weather today:** “Today it is rainy. I can see rain outside. I will wear my boots.”
9. **My best friend:** “My best friend is in my class. We like to draw together. My friend helps me when I feel sad.”
10. **My day:** “In the morning I wash my face. At school I read. At night I brush my teeth.”
11. **My clothes:** “Today I am wearing a shirt. It is yellow. My shoes are black.”
12. **My breakfast:** “For breakfast I eat eggs. I drink milk. Breakfast gives me energy to play.”
13. **My favorite game:** “My favorite game is hide-and-seek. I play it with my friends. My favorite part is hiding.”
14. **My dream job:** “I want to be a vet. I want to help animals. I want to be kind at my job.”
15. **My holiday:** “On my holiday I went to the beach. I saw a boat there. My favorite thing was being with my family.”
16. **My favorite story:** “My favorite story is about a rabbit. The character tries to help a friend. I like the end best.”
17. **My favorite animal:** “My favorite animal is the elephant. It is big. It can swim.”
18. **My favorite color:** “My favorite color is purple. I can see it on a flower. I like it because it looks pretty.”
19. **My school:** “At school I see my teacher. In class I like to count. At recess we play.”
20. **My town:** “In my town there is a library. I go there with my dad. My favorite place is the library.”

## Lệch so với yêu cầu / nợ
- Script Python và test/build chưa chạy trong môi trường này; Claude cần chạy khi review. Không có thay đổi trong `src/` hoặc `docs/`.
- Thư mục hiện tại không có metadata `.git` khả dụng (`git status` báo “not a git repository”), nên không thể trích git diff; không có commit nào được tạo.

## Câu hỏi cho Owner/Claude
- Không có quyết định sản phẩm mới cần Owner chốt. Claude vui lòng chạy validator Python khi review.
