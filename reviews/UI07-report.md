STATUS: DONE
# UI07 — Màn S03–S07 (Flashcard, L1–L4/L7, Bài nối L5/L6, Kết thúc phiên, Ôn tập) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** `src/assets/placeholder/{StickerBadgeSvg.tsx,index.ts}`, `src/features/shared/{LessonHeader.tsx,LessonHeader.module.css}`, `src/features/S03/{FlashcardScreen.tsx,FlashcardScreen.module.css,S03toS07.test.tsx}`, `src/features/S04/{PracticeScreen.tsx,PracticeScreen.module.css}`, `src/features/S05/{MatchScreen.tsx,MatchScreen.module.css}`, `src/features/S06/{SessionDoneScreen.tsx,SessionDoneScreen.module.css}`, `src/features/S07/{ReviewScreen.tsx,ReviewScreen.module.css}`, `src/components/{Flashcard.tsx,Flashcard.module.css}`, `src/app/{learningProgress.ts,router.test.tsx}`, `tests/e2e/ui07.spec.ts`, `reviews/screens/UI07/*.png`, `HANDOFF.md`, `reviews/UI07-report.md`.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `design/exports/DS02`, `design/exports/DS03/S03–S07`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`.
- **Kiểm tra test `src/ioe/exam.test.ts`:** Đã xác nhận dòng `expect(loadIoeExamConfig().source).toBe('file');` đã được sửa sẵn trong file hiện có (pass 114/114 trước khi code UI07).

## Đã làm
1. **Thành phần dùng chung & SVG placeholder:**
   - Tạo `src/assets/placeholder/StickerBadgeSvg.tsx` vẽ sticker đảo nhiệt đới bằng SVG path viền navy (`#1F2A44`), màu tươi, nhận `topicId` & `accentColor`, dùng cho S06.
   - Thêm `getWordImageSrc(word)` trong `src/app/learningProgress.ts` tự động đọc `/img/words/<file>.webp` (khi Owner bổ sung ảnh mới sẽ tự hiển thị, chưa có thì `WordImage` giữ ô chỗ gọn).
   - Tạo `src/features/shared/LessonHeader.tsx` dùng chung cho S03–S07 (nút quay lại `/img/ui/arrow_right.png`, tiêu đề + phụ đề Việt, `ProgressBar`, `AudioButton` hướng dẫn tiếng Việt), responsive desktop/tablet/mobile.
   - Bổ sung prop tùy chọn `showBackImage` (mặc định `false`) cho `Flashcard` để mặt sau hiển thị hình minh hoạ nhỏ khớp `S03-Back-Tablet.png` mà không phá vỡ test component cũ.
2. **S03 — Flashcard (`/topic/:topicId/cards`):**
   - Đủ 6 state theo `docs/03` qua thao tác thật và `?state=front|back|slow|recording|playback|done`.
   - Hỗ trợ phát âm bình thường, phát âm chậm (`mode="slow"`), ghi âm (`createAudioRecorder`, xử lý từ chối mic thân thiện không chặn bài), nghe lại so sánh, chuyển thẻ trong bộ từ thật của chủ đề (`t05` mặc định 25 từ), và màn kết thúc bộ thẻ (`Great job!` + `RewardModal` sao + nút `Practice`).
3. **S04 — Bài điền/xếp chữ L1–L4, L7 (`/practice/:sessionId`):**
   - Dùng trực tiếp `generateL1`, `generateL2`, `generateL3`, `generateL4`, `generateL7` và `checkExerciseAnswer` từ `src/practice/`.
   - Đủ state `default`, `correct`, `wrong` (gợi ý tiếng Anh/Việt), `retry` qua tương tác thật hoặc `?level=L1|L2|L3|L4|L7&state=...`, hỗ trợ cả gõ bàn phím thật và `VirtualKeyboard` ở L7, có thanh chuyển cấp độ nhanh `L1–L7`.
4. **S05 — Bài nối L5, L6 (`/practice/:sessionId?type=match`):**
   - Dùng `generateL5` (từ ↔ hình) và `generateL6` (nửa từ ↔ hình) với đường nối SVG động có đầu tròn (dragging xanh dương nét đứt, đúng xanh lá, sai đỏ).
   - Hỗ trợ cả chạm-chọn 2 bên và kéo thả Pointer Events (`pointerdown` + ngưỡng `pointermove >= 6px` + `elementFromPoint` khi thả), đủ `?level=L5|L6&state=default|dragging|matched|wrong`.
