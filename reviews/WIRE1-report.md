STATUS: DONE
# WIRE1 — Nối logic MVP S00–S12 & sửa review UI07/UI08 — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** `src/app/{Providers.tsx,AppLayout.tsx,learningProgress.ts,studySessionHelpers.ts,studySessionHelpers.test.ts,studyTimer.ts,studyTimer.test.ts}`, `src/components/{Flashcard.module.css,PictureCard.module.css,LetterTile.module.css,VirtualKeyboard.module.css}`, `src/practice/generators.ts`, `src/features/shared/{LessonHeader.module.css,ParentHeader.tsx}`, `src/features/S00/ProfileSelectScreen.tsx`, `src/features/S02/TopicScreen.module.css`, `src/features/S03/{FlashcardScreen.tsx,FlashcardScreen.module.css,S03toS07.test.tsx}`, `src/features/S04/{PracticeScreen.tsx,PracticeScreen.module.css}`, `src/features/S05/{MatchScreen.tsx,MatchScreen.module.css}`, `src/features/S06/{SessionDoneScreen.tsx,SessionDoneScreen.module.css}`, `src/features/S07/{ReviewScreen.tsx,ReviewScreen.module.css}`, `src/features/S08/{StickersScreen.tsx,StickersScreen.module.css,S08toS12.test.tsx}`, `src/features/S09/ParentGateScreen.tsx`, `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx`, `src/features/S12/{BreakReminderOverlay.tsx,BreakReminderOverlay.module.css}`, `tests/e2e/{ui07.spec.ts,ui08.spec.ts,wire1.spec.ts}`, `HANDOFF.md`, `reviews/WIRE1-report.md`.
- **Đối chiếu & ranh giới:** `AGENTS.md`, `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`, `reviews/UI07-claude-review-r1.md`, `reviews/UI08-claude-review-r1.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thêm thư viện mới.

## Đã làm
1. **Sửa theo review UI07 (`reviews/UI07-claude-review-r1.md`) cho S03–S07 (và S08–S12):**
   - Áp nền trời biển (`sea_sky.png` + gradient `#0ea6d2` → `#0b8db8`) đồng bộ với S00–S02 cho S03, S04, S05, S06, S07; dùng `.cardShell` trắng bo tròn lớn lấp đầy chiều cao khung `1280×800`.
   - Phóng to thành phần chính: `Flashcard` (`490×530px`, hình mặt trước `300px`, mặt sau `112px`), `PictureCard` (`212×212px`), ảnh gợi ý `.miniPicture` ở L2/L3/L4 (`176×176px`), `LetterTile` (`76×92px`), phím `VirtualKeyboard` (`>=68×68px` cho L7), ô nối hình S05 (`152×130px`), thẻ phần thưởng S06 (`176px`), thẻ từ ôn S07 (`132×120px`), chữ phụ `>=18px`, nút hành động `>=64px` (và nâng cỡ tab/nhãn trên S08, S12).
   - Ẩn thanh chuyển cấp `L1–L7` (S04) và `L5–L6` (S05) khỏi người dùng thường; chỉ hiện khi có `?state=` hoặc `?dev=1`.
2. **Sửa theo review UI08 (`reviews/UI08-claude-review-r1.md`) & đồng bộ nguồn hồ sơ:**
   - Bỏ fallback `'Bin'` trong `ParentHeader.tsx`, `ParentOverviewScreen.tsx` (S10) và `ParentSettingsScreen.tsx` (S11). Khi chưa có hồ sơ (`0/3`), header hiển thị `Chưa có hồ sơ` đồng nhất với `Hồ sơ bé (0/3)` từ `useProfileStore`.
   - Giới hạn tối đa 3 hồ sơ bé trên thiết bị ở S00 (`ProfileSelectScreen.tsx`) khớp với S11 và `docs/01_PRD.md` (F01).
