STATUS: DONE
# CT05 — Gói IOE đợt 1 — vòng r1 — 2026-12-05

## Đã làm
- Hoàn thiện gói 300 từ IOE đã soạn từ lượt trước; giữ nguyên ID và nội dung đã có. Đối chiếu với 500 từ core: không trùng mặt chữ hoặc ID trong gói IOE.
- Giữ 240 câu Q5, Q9, Q10, Q11 đã có; viết thêm 60 câu Q6 với ngữ cảnh, lựa chọn và giải thích tiếng Việt riêng cho từng câu. Tổng đợt 1: 300 câu, 60 câu mỗi dạng.
- Thêm cấu hình đề IOE ba cấp: 20/25/30 câu, 900/1200/1500 giây, phân bổ trọng số cho đủ Q1–Q11.

## File thay đổi / tạo mới
- `data/words-ioe.json` — 300 mục từ IOE đã có từ lượt trước, được kiểm tra và giữ lại.
- `data/ioe/questions/q5.json`, `q9.json`, `q10.json`, `q11.json` — 240 câu đã có từ lượt trước, được kiểm tra và giữ lại.
- `data/ioe/questions/q6.json` — 60 câu trắc nghiệm mới.
- `data/ioe/exam-config.json` — cấu hình ba cấp đề.
- `reviews/CT05-report.md` — báo cáo và 20 mẫu.
- `HANDOFF.md` — thêm một dòng nhật ký CT05; hai dòng WRITER giữ nguyên theo yêu cầu Owner.

## Bằng chứng
- PowerShell `ConvertFrom-Json` đọc được cả 300 từ IOE, 500 từ core, 5 tệp câu hỏi và cấu hình đề.
- Kiểm tra PowerShell: 300 từ IOE; không trùng ID hoặc mặt chữ nội bộ; không trùng mặt chữ với 500 từ core; `pack: ioe` và câu ví dụ Anh/Việt đều có.
- Kiểm tra PowerShell: 300 câu, Q5/Q6/Q9/Q10/Q11 mỗi dạng 60 câu; không trùng ID; mỗi câu có ít nhất 2 lựa chọn khác nhau, chỉ số đáp án hợp lệ, có giải thích tiếng Việt.
- Kiểm tra PowerShell: trọng số từng cấp của `exam-config.json` cộng bằng 1.
- NOT RUN: `node`, `npm run validate:data`, build và test ứng dụng; lệnh `node` không có trên PATH của môi trường này. NOT RUN: script Python theo yêu cầu Owner; Claude sẽ chạy khi review. Không có kho Git tại thư mục hiện tại nên không kiểm được `git status`.
- Không ghi Figma; không có ảnh chụp hoặc PNG export cho task nội dung này.

## 20 mẫu nội dung

### 10 từ IOE
1. `twenty_one` — twenty-one — hai mươi mốt.
2. `eighth` — eighth — thứ tám.
3. `calendar` — calendar — lịch.
4. `flamingo` — flamingo — hồng hạc.
5. `smoothie` — smoothie — sinh tố.
6. `closet` — closet — tủ quần áo.
7. `homework` — homework — bài tập về nhà.
8. `gardening` — gardening — việc làm vườn.
9. `dangerous` — dangerous — nguy hiểm.
10. `stir` — stir — khuấy.

### 10 câu hỏi
11. `q5_0001` — Sắp xếp “your / What / name / is / ?” → “What is your name?”
12. `q5_0002` — Sắp xếp “am / I / Lily / .” → “I am Lily.”
13. `q6_0001` — “My name ___ Mai.” → “is” (My name là số ít).
14. `q6_0010` — “It is ___ oval.” → “an” (oval bắt đầu bằng âm nguyên âm).
15. `q6_0023` — “Two ___ are sleeping.” → “cats” (danh từ số nhiều).
16. `q6_0041` — “I go to school ___ bus.” → “by” (by bus).
17. `q9_0001` — Tranh con bò; “The ___ says moo.” → “cow”.
18. `q9_0002` — Tranh con thỏ; “The ___ has long ears.” → “rabbit”.
19. `q10_0002` — Ben có hai bóng đỏ và một bóng xanh; hỏi tổng số → “Three.”
20. `q11_0001` — Chọn câu đúng → “I am Lily.”

## Lệch so với yêu cầu / nợ
- Chưa chạy validator Zod, build/test hoặc script Python vì môi trường không có lệnh Node/Python. Claude cần chạy các bước này khi review.
- Chưa xác minh file ảnh/âm thanh được tham chiếu trong dữ liệu; đây là nội dung và đường dẫn dự kiến cho asset pipeline.

## Câu hỏi cho Owner/Claude
- Không có quyết định sản phẩm, style hoặc kiến trúc mới cần chốt.
