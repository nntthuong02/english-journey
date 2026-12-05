STATUS: DONE
# WIRE3 — Nối logic IOE S23–S28, Luyện nói S29–S33, sửa review UI23/UI29 & nhãn S01/top bar — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - **Sửa nhãn S01 & thanh trên (Owner):** `src/components/{AudioButton.tsx,AudioButton.module.css,TopBarKid.tsx,TopBarKid.module.css}`, `src/features/shared/{LessonHeader.tsx,LessonHeader.module.css}`, `src/features/S01/{MapScreen.tsx,MapScreen.module.css}`, `src/features/S02/TopicScreen.tsx`, `src/features/S09/ParentGateScreen.tsx`, `src/features/S25/{IoeExamScreen.tsx,IoeExamScreen.module.css}`.
  - **Bảo vệ `/parent/*` & S31 trống mặc định (UI29 P1):** `src/app/{parentGate.ts,ParentGateGuard.tsx,router.tsx,AppLayout.tsx}`, `src/features/S09/ParentGateScreen.tsx`, `src/features/S30/VideoLibraryScreen.tsx`, `src/features/S31/ParentAddVideoScreen.tsx`.
  - **Sửa encoding mojibake, nạp 300 từ IOE & xáo trộn đáp án:** `src/content/{textEncoding.ts,index.ts,loaders.ts,content.test.ts}`, `src/ioe/{types.ts,exam.ts,adaptive.ts}`, `src/features/shared/ioeHelpers.ts`.
  - **Sửa UI23 S24 Q5 & Q9:** `src/components/WordImage.tsx`, `src/assets/placeholder/{IoeQ9ArtSvg.tsx,index.ts}`, `src/ioe/generators/index.ts`, `src/features/shared/{IoeQuestionView.tsx,IoeQuestionView.module.css}`.
  - **Nối logic IOE S23–S28:** `src/app/ioeState.ts`, `src/db/repositories/mistakes.ts`, `src/features/S11/ParentSettingsScreen.tsx`, `src/features/S23/IoeHubScreen.tsx`, `src/features/S24/{IoePracticeScreen.tsx,IoePracticeScreen.module.css}`, `src/features/S25/IoeExamScreen.tsx`, `src/features/S26/IoeResultScreen.tsx`, `src/features/S27/IoeMistakesScreen.tsx`, `src/features/S28/IoeKeyboardScreen.tsx`, `src/features/S23/S23toS28.test.tsx`.
  - **Nối logic Luyện nói S29–S33 & xử lý rỗng:** `src/features/shared/speakingHelpers.ts`, `src/features/S29/ShadowingScreen.tsx`, `src/features/S30/VideoLibraryScreen.tsx`, `src/features/S32/{ShowAndTellScreen.tsx,ShowAndTellScreen.module.css}`, `src/features/S33/StageScreen.tsx`, `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S29/S29toS33.test.tsx`.
  - **Khắc phục race async khi chạy song song & bổ sung E2E:** `src/features/S04/PracticeScreen.tsx`, `src/features/S21/MissionsScreen.tsx`, `src/features/S19/S19toS22.test.tsx`, `src/features/S08/S08toS12.test.tsx`, `tests/e2e/{ui08.spec.ts,ui23.spec.ts,ui29.spec.ts,wire1.spec.ts,wire2.spec.ts,wire3.spec.ts}`.
  - **Báo cáo & nhật ký:** `reviews/WIRE3-report.md`, `HANDOFF.md`.