3. **Nối logic luồng học MVP S00–S12 (`src/app/`, `src/db/`, `src/srs/`, `src/practice/`, `src/audio/`):**
   - **Âm thanh & mở khoá iOS:** Gọi `setupIOSAudioUnlock()` trong `Providers.tsx`; toàn bộ phát âm S03–S07 & S10 tôn trọng `profile.settings.voiceRate` (`normal` 0.85x / `slow` 0.6x) qua Web Speech API dự phòng khi chưa có mp3; phát câu khen `"Great job!"` khi trả lời đúng.
   - **S03 Flashcards:** Khi lật/qua thẻ, gọi `introduceFromFlashcard` đưa từ vào hộp 1 SRS (`progressRepo`); lưu bản ghi âm giọng đọc `Blob` vào `recordingsRepo` (kể cả khi chạm ngưỡng 30s `onAutoStop`) và nạp lại bản ghi đã lưu theo từ; hoàn thành bộ thẻ lưu `SessionRecord` (`flashcard`, 1 sao).
   - **S04 L1–L4/L7 & S05 L5/L6:** Nối `buildPracticeSession` cho chế độ ôn tập SRS (`?mode=review`), trộn tối đa 5 từ đến hạn vào bài chủ đề (`selectDueReviews` + `pickLevelForWord`), truyền `letterErrors` vào generator ẩn chữ; cập nhật `applyLeitnerReview` cho từng câu (chống đếm trùng khi thử lại, lưu `letterErrors`); sửa lỗi `generateL1` không cắt cụt đáp án đúng (`generateL1(..., 3)`) và tránh chọn 2 thẻ trùng nghĩa tiếng Việt khi có đủ lựa chọn khác nghĩa (`src/practice/generators.ts`).
   - **S06, S07, S08 & lộ trình S02:** Hoàn thành bài luyện/nối lưu `SessionRecord` với sao (`summarizeSession`) và cấp sticker đảo (`rewardsRepo.grant`); tách riêng phiên `review` để không cộng nhầm sticker đảo; trong `computeTopicStations` bỏ qua trạm GĐ2 chưa mở (`story`, `to: null`) khi chọn trạm `today` để `Review` mở được sau khi xong `Match`.
   - **S09–S12 & Giới hạn thời gian học:** Ngẫu nhiên hoá phép tính cổng phụ huynh S09 (giữ cố định cho `?state=default|wrong`); thêm nút xoá bản ghi âm ở S10; tạo `src/app/studyTimer.ts` theo dõi thời gian học hàng ngày theo `profileId + ngày` trên các route của bé, tự mở `BreakReminderOverlay` (S12) khi đạt `dailyLimitMin` và snooze khi bé bấm `"Đã nghỉ xong, học tiếp"`, đồng thời xoá timer khi xoá hồ sơ/xoá toàn bộ dữ liệu ở S11.

