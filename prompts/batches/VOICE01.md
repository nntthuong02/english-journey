# VOICE01 (Antigravity) — Listen and pick hiện từ tiếng Anh + chọn giọng đọc

```text
Bạn là ANTIGRAVITY (đọc AGENTS.md và prompts/ANTIGRAVITY_DEV.md). Task VOICE01. Thư mục G:\Workspace\html\English.
Đọc: src/features/S04/PracticeScreen.tsx, src/practice/ (generators, types), src/audio/player.ts, src/features/S11/ParentSettingsScreen.tsx, src/db/types.ts (ProfileSettings), src/app/studySessionHelpers.ts.
Giữ thay đổi chưa commit, không commit/push, không xoá file người khác. Không sửa data/, docs/, design/, prompts/, tools/.
Yêu cầu Owner: (1) bài "Listen and pick" (L1) phải hiển thị từ tiếng Anh ra; (2) thêm phần chọn giọng nói.

VIỆC
1. L1 Listen and pick (S04): mỗi lựa chọn tranh hiển thị kèm CHỮ tiếng Anh bên dưới tranh (cỡ chữ lớn, font Andika), để bé vừa nghe vừa nhìn mặt chữ (mục tiêu app là nhớ mặt chữ). Kiểm tra cả bài nghe-chọn tương tự ở IOE Q1 (src/ioe) và L7/S05 nếu chỉ hiện tranh mà không hiện chữ: hỏi lại bằng cách ghi vào report, chỉ sửa S04 L1 + nơi giống hệt nó. Không để lộ đáp án trước khi bé nghe: chữ nằm trên cả 3–4 lựa chọn, không chỉ đáp án đúng. Sau khi chọn đúng/sai vẫn hiện như cũ.
2. Chọn giọng đọc: thêm vào Cài đặt (S11, thẻ "Giọng đọc", đặt gần mục tốc độ đọc) một danh sách giọng tiếng Anh lấy từ speechSynthesis.getVoices() (lọc lang bắt đầu bằng "en"; hiện tên giọng + vùng, ví dụ en-US, en-GB; nạp lại khi sự kiện voiceschanged; trình duyệt chưa có giọng nào thì báo "Máy này chưa có giọng đọc tiếng Anh"). Nút "Nghe thử" đọc câu "Hello! I like apples." bằng giọng đang chọn. Lưu lựa chọn theo từng hồ sơ bé trong settings (voiceURI, có migration/giá trị mặc định = tự động như cũ), đồng bộ cùng hồ sơ lên Firestore (thêm vào merge nếu settings đã đồng bộ, kiểm tra src/cloud/merge.ts). Mọi chỗ đọc bằng TTS (player.ts) dùng giọng đã chọn nếu còn tồn tại, không có thì dùng mặc định. Giữ tốc độ chậm/thường như hiện tại (đang chỉnh về 0.5 ở task SLOW05, không đổi lại).
3. Giữ nhãn dưới icon, responsive, chữ to. Không chụp 4 kích thước: chỉ 1280 và 390 cho S04 L1 và thẻ giọng đọc ở S11.
4. Test: unit cho resolve voice (có/không/mất giọng), schema settings, L1 hiện chữ. e2e: chỉ test liên quan (không chạy toàn bộ). npm run lint, test, build qua.
Ghi reviews/VOICE01-report.md (dòng 1 `STATUS: DONE|BLOCKED|STOPPED`) và 1 dòng HANDOFF.md.
```
