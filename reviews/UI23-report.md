STATUS: DONE
# UI23 — Màn S23–S28 (IOE Hub, Luyện 11 dạng, Thi thử, Báo cáo, Sổ lỗi, Luyện chuột & phím) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/assets/placeholder/{IoeArtSvg.tsx,index.ts}` — bộ SVG phong cách đảo nhiệt đới, nét viền navy `#1F2A44` (cúp IOE khoá/mở, đồng hồ đếm ngược, sách đọc hiểu Q10, sổ lỗi sai, icon kỹ năng & đồ vật kéo thả).
  - `src/features/shared/{ioeHelpers.ts,IoeQuestionView.tsx,IoeQuestionView.module.css}` — component dùng chung hiển thị đủ 11 dạng Q1–Q11 (tái dùng cho S24, S25, S27), helper `decodeVietnameseText` xử lý hiển thị tiếng Việt, metadata kỹ năng và lưu báo cáo phiên thi.
  - `src/features/S23/{IoeHubScreen.tsx,IoeHubScreen.module.css,S23toS28.test.tsx}` — S23 IOE Hub (`/ioe`) & bộ test S23–S28.
  - `src/features/S24/{IoePracticeScreen.tsx,IoePracticeScreen.module.css}` — S24 Luyện 11 dạng Q1–Q11 (`/ioe/practice`).
  - `src/features/S25/{IoeExamScreen.tsx,IoeExamScreen.module.css}` — S25 Thi thử IOE có giờ 3 cấp (`/ioe/exam`, `/ioe/exam/:id`).
  - `src/features/S26/{IoeResultScreen.tsx,IoeResultScreen.module.css}` — S26 Báo cáo thi thử IOE (`/ioe/exam/:id/result`).
  - `src/features/S27/{IoeMistakesScreen.tsx,IoeMistakesScreen.module.css}` — S27 Sổ lỗi sai (`/ioe/mistakes`).
  - `src/features/S28/{IoeKeyboardScreen.tsx,IoeKeyboardScreen.module.css}` — S28 Luyện chuột & bàn phím (`/ioe/keyboard`).
  - `src/app/router.tsx` — nối route `/ioe`, `/ioe/practice`, `/ioe/exam`, `/ioe/exam/:id`, `/ioe/exam/:id/result`, `/ioe/mistakes`, `/ioe/keyboard`.
  - `tests/e2e/ui23.spec.ts`, `reviews/screens/UI23/*.png` — Playwright E2E ở `1440x900`, `1280x800`, `768x1024`, `390x844` và chụp 46 ảnh viewport (`1280x800` & `390x844`).
  - `HANDOFF.md`, `reviews/UI23-report.md` — nhật ký và báo cáo UI23.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/02_CURRICULUM.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện mới.

## Đã làm
1. **Minh hoạ SVG & tái dùng dữ liệu/logic IOE:**
   - Vẽ bộ SVG đường nét navy `#1F2A44` trong `src/assets/placeholder/IoeArtSvg.tsx` (`IoeTrophySvg`, `IoeClockSvg`, `IoeReadingSvg`, `IoeNotebookSvg`, `IoeSkillIconSvg`, `IoeDragItemSvg`); không dùng emoji hay ô xám trống.
   - Tái dùng `src/ioe/` (`generateIoeQuestion`, `loadStaticIoeQuestions`, `buildIoeExam`, `scoreIoeExam`, `loadIoeExamConfig`, `regenerateMistakeQuestion`, `selectDueMistakes`, `applyMistakeReview`) và dữ liệu thật từ `data/words.json`, `data/ioe/questions/q5,q6,q9,q10,q11.json`, `data/ioe/exam-config.json`.
   - Ảnh từ vựng tự nhận qua `getWordImageSrc()` + `WordImage` (tự động dùng `/img/words/<id>.webp` khi có file, hiển thị ô giữ chỗ gọn khi chưa có ảnh).
2. **S23 — IOE Hub (`/ioe`):**
   - Hỗ trợ đủ 3 state (`?state=locked|unlocked|progress`): màn khoá `<70%` từ cơ bản kèm thanh tiến độ + nút về bản đồ & nút xem thử khu IOE; màn mở khoá gồm 4 thẻ chức năng chính (`Luyện 11 dạng`, `Thi thử có giờ`, `Sổ lỗi sai`, `Luyện chuột & phím`) và bảng tiến độ 11 dạng `Q1–Q11` bấm vào luyện trực tiếp.