5. **S06 — Kết thúc phiên (`/practice/:sessionId/done`) & S07 — Ôn tập hôm nay (`/review`):**
   - S06: Header `Lesson complete` 100%, `Great job!`, 2 thẻ viền vàng (`You earned a star!` dùng `/img/ui/star.png` và `A new sticker!` dùng `StickerBadgeSvg`), nút `Map` về `/map`, hỗ trợ `?state=star|complete`.
   - S07: Đọc `progressRepo` qua `selectDueReviews` hoặc `?state=due|empty`. Trạng thái `due` hiện lưới `3×2` (desktop/tablet) / `2×3` (mobile) các từ cần ôn bấm nghe được + nút `Review`; trạng thái `empty` hiện `All caught up!` + `Mascot` `cheer` + nút `Map`.
6. **Kiểm tra responsive & ảnh chụp Playwright:**
   - Chụp 28 ảnh viewport (`fullPage: false`) ở `1280×800` và `390×844` vào `reviews/screens/UI07/`.
   - Tự mở kiểm tra ảnh: tinh chỉnh chiều cao `Flashcard` & padding S03–S07 để toàn bộ phần chính và nút bấm nằm gọn trong khung nhìn `1280×800` (`scrollHeight <= 800`), chỉnh lưới S07 `due` từ `5+1` sang `3×2` cân đối.

## File thay đổi / tạo mới
- `src/assets/placeholder/StickerBadgeSvg.tsx`, `src/assets/placeholder/index.ts` — SVG sticker placeholder viền navy cho S06.
- `src/app/learningProgress.ts` — thêm `getWordImageSrc`.
- `src/components/Flashcard.tsx`, `src/components/Flashcard.module.css` — thêm `showBackImage`, cân chỉnh chiều cao cho khung 1280×800.
- `src/features/shared/LessonHeader.tsx`, `src/features/shared/LessonHeader.module.css` — header dùng chung cho S03–S07.
- `src/features/S03/FlashcardScreen.tsx`, `src/features/S03/FlashcardScreen.module.css` — màn S03 đủ 6 state.
- `src/features/S04/PracticeScreen.tsx`, `src/features/S04/PracticeScreen.module.css` — màn S04 cho L1–L4, L7.
- `src/features/S05/MatchScreen.tsx`, `src/features/S05/MatchScreen.module.css` — màn S05 cho L5, L6.
- `src/features/S06/SessionDoneScreen.tsx`, `src/features/S06/SessionDoneScreen.module.css` — màn S06 kết thúc phiên.
- `src/features/S07/ReviewScreen.tsx`, `src/features/S07/ReviewScreen.module.css` — màn S07 ôn tập SRS.
- `src/app/router.test.tsx`, `src/features/S03/S03toS07.test.tsx` — cập nhật test router và thêm unit/integration test S03–S07.
- `tests/e2e/ui07.spec.ts` — E2E kiểm tra luồng tương tác, font, không tràn ngang/dọc ở 1280×800, chụp 28 ảnh vào `reviews/screens/UI07/`.
- `reviews/screens/UI07/*.png` — 28 ảnh chụp viewport `1280x800` & `390x844`.
- `HANDOFF.md`, `reviews/UI07-report.md` — nhật ký và báo cáo hoàn thành.

## Bằng chứng
- `npx prettier --check` (trên toàn bộ file tạo/sửa): `All matched files use Prettier code style!` (exit 0)
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings)
- `npm run test`: `Test Files  21 passed (21) | Tests  119 passed (119)` (gồm `src/ioe/exam.test.ts` pass và `src/features/S03/S03toS07.test.tsx` 5/5 pass)
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 176 modules transformed` · `✓ built in 1.14s` · `PWA v2.0.0 mode generateSW precache 6 entries (1038.34 KiB)`
- `npm run e2e`: `11 passed (10.7s)` (4 tests `components.spec.ts` + 4 tests `flow.spec.ts` + 3 tests `ui07.spec.ts` tại `1280x800` và `390x844`)
- Đã mở xem trực tiếp các ảnh chụp trong `reviews/screens/UI07/` (`S03-front/back/done`, `S04-L1/L2/L3/L4/L7`, `S05-L5/L6`, `S06-complete`, `S07-due/empty` ở cả `1280x800` và `390x844`): chữ rõ, không chồng chữ, không tràn ngang, các nút chính nằm trọn trong khung nhìn `1280×800`.

## Lệch so với yêu cầu / nợ
- Đợt này tập trung giao diện theo D-019: S03–S07 đã đọc dữ liệu thật từ `data/` và `progressRepo` (S07), nhưng chưa ghi phiên học / cập nhật hộp Leitner mới vào Dexie sau mỗi câu trả lời (sẽ nối ở batch WIRE).
- Trên S04 và S05 có thêm thanh chuyển nhanh cấp độ (`L1–L4, L7` và `L5, L6`) ở góc trên thẻ để chuyển và kiểm tra từng dạng bài thuận tiện.
- Trên S06, thẻ sticker mới dùng SVG placeholder tự vẽ `StickerBadgeSvg` (thay dễ dàng bằng ảnh sticker thật khi có asset).

## Câu hỏi cho Owner/Claude
- Không có.
