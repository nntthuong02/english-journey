# 11 — Trạng thái dự án (cập nhật tối 05/12/2026)

Đã dừng theo Owner ("mai làm tiếp"). Không có việc nền hay lịch hẹn. **Chưa có git.**

## 1. Đã làm
| Phần | Kết quả |
|---|---|
| Tài liệu | docs/01–10, 12 (Firebase); DECISIONS D-001…D-021; HANDOFF |
| Công cụ (tools/) | sprite_slicer.py, make_sheet_jobs.py, make_vocab_prompts.py, check_words.py, xem_ui.bat |
| Thiết kế Figma | file KkhlR6CjkTi9HAT4SZOLpQ: component, S00–S02; DS03 dở; DS04–DS08 dừng (D-019) |
| Logic | dữ liệu/Dexie, SRS, sinh bài, audio, IOE, video (FE01–04, FE18, FE21A) |
| Giao diện | đủ S00–S33 (FE05, FE06, FE06R2, UI07–UI29), hình thiếu vẽ SVG |
| Nối logic | WIRE1–3: phiên học, tiến độ, sao, phụ huynh, truyện, game, IOE, luyện nói |
| Yêu cầu Owner | web responsive (D-018); nhãn dưới icon; mở khoá mọi bài (D-021) |
| Nội dung | 500 từ, 68 mẫu câu, 40 hội thoại, 30 truyện, 300 từ IOE, 360 câu IOE |
| Ảnh | icon UI, đảo t01–t08 (t09–t24 SVG), mascot; **86 ảnh từ vựng** (512px) |

Kiểm cuối: lint, test, build, **e2e 34/34** qua.

## 2. Mức độ đã review
Claude review chủ yếu bằng ảnh chụp 1280x800. **Chưa:** đọc code, xem kỹ mobile, bấm thử toàn app, thử trên thiết bị thật. WIRE1–3 dựa vào báo cáo và test tự động. Ảnh đợt IMG02 chưa soát mắt. IPA mới kiểm mẫu; câu IOE chưa kiểm đúng sai từng câu.

## 3. Còn lại
1. Ảnh: còn 82/98 tấm. Chạy `bash runs/img_queue.sh` (bỏ qua tấm đã có; Codex mở hạn mức sau 02:30 ngày 06/12). Không chạy lại make_vocab_prompts.py.
2. CT08 (Codex, `runs/CT08-prompt.txt`): Show & Tell; truyện đủ 3 câu quiz, bỏ BOM; **P0 tiếng Việt hỏng mã hoá** trong words-ioe.json và q5/q9/q10/q11; trộn vị trí đáp án.
3. FB01: đăng nhập Google + đồng bộ (docs/12), chờ Owner tạo project Firebase và `.env.local`.
4. File audio thật (chờ chọn TTS); video thật data/videos.json (CT07); tranh truyện thật; ảnh gói IOE.
5. Gom lỗi Owner thấy khi dùng thử, giao agy một đợt.
6. QA trên tablet/điện thoại.

## 4. Cách làm tiếp
- Xem web: bấm đúp `tools/xem_ui.bat`.
- Nhắn Claude "làm tiếp".
- Giao agy: việc nhỏ dùng `--model gemini-4-hydrogen-medium`, hạn chế chụp ảnh để đỡ tốn hạn mức; e2e phải tắt giọng đọc.
- Máy từng thiếu RAM làm việc nền bị tắt: đóng bớt Android Studio/Chrome.

## 5. Chờ Owner
git init; nhà cung cấp TTS; bộ SGK; lịch thi IOE; duyệt D-001, 003, 004, 006–012.