3. **S24 — Luyện theo dạng (`/ioe/practice`):**
   - Hỗ trợ đủ 11 dạng `Q1–Q11` (`?type=Q1..Q11`) và trạng thái `?state=default|correct|wrong`: Q1 nghe chọn tranh, Q2 nghe điền chữ, Q3 nhìn tranh điền chữ, Q4 xếp chữ cái, Q5 xếp từ thành câu, Q6 trắc nghiệm A/B/C/D, Q7 chọn từ khác loại, Q8 nối từ–tranh có đường nối SVG, Q9 nhìn tranh điền câu, Q10 đọc đoạn ngắn, Q11 chọn câu đúng; hiển thị `FeedbackToast` và giải thích tiếng Việt.
4. **S25 — Thi thử IOE (`/ioe/exam/:id`):**
   - Hỗ trợ 3 cấp đề từ `exam-config.json` (Cấp 1: 20 câu/15:00, Cấp 2: 25 câu/20:00, Cấp 3: 30 câu/25:00), bảng chọn số câu, đồng hồ đếm ngược SVG, chuyển câu trước/tiếp, modal xác nhận nộp bài (`?state=submit`) và modal hết giờ (`?state=timeout`).
5. **S26 — Báo cáo thi thử (`/ioe/exam/:id/result`):**
   - Hỗ trợ điểm thật vừa nộp từ S25 hoặc dữ liệu mẫu `?state=good|needs-work`: điểm số & phần trăm, biểu đồ `Chart` theo dạng câu `Q1–Q11`, danh sách **5 kỹ năng cần luyện thêm** kèm nút nhảy thẳng sang dạng câu tương ứng, và 3 nút hành động (`Ôn sổ lỗi`, `Luyện dạng yếu ngay`, `Thi lại đề khác`).
6. **S27 — Sổ lỗi sai (`/ioe/mistakes`):**
   - Hỗ trợ `?state=has-mistakes|empty`: danh sách câu lỗi đến hẹn 1 ngày / 3 ngày, tái sinh câu hỏi qua `regenerateMistakeQuestion()` để đổi tranh và thứ tự đáp án; trạng thái trống sạch kèm `IoeNotebookSvg` và `Mascot`.
7. **S28 — Luyện chuột & bàn phím (`/ioe/keyboard`):**
   - Hỗ trợ 3 bài tập (`?state=drag|type|speaker`): kéo thả Pointer Events (+ chạm chọn thay thế) ghép 4 đồ vật vào giỏ tiếng Anh; gõ từ bằng bàn phím thật `keydown` hoặc `VirtualKeyboard` QWERTY ảo có gợi ý phím kế tiếp; bấm nút loa thường / rùa chậm rồi chọn tranh đúng.
8. **Kiểm tra ảnh chụp & sửa lỗi UI:**
   - Mở xem trực tiếp các ảnh chụp `1280x800` và `390x844` trong `reviews/screens/UI23/`:
     - Phát hiện `S24-Q9` lúc đầu cao `818px` vượt khung `800px` -> thu gọn `.staticImg` xuống `152px` và padding dọc `cardShell` của `S24`/`S28` để tất cả 23 ảnh `1280x800` vừa khít `scrollHeight <= 800`.
     - Phát hiện nút `"Câu tiếp theo"` ở `S24-Q11-1280x800.png` bị dính 1-frame CSS background transition khi `useEffect` đổi từ nút `secondary` sang `primary` -> khởi tạo `feedback` đồng bộ từ `paramFeedback` và gắn `key` riêng cho từng `Button`.
     - Phát hiện 2 ký tự emoji loa/rùa trong câu dẫn S28 (`S28-speaker-1280x800.png`) -> thay bằng chữ tiếng Việt thuần theo đúng quy tắc không dùng emoji.
     - Thu gọn nhẹ badge `.unlockedTag` trên mobile `390px` ở `S23` để hiển thị trên 1 dòng gọn gàng.

