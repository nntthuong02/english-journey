STATUS: BLOCKED
# CT01 — Dữ liệu 500 từ cơ bản — vòng r1 — 2026-12-05

## Đã làm
- Tạo 24 chủ đề và 500 mục từ theo đúng thứ tự docs/02_CURRICULUM.md §1; mã màu lấy từ design/tokens.json.
- Điền IPA Mỹ dự thảo, cách chia âm tiết, phonicsFocus, nghĩa tiếng Việt, câu ví dụ song ngữ, image hint, audio path và confusables.
- Thêm validator tools/check_words.py kiểm tra số lượng, ID, schema, thứ tự nguồn, topic, confusables, câu ví dụ và image.kind.

## File thay đổi / tạo mới
- data/topics.json — 24 chủ đề.
- data/words.json — 500 mục từ.
- tools/check_words.py — validator CT01 mới; không sửa tool có sẵn.
- reviews/CT01-report.md — báo cáo này.
- HANDOFF.md — một dòng nhật ký CT01, không đổi dòng writer.

## Bằng chứng
- py -I tools/check_words.py: NOT RUN — shell báo “py : The term 'py' is not recognized” (exit code 1). Bộ cài Python có sẵn được thử cài vào thư mục tạm nhưng trả exit code 5; không tạo được runtime.
- Kiểm tra độc lập bằng JavaScript đọc lại JSON từ đĩa (đây không phải output của check_words.py):

~~~text
PASS counts: 24 topics, 500 words
PASS unique IDs: 500
PASS curriculum word order: 500/500
PASS confusable references
PASS example length ≤7
PASS image hints 8–20 words
PASS colors match design/tokens.json
t01: 20
t02: 20
t03: 12
t04: 10
t05: 25
t06: 20
t07: 20
t08: 15
t09: 20
t10: 25
t11: 25
t12: 30
t13: 25
t14: 20
t15: 30
t16: 12
t17: 12
t18: 15
t19: 15
t20: 20
t21: 30
t22: 25
t23: 30
t24: 24
image.kind: object=327, scene=149, none=24
~~~

- 20 mục lấy bằng Fisher–Yates với seed 20261205; Claude soát nội dung:

| # | word | ipa | vi | example.en | example.vi |
|---:|---|---|---|---|---|
| 20 | student | /ˈstudənt/ | học sinh | I am a student. | Mình là học sinh. |
| 50 | white | /waɪt/ | màu trắng | I see white. | Mình thấy màu trắng. |
| 54 | square | /skwɛr/ | hình vuông | I see a square. | Mình thấy hình vuông. |
| 63 | pen | /pɛn/ | bút mực | This is my pen. | Đây là bút mực của mình. |
| 74 | scissors | /ˈsɪzərz/ | cái kéo | These are my scissors. | Đây là cái kéo của mình. |
| 84 | pencil case | /ˈpɛnsəl keɪs/ | hộp bút | This is my pencil case. | Đây là hộp bút của mình. |
| 107 | sing | /sɪŋ/ | hát | Sing, please. | Làm ơn hát. |
| 120 | finger | /ˈfɪŋɡər/ | ngón tay | Touch your finger. | Chạm vào ngón tay của bạn. |
| 122 | knee | /ni/ | đầu gối | Touch your knee. | Chạm vào đầu gối của bạn. |
| 195 | bear | /bɛr/ | gấu | I see a bear. | Mình thấy gấu. |
| 199 | snake | /sneɪk/ | rắn | I see a snake. | Mình thấy rắn. |
| 212 | zoo | /zu/ | vườn thú | I see a zoo. | Mình thấy vườn thú. |
| 253 | strawberry | /ˈstrɔˌbɛri/ | dâu tây | I eat a strawberry. | Mình ăn dâu tây. |
| 288 | house | /haʊs/ | ngôi nhà | This is my house. | Đây là ngôi nhà của mình. |
| 294 | bathroom | /ˈbæθˌrum/ | phòng tắm | This is my bathroom. | Đây là phòng tắm của mình. |
| 350 | singer | /ˈsɪŋər/ | ca sĩ | I see a singer. | Mình thấy ca sĩ. |
| 374 | market | /ˈmɑrkət/ | chợ | I see a market. | Mình thấy chợ. |
| 401 | watch TV | /wɑtʃ ˌtiˈvi/ | xem ti vi | I watch TV every day. | Mình xem ti vi mỗi ngày. |
| 437 | badminton | /ˈbædˌmɪntən/ | cầu lông | I like badminton. | Mình thích cầu lông. |
| 441 | play the piano | /pleɪ ðə piˈænoʊ/ | chơi đàn piano | I can play the piano. | Mình có thể chơi đàn piano. |

## Lệch so với yêu cầu / nợ
- Chưa chạy được đúng lệnh py -I tools/check_words.py, nên chưa có output của script để dán. Khi máy có Python launcher, chạy lệnh này trước review tiếp.
- IPA là bản soạn theo phát âm Mỹ; chưa đối chiếu riêng từng mục với Cambridge/Merriam-Webster do nguồn từ điển không truy cập hàng loạt được trong phiên này. Cần soát từ điển trước khi coi dữ liệu là hoàn tất.
- Chưa tạo ảnh hoặc audio; các đường dẫn trong JSON là vị trí asset dự kiến theo schema.

## Câu hỏi cho Owner/Claude
- Nhờ Claude chạy py -I tools/check_words.py ở môi trường có Python và soát IPA Mỹ (ưu tiên từ nhiều âm tiết/cụm từ); sau đó mới chuyển CT01 sang DONE.