## File thay đổi / tạo mới
- `src/app/studySessionHelpers.ts`, `src/app/studySessionHelpers.test.ts` — helper nối SRS, phiên học, thưởng sticker & `voiceRate` + unit test.
- `src/app/studyTimer.ts`, `src/app/studyTimer.test.ts` — bộ đếm giới hạn thời gian học mỗi ngày & snooze S12 + unit test.
- `src/app/Providers.tsx`, `src/app/AppLayout.tsx`, `src/app/learningProgress.ts` — mở khoá audio iOS, tự động hiện nhắc nghỉ S12 khi hết giờ, mở trạm `Review` sau `Match`.
- `src/components/{Flashcard.module.css,PictureCard.module.css,LetterTile.module.css,VirtualKeyboard.module.css}` — phóng to kích thước đạt chuẩn `docs/04` §8 & UI07.
- `src/practice/generators.ts` — tránh tạo 2 lựa chọn L1 trùng nghĩa tiếng Việt khi pool có đủ lựa chọn khác nghĩa.
- `src/features/shared/{LessonHeader.module.css,ParentHeader.tsx}` — chữ phụ `>=18px` và đồng bộ hiển thị khi chưa có hồ sơ.
- `src/features/S00/ProfileSelectScreen.tsx`, `src/features/S02/TopicScreen.module.css` — giới hạn 3 hồ sơ và chữ phụ 18px.
- `src/features/S03/{FlashcardScreen.tsx,FlashcardScreen.module.css,S03toS07.test.tsx}` — nối SRS, lưu ghi âm Dexie, lưu phiên học, nền trời biển & flashcard lớn.
- `src/features/S04/{PracticeScreen.tsx,PracticeScreen.module.css}`, `src/features/S05/{MatchScreen.tsx,MatchScreen.module.css}` — ẩn thanh chuyển cấp, nền trời biển, ảnh/nút lớn, nối SRS & session.
- `src/features/S06/{SessionDoneScreen.tsx,SessionDoneScreen.module.css}`, `src/features/S07/{ReviewScreen.tsx,ReviewScreen.module.css}` — nền trời biển, hiển thị đúng sao/chế độ review, lưới S07 cân đối.
- `src/features/S08/{StickersScreen.tsx,StickersScreen.module.css,S08toS12.test.tsx}` — chỉ tính sticker đảo từ `rewards` / `match`, tăng cỡ chữ/nút.
- `src/features/S09/ParentGateScreen.tsx`, `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx`, `src/features/S12/{BreakReminderOverlay.tsx,BreakReminderOverlay.module.css}` — phép tính ngẫu nhiên, đồng bộ tên/số liệu, xoá bản ghi & timer, S12 nhận thời gian thực.
- `tests/e2e/{ui07.spec.ts,ui08.spec.ts,wire1.spec.ts}` — kiểm tra kích thước/ẩn thanh cấp độ/nền trời biển và E2E trọn luồng MVP S00→S12.
- `reviews/screens/UI07/*.png` — cập nhật ảnh chụp S03–S07 sau sửa UI07.
- `HANDOFF.md`, `reviews/WIRE1-report.md` — nhật ký & báo cáo WIRE1.

## Bằng chứng
- `npm run lint`: `eslint .` — exit 0 (0 errors, 0 warnings).
- `npm run test`: `Test Files  28 passed (28) | Tests  153 passed (153)` (gồm `studyTimer.test.ts`, `studySessionHelpers.test.ts`, `S03toS07.test.tsx`, `S08toS12.test.tsx` đều pass).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `tsc --noEmit` pass · `✓ 326 modules transformed` · `PWA v2.0.0 mode generateSW precache 6 entries (1756.49 KiB)`.
- `npm run e2e`: `29 passed (32.6s)` (toàn bộ `components.spec.ts`, `flow.spec.ts`, `ui07.spec.ts`, `ui08.spec.ts`, `ui13.spec.ts`, `ui19.spec.ts`, `ui23.spec.ts`, `ui29.spec.ts` và `wire1.spec.ts` kiểm trọn luồng S00→S12, ghi âm mock Blob, SRS review, xuất/xoá/nhập JSON, nhắc nghỉ tự động).
- Đã mở kiểm tra trực tiếp ảnh chụp sau sửa trong `reviews/screens/UI07/` (`S03-front`, `S04-L1-default`, `S04-L2-wrong`, `S04-L7-default`, `S05-L5-matched`, `S06-complete`, `S07-due` ở `1280x800`) và `reviews/screens/UI08/S11-default-1280x800.png`: nền trời biển đồng nhất, không có thanh chuyển cấp khi dùng bình thường, kích thước thẻ/ảnh/phím đạt yêu cầu và header S11 đồng nhất `Chưa có hồ sơ` với `Hồ sơ bé (0/3)`.

## Lệch so với yêu cầu / nợ
- Chưa có file mp3 thật trong `public/audio/`; toàn bộ âm thanh đang chạy qua Web Speech API dự phòng theo đúng cấu hình dev/fallback.
- Trong luồng S02 (`TopicScreen`), trạm `Story time` (GĐ2) chưa nối ở batch WIRE1 nên vẫn ở trạng thái khoá chờ GĐ2 (`WIRE2`), trong khi trạm `Review` (S07) được mở tiếp ngay sau `Match pairs`.
- Thư viện sử dụng: không cài thêm thư viện mới.

## Câu hỏi cho Owner/Claude
- Không có.
