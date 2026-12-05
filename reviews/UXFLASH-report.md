STATUS: DONE
# UXFLASH — Gợi ý nghĩa tiếng Việt & hiện từ tiếng Anh khi lật ở màn Flashcard (S03) — vòng r1 — 2026-12-06
## Đã làm
- Thêm slot `extraRight` vào `LessonHeader` (`src/features/shared/LessonHeader.tsx`, `LessonHeader.module.css`) để đặt công tắc ở thanh trên cùng của màn S03.
- Thêm công tắc `"Gợi ý tiếng Việt"` (`role="switch"`, `aria-checked`, mặc định BẬT, kích thước chạm >= 48px trên desktop / >= 44px trên mobile, bật/tắt bằng chuột hoặc phím Space/Enter) và lưu lựa chọn vào `localStorage` (`kiddo_flashcard_vi_hint`) để nhớ sau khi tải lại trang.
- Ở cột phải của `FlashcardScreen`, phía trên khối `"Tap the card to flip"`:
  - Hiển thị nghĩa tiếng Việt (`currentWord.vi`) chữ to, rõ (`38px`/`44px` desktop, `30px`/`36px` mobile).
  - Chừa sẵn chỗ cố định (`.hintWordEnSlot`) ngay dưới nghĩa tiếng Việt để bố cục không nhảy khi lật thẻ; chỉ hiển thị từ tiếng Anh (`currentWord.word`) khi đã lật thẻ (`stage !== 'front'`), ẩn đi khi lật lại mặt hình hoặc chuyển sang thẻ khác.
  - Khi tắt công tắc `"Gợi ý tiếng Việt"`, ẩn toàn bộ phần gợi ý tiếng Việt và từ tiếng Anh ở cột phải.
- Đặt `min-height: 480px` và `justify-content: flex-start` cho `.sidePanel` ở desktop (reset về `auto` ở `<= 767px`) để cột phải giữ vững vị trí khi lật thẻ và vừa gọn khung `1280x800` cũng như màn hẹp `390px`.
- Bổ sung unit test trong `src/features/S03/S03toS07.test.tsx` (mặc định bật, lật hiện tiếng Anh, lật lại/sang thẻ khác ẩn, tắt công tắc thì ẩn, nhớ lựa chọn sau reload/remount) và E2E `tests/e2e/uxflash.spec.ts`.

## File thay đổi / tạo mới
- `src/features/shared/LessonHeader.tsx` — thêm prop `extraRight?: ReactNode`
- `src/features/shared/LessonHeader.module.css` — thêm `flex-wrap: wrap` cho `.right` ở mobile
- `src/features/S03/FlashcardScreen.tsx` — công tắc `"Gợi ý tiếng Việt"`, lưu `localStorage` (`kiddo_flashcard_vi_hint`), hiển thị `currentWord.vi` và `currentWord.word` theo trạng thái lật
- `src/features/S03/FlashcardScreen.module.css` — style công tắc switch, khối gợi ý, slot chừa sẵn chỗ chống nhảy bố cục và responsive `<= 767px`
- `src/features/S03/S03toS07.test.tsx` — thêm unit test kiểm tra gợi ý tiếng Việt, lật thẻ và lưu lựa chọn
- `tests/e2e/uxflash.spec.ts` — E2E kiểm tra 1280x800, 390x844, không nhảy bố cục, keyboard switch, reload persistence và chụp 2 ảnh
- `reviews/UXFLASH-report.md` — báo cáo hoàn thành UXFLASH
- `HANDOFF.md` — cập nhật 1 dòng nhật ký UXFLASH

## Bằng chứng
- `npm run lint`: PASS
- `npm test`: PASS — 29 files, 165/165 tests
- `npm run build`: PASS (`validate:data`: 24 topics, 500 words, 68 sentence patterns; `tsc --noEmit` + `vite build`, PWA precache 571 entries)
- `npm run e2e`: PASS — 35/35 tests (bao gồm `uxflash.spec.ts` và `ui07.spec.ts`)
- Ảnh chụp (2 ảnh):
  - `reviews/screens/UXFLASH/flashcard-hint-on.png`
  - `reviews/screens/UXFLASH/flashcard-flipped.png`

## Lệch so với yêu cầu / nợ
- Không.

## Câu hỏi cho Owner/Claude
- Không.