## File thay đổi / tạo mới
- `src/assets/placeholder/{IoeArtSvg.tsx,index.ts}` — bộ SVG minh hoạ cho S23–S28.
- `src/features/shared/{ioeHelpers.ts,IoeQuestionView.tsx,IoeQuestionView.module.css}` — renderer 11 dạng câu IOE dùng chung và helper tiếng Việt/kỹ năng.
- `src/features/S23/{IoeHubScreen.tsx,IoeHubScreen.module.css,S23toS28.test.tsx}` — S23 IOE Hub và bộ test S23–S28.
- `src/features/S24/{IoePracticeScreen.tsx,IoePracticeScreen.module.css}` — S24 Luyện 11 dạng IOE.
- `src/features/S25/{IoeExamScreen.tsx,IoeExamScreen.module.css}` — S25 Thi thử có giờ.
- `src/features/S26/{IoeResultScreen.tsx,IoeResultScreen.module.css}` — S26 Báo cáo thi thử.
- `src/features/S27/{IoeMistakesScreen.tsx,IoeMistakesScreen.module.css}` — S27 Sổ lỗi sai.
- `src/features/S28/{IoeKeyboardScreen.tsx,IoeKeyboardScreen.module.css}` — S28 Luyện chuột & bàn phím.
- `src/app/router.tsx` — bổ sung route S23–S28.
- `tests/e2e/ui23.spec.ts` — E2E kiểm tra luồng tương tác, font, overflow trên `1440x900`, `1280x800`, `768x1024`, `390x844` và chụp 46 ảnh vào `reviews/screens/UI23/`.
- `reviews/screens/UI23/*.png` — 46 ảnh viewport `1280x800` & `390x844` cho S23–S28.
- `HANDOFF.md`, `reviews/UI23-report.md` — nhật ký và báo cáo UI23.

## Bằng chứng
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings).
- `npm run test`: `Test Files  25 passed (25) | Tests  140 passed (140)` (gồm 6 test trong `src/features/S23/S23toS28.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `tsc --noEmit` exit 0 · `✓ 308 modules transformed` · `✓ built in 1.51s` · `PWA v2.0.0 mode generateSW precache 6 entries (1633.61 KiB)`.
- `npm run e2e`: `25 passed (18.0s)` (`components.spec.ts` 4, `flow.spec.ts` 4, `ui07.spec.ts` 3, `ui08.spec.ts` 4, `ui13.spec.ts` 4, `ui19.spec.ts` 3, `ui23.spec.ts` 3 — kiểm tra `1440x900`, `1280x800`, `768x1024`, `390x844` không tràn ngang, cả 23 state chụp tại `1280x800` đều có `scrollHeight <= 800`, nạp đủ font Andika/Baloo 2/Nunito, mọi thẻ `<img>` tải hợp lệ).
- Đã mở xem trực tiếp ảnh chụp sau khi sửa trong `reviews/screens/UI23/`: `S23-locked`, `S23-unlocked` (1280×800 & 390×844), `S24-Q1`, `S24-Q2`, `S24-Q5`, `S24-Q6`, `S24-Q7`, `S24-Q8`, `S24-Q9`, `S24-Q10`, `S24-Q11`, `S25-exam`, `S25-timeout`, `S26-result-good`, `S27-mistakes`, `S28-drag`, `S28-type`, `S28-speaker` hiển thị rõ nét, cân đối, không chồng chữ, không tràn ngang.

## Lệch so với yêu cầu / nợ
- Theo chỉ đạo D-019 (đợt này tập trung giao diện, logic nối sau), việc ghi kết quả thi thử vào `ioeResultsRepo`, lưu lịch sử lỗi sai từ S24/S25 vào `mistakesRepo` và cập nhật trạng thái xử lý lỗi thật trong IndexedDB sẽ nối hoàn chỉnh ở batch `WIRE`.
- Dữ liệu tĩnh hiện tại trong `data/ioe/questions/q5.json`, `q9.json`, `q10.json`, `q11.json` và `data/words-ioe.json` (thuộc phạm vi `data/` không được phép sửa ở task này) có một số chuỗi tiếng Việt bị double-encoded UTF-8 (mojibake, ví dụ `"CÃ¢u há» i..."`). Ở tầng UI (`src/features/shared/ioeHelpers.ts`), đã tạm bổ sung `decodeVietnameseText()` để hiển thị tiếng Việt có dấu chuẩn xác cho bé trên màn hình, chưa sửa file nguồn trong `data/`.
- `data/words-ioe.json` chưa được nạp vào `loadWords()` ở `src/content/loaders.ts` (hiện `validate:data` và `loadWords()` đọc 500 từ trong `data/words.json`); sẽ hợp nhất thêm 300 từ IOE ở batch nối logic/dữ liệu khi `data/words-ioe.json` được rà sửa encoding.

## Câu hỏi cho Owner/Claude
- Nhờ Claude/Codex kiểm tra lại encoding UTF-8 cho `data/ioe/questions/{q5,q9,q10,q11}.json` và `data/words-ioe.json` để file JSON gốc đúng tiếng Việt có dấu trước khi hợp nhất ở giai đoạn `WIRE`.
