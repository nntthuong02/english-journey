# DECISIONS — quyết định dự án

Trạng thái: `ACCEPTED` (Owner đã chốt) · `PROPOSED` (Claude đề xuất, chờ Owner) · `SUPERSEDED`.

| ID | Quyết định | Trạng thái |
|---|---|---|
| D-001 | Sản phẩm là **web app/PWA** (chạy trên trình duyệt, cài lên máy tính bảng, học offline). Chưa làm app native. | PROPOSED |
| D-002 | Stack: **Vite + React + TypeScript**, React Router, Zustand, Dexie (IndexedDB), vite-plugin-pwa, Howler.js, Vitest + Playwright. Chi tiết `docs/07_ARCHITECTURE.md`. | ACCEPTED |
| D-003 | Không có backend ở giai đoạn 1–3. Tiến độ, ghi âm, ảnh bé chụp lưu **trên thiết bị** (IndexedDB). Đồng bộ nhiều máy để giai đoạn sau. | PROPOSED |
| D-004 | Thiết bị chính: **máy tính bảng xoay ngang**, khung thiết kế 1280×800. Thêm khung desktop 1440×900 (thi thử IOE, trang phụ huynh) và mobile 390×844 (trang phụ huynh). | PROPOSED |
| D-005 | Icon và hình đồ vật/từ vựng: **AI tạo theo sprite sheet** rồi cắt bằng `tools/sprite_slicer.py`. Khung, thẻ, nút, đường nối: **vector/path/SVG**. | ACCEPTED |
| D-006 | Tiếng Anh **Mỹ** (color, mom, eraser, pants, fries…), phiên âm IPA Mỹ. | PROPOSED |
| D-007 | Âm thanh: tạo trước file mp3 bằng TTS chất lượng cao (2 tốc độ); dùng Web Speech API chỉ làm dự phòng khi dev. Nhà cung cấp TTS: chờ Owner. | PROPOSED |
| D-008 | Không chấm điểm phát âm tự động. Chỉ ghi âm và nghe lại để so sánh; phụ huynh thả sticker khen. | PROPOSED |
| D-009 | Video bên thứ ba chỉ nhúng bằng YouTube IFrame API (`youtube-nocookie.com`, `rel=0`). Không tải về. | PROPOSED |
| D-010 | Quy trình **DESIGN FIRST**: Figma màn MVP được Owner duyệt (G-UI-MVP) rồi mới code màn đó. Scaffold, data layer và logic không phụ thuộc UI được làm sớm. | PROPOSED |
| D-011 | Font: **Andika** (chữ tiếng Anh cho bé đọc: chữ a, g một tầng, dễ tập đọc, hỗ trợ tiếng Việt), **Baloo 2** (tiêu đề), **Nunito** (UI). Đều là OFL. | PROPOSED |
| D-012 | Chương trình bám nhóm chủ đề phổ biến của SGK Tiếng Anh 1. Thứ tự chủ đề chỉnh theo bộ sách bé đang học khi Owner cho biết. | PROPOSED |
| D-013 | Phong cách **đảo nhiệt đới (ST-A)** theo màn Home vòng 2, file Figma `KkhlR6CjkTi9HAT4SZOLpQ`. Không cần DS01 (3 style board). | ACCEPTED |
| D-014 | Làm **toàn bộ UI (S00–S33) trước**, review và sửa sau. | ACCEPTED |
| D-015 | Agent được chạy lệnh và tải thư viện còn thiếu; `agy` nhận `command(*)` **theo từng phiên** bằng `--settings`, không sửa cài đặt chung. | ACCEPTED |
| D-016 | Giao diện (thiết kế) do **Codex** làm. **Antigravity** hỗ trợ tạo **ảnh từ vựng** bằng sprite sheet (nền trắng phẳng; chưa dùng cho ảnh cần alpha), style `docs/style/VOCAB_STYLE.txt`. | ACCEPTED |
| D-017 | **Owner tự tạo ảnh từ vựng bằng Gemini web**, 5 hình/ảnh, theo `prompts/vocab-images/PROMPTS.md`; làm sau được. Thay phần tạo ảnh từ vựng của D-016. | ACCEPTED |
| D-018 | Đây là **web responsive**. Figma chỉ vẽ một khung **1280×800** mỗi màn; Antigravity làm responsive khi code (docs/04 §8). | ACCEPTED |
| D-019 | **Antigravity làm nốt app**: dựng giao diện trực tiếp bằng code (không chờ Figma), hình thiếu vẽ tạm bằng SVG path, tái dùng icon đã có; xong toàn bộ UI rồi mới nối logic. Dừng DS04–DS08 của Codex. Thay D-010, D-016 phần giao diện còn lại. | ACCEPTED |
| D-020 | **Phụ huynh đăng nhập Google (Firebase)** để lưu và đồng bộ dữ liệu học; không bắt buộc, vẫn học offline; không tải ghi âm, ảnh lên (docs/12). Thay phần "không backend" của D-003. | ACCEPTED |
| D-021 | **Không khoá bài học:** mọi đảo, trạm, dạng bài và mục IOE mở sẵn; chỉ gợi ý thứ tự. Cổng phụ huynh giữ nguyên. | ACCEPTED |
| D-022 | **Video thư viện: lấy phụ đề Anh (và Việt nếu có, nếu thiếu thì dịch máy đánh dấu `viSource:"machine"`)** từ video YouTube kênh chính thức để làm mốc câu `segments`. Owner quyết định không lo bản quyền (dùng cá nhân). Chỉ nhúng video (D-009), không tải video. | ACCEPTED |

## Đang chờ Owner

1. Duyệt D-001 → D-012 (trả lời "duyệt hết" hoặc ghi mục muốn đổi).
2. Bé học SGK bộ nào? Bé thi IOE đến vòng nào, còn bao lâu nữa?
3. Link/file Figma để Codex ghi (hoặc cho phép Codex tạo file mới trong team của Owner).
4. Nhà cung cấp TTS cho âm thanh (đề xuất: Azure Neural TTS hoặc Google Cloud TTS hoặc OpenAI TTS; mỗi bên cần tài khoản/API key của Owner).
5. Có `git init` thư mục dự án không? (Khuyến nghị **có**, để review theo diff và quay lại được khi agent làm hỏng.)
6. Tên app chính thức.