- **Đối chiếu & ranh giới:** Tuân thủ `AGENTS.md`, `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thêm thư viện mới.

## Đã làm
1. **Nhãn tiếng Việt dưới icon trên S01 và các thanh điều hướng trên cùng (Owner):**
   - Bổ sung prop `label?: string` (`14px`) cho `AudioButton` và gắn nhãn `Hướng dẫn` trên `TopBarKid`, `LessonHeader`, S02 `TopicScreen`, S09 `ParentGateScreen`, S25 `IoeExamScreen`; gắn nhãn `Sticker`, `Phụ huynh` dưới các nút icon trên `TopBarKid` và `Quay lại` trên `LessonHeader`, `IoeExamScreen`.
   - Hiển thị đầy đủ 11 nhãn ngắn `14px` ngay dưới icon lối tắt trên `MapScreen` (`Hội thoại`, `Đọc truyện`, `Phonics`, `Trò chơi`, `Quanh em`, `Thú cưng`, `IOE`, `Video`, `Tập nói`, `Sân khấu`, `Tất cả`), co lưới 11/6/4 cột trên 1440/1280/768/390 không cắt chữ, không tràn ngang, và 8 đảo đầu trên 1280×800 vẫn nằm trên thanh CTA đáy.
2. **Bảo vệ toàn bộ `/parent/*` và bỏ giá trị mẫu trên S31 (UI29 P1):**
   - Tạo `src/app/parentGate.ts` và `src/app/ParentGateGuard.tsx` dùng `sessionStorage` (`kiddo_parent_gate_unlocked`); bọc các route `parent`, `parent/settings`, `parent/videos/new` trong `router.tsx`; tự động khoá lại qua `AppLayout` khi rời `/parent*`.
   - Điều hướng nút thêm video từ menu S01 và S30 qua `/parent/gate?next=...`; S09 giải xong phép tính chuyển đúng đích `next` an toàn.
   - Bỏ hoàn toàn `dQw4w9WgXcQ` và tiêu đề/kênh/mốc thời gian dựng sẵn ở S31 `ParentAddVideoScreen.tsx` (khởi tạo form rỗng).
3. **Sửa lỗi mã hoá UTF-8 mojibake, nạp 300 từ IOE & xáo trộn đáp án:**
   - Thêm `decodeUtf8Mojibake` (`src/content/textEncoding.ts`), tích hợp trong `loaders.ts`, bổ sung `loadIoeWords()` (300 từ từ `data/words-ioe.json`) và `loadAllWords()` (800 từ).
   - `toStaticIoeWrapper(q, shuffleSeed)` xáo trộn tất cả lựa chọn (MCQ/Q2/Q6/Q8/Q9) theo seed xác định và cập nhật chỉ số `answer`, dùng thống nhất cho `exam.ts`, `adaptive.ts` và S24.
4. **Sửa UI23 trên S24 Q5 & Q9:**
   - Q9 hiển thị minh hoạ vector theo đúng từ đích của câu qua `IoeQ9PictureSvg` (`src/assets/placeholder/IoeQ9ArtSvg.tsx`) + `WordImage` (`fallbackVisual`) kèm chú thích tiếng Việt thay vì chuỗi mã chủ đề thô (`t10`).
   - Q5 cho phép bé chạm từng thẻ từ để xếp thành câu theo thứ tự (`Hoàn tác`, `Xếp lại`), kiểm tra qua `checkIoeAnswer` (`src/ioe/generators/index.ts`), và phát audio câu mẫu khi đúng.
5. **Nối logic IOE S23–S28 (`data/ioe`, `db`, `ioe`, Web Speech fallback):**
   - Lưu sliding window tối đa 200 lượt làm IOE theo hồ sơ trong `src/app/ioeState.ts` (dọn sạch khi xoá hồ sơ/dữ liệu tại S11).
   - **S23:** Mở khoá & hiển thị tiến độ thích ứng qua `resolveAdaptiveLevel`, gộp kết quả thi (`ioeResultsRepo`) + luyện tập (`ioeAttempts`), đọc đúng số lỗi chưa ôn từ `mistakesRepo`.
   - **S24:** Thêm chế độ `Thích ứng (10)` dùng `selectAdaptiveRound` và 11 dạng Q1–Q11 dùng 800 từ + xáo trộn đáp án, ghi lỗi vào `mistakesRepo.recordWrong`, ghi phiên + thăng cấp khi đủ điều kiện, tôn trọng `voiceRate`.
   - **S25–S26:** Thi thử đếm ngược với nguồn từ 800 từ, lưu `ioeResultsRepo`, `mistakesRepo`, `ioeState` và `sessionsRepo` khi nộp bài/hết giờ; S26 tự nạp lại kết quả từ Dexie khi reload.
   - **S27–S28:** S27 nối lịch 1/3 ngày của `mistakesRepo` (hỗ trợ `Ôn sớm` cho lỗi chưa tới hạn), đánh dấu `resolved` và thưởng +1 sao khi ôn hết; S28 xáo trộn đáp án phần nghe, tôn trọng `voiceRate`, thưởng +1 sao vào `sessionsRepo`.
6. **Nối logic Luyện nói S29–S33 & xử lý rỗng:**
   - **S29:** Nối trạng thái rỗng/ngoại tuyến (`isOffline()`), `createYouTubePlayer` + `createShadowingController` (fallback sang `VideoStageSvg` nếu iframe lỗi/test môi trường), lưu bản ghi `shadow` vào `recordingsRepo` + phiên vào `sessionsRepo`, so sánh phát lại clip ghi âm qua `createBrowserClipPlayer()`.
   - **S30:** Tính sao đạt được từng video từ Dexie `sessions` + `recordings`; hiển thị ghi chú rõ ràng khi chưa có `data/videos.json`.
   - **S32:** Xử lý rỗng an toàn khi `data/show-and-tell.json` trống (`resolveShowAndTell` trả `null`), sửa dọn dẹp timer khi unmount, phát lại bản ghi qua `createBrowserClipPlayer()`, lưu `showtell` vào `recordingsRepo` và `sessionsRepo`.
   - **S33 & S10:** S33 nạp danh sách ghi âm thật từ Dexie (`recordingsRepo`), cho phép phát & xoá ghi âm thật, hiển thị trạng thái rỗng khi hồ sơ chưa có bản ghi; S10 phân giải tiêu đề thân thiện cho `shadow` và `showtell`.
7. **Sửa race condition async ở `PracticeScreen` & `MissionsScreen`:**
   - `PracticeScreen` chờ `progressLoaded` xong ở chế độ `mode=review` trước khi render câu hỏi (tránh loé khung `t05 L1` tạm), và `wire1.spec.ts` chờ nút `Check` trước khi kiểm tra dạng câu SRS.
   - `MissionsScreen` chờ ghi Dexie (`missionsRepo` / `sessionsRepo`) xong mới đổi `flowState` UI, tránh reload làm mất ghi nhận.

## File thay đổi / tạo mới
- `src/components/{AudioButton.tsx,AudioButton.module.css,TopBarKid.tsx,TopBarKid.module.css,WordImage.tsx}` — nhãn nút icon và `fallbackVisual` cho `WordImage`.
- `src/features/shared/{LessonHeader.tsx,LessonHeader.module.css,ioeHelpers.ts,IoeQuestionView.tsx,IoeQuestionView.module.css,speakingHelpers.ts}` — nhãn quay lại/loa, Q5 xếp từ & Q9 tranh từ, xáo trộn đáp án IOE, xử lý rỗng speaking.
- `src/assets/placeholder/{IoeQ9ArtSvg.tsx,index.ts}` — minh hoạ vector theo slug từ cho Q9.
- `src/app/{parentGate.ts,ParentGateGuard.tsx,router.tsx,AppLayout.tsx,ioeState.ts}` — khoá/mở `/parent/*` và lưu `ioeAttempts` theo hồ sơ.
- `src/content/{textEncoding.ts,index.ts,loaders.ts,content.test.ts}` — sửa mojibake UTF-8 và nạp 300 từ `data/words-ioe.json`.
- `src/ioe/{types.ts,exam.ts,adaptive.ts,generators/index.ts}` — xáo trộn phương án và chấm đáp án xếp từ Q5.
- `src/db/repositories/mistakes.ts` — thêm `save` phục vụ ôn sớm/đồng bộ.
- `src/features/S01/{MapScreen.tsx,MapScreen.module.css}`, `src/features/S02/TopicScreen.tsx`, `src/features/S09/ParentGateScreen.tsx`, `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx` — nhãn lối tắt/top bar, chuyển hướng qua gate, hiển thị & dọn dữ liệu speaking/IOE.
- `src/features/S23/{IoeHubScreen.tsx,S23toS28.test.tsx}`, `src/features/S24/{IoePracticeScreen.tsx,IoePracticeScreen.module.css}`, `src/features/S25/{IoeExamScreen.tsx,IoeExamScreen.module.css}`, `src/features/S26/IoeResultScreen.tsx`, `src/features/S27/IoeMistakesScreen.tsx`, `src/features/S28/IoeKeyboardScreen.tsx` — nối toàn bộ IOE S23–S28 + test tích hợp.
- `src/features/S29/{ShadowingScreen.tsx,S29toS33.test.tsx}`, `src/features/S30/VideoLibraryScreen.tsx`, `src/features/S31/ParentAddVideoScreen.tsx`, `src/features/S32/{ShowAndTellScreen.tsx,ShowAndTellScreen.module.css}`, `src/features/S33/StageScreen.tsx` — nối S29–S33 + S31 form rỗng + test tích hợp.
- `src/features/S04/PracticeScreen.tsx`, `src/features/S21/MissionsScreen.tsx`, `src/features/S08/S08toS12.test.tsx`, `src/features/S19/S19toS22.test.tsx` — sửa race async khi chạy test song song & cập nhật test gate.
- `tests/e2e/{ui08.spec.ts,ui23.spec.ts,ui29.spec.ts,wire1.spec.ts,wire2.spec.ts,wire3.spec.ts}` & `reviews/screens/WIRE3/*.png` — cập nhật E2E theo hành vi mới và bổ sung E2E `wire3.spec.ts`.
- `reviews/WIRE3-report.md`, `HANDOFF.md` — báo cáo và nhật ký công việc.

## Bằng chứng
- `npm run lint`: `> eslint .` — exit 0 (0 errors, 0 warnings).
- `npm run test`: `Test Files  28 passed (28) | Tests  161 passed (161)` (gồm test mojibake & `words-ioe.json` trong `content.test.ts`, gate ở `S08toS12.test.tsx`, `S23toS28.test.tsx`, `S29toS33.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `tsc --noEmit` pass · `✓ 332 modules transformed` · `PWA v2.0.0 mode generateSW precache 6 entries (1827.96 KiB)`.
- `npm run e2e`: `33 passed (32.2s)` trên tất cả 10 file spec (`components`, `flow`, `ui07`, `ui08`, `ui13`, `ui19`, `ui23`, `ui29`, `wire1`, `wire2`, `wire3`).
- Ảnh chụp kiểm chứng trực quan: `reviews/screens/WIRE3/S01-labels-{1440x900,1280x800,390x844}.png`, `reviews/screens/UI23/S24-Q5-1280x800.png`, `reviews/screens/UI23/S24-Q9-1280x800.png`, `reviews/screens/UI29/S31-paste-1280x800.png`.

## Lệch so với yêu cầu / nợ
- Chưa có file âm thanh thật trong `public/audio/` và chưa có `data/videos.json`; ứng dụng tự động dùng Web Speech API (`en-US` / `vi-VN`) dự phòng cho audio và dữ liệu rỗng / video phụ huynh tự thêm cho kho video.
- Trong môi trường JSDOM khi chạy Vitest có 1 cảnh báo vô hại từ jsdom (`Error: Not implemented: navigation (except hash changes)`) ở nút xuất file `URL`, không ảnh hưởng kết quả pass của test.
- Thư viện sử dụng: không cài thêm thư viện mới (chỉ giữ nguyên cấu hình dự án).

## Câu hỏi cho Owner/Claude
- Không có.
