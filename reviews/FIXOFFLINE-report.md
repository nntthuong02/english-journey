STATUS: DONE
# FIXOFFLINE — Precache ảnh/font offline, sửa WordImage, sửa race test srs-review — vòng r1 — 2026-12-06

## Đã làm
1. **PWA offline precache (`vite.config.ts`)**:
   - Thêm cấu hình `workbox` cho `VitePWA`:
     - `globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}']` để precache toàn bộ bundle, icon, ảnh `public/img/` (`.webp`, `.png`, `.svg`) và font (`@fontsource` `.woff`/`.woff2`).
     - `maximumFileSizeToCacheInBytes: 4 * 1024 * 1024` (4 MiB, đủ cho ảnh lớn nhất trong `public/img` là `1,440,933` bytes và bundle JS `1,617.74 kB`).
   - Sau build: `dist/sw.js` precache **571 entries**, tổng dung lượng **17,798.97 KiB (~17.38 MiB)**. Đã kiểm tra `dist/sw.js` có chứa `img/words/apple.webp` và `img/ui/arrow_right.png`.
2. **`WordImage` (`src/components/WordImage.tsx`)**:
   - Thay `hasError` + `useEffect([src])` bằng theo dõi `prevSrc` và `failedSrc` ngay trong render để xoá lỗi tức thì khi đổi thẻ/đổi `src`, tránh kẹt placeholder khi quay lại thẻ cũ hoặc chuyển thẻ.
   - Thêm listener sự kiện `online` trên `window` để tự reset `failedSrc`, giúp ảnh tải lại ngay khi có mạng trở lại mà không cần reload.
   - Bổ sung unit test `src/components/WordImage.test.tsx` (2 test cases).
3. **E2E `tests/e2e/wire1.spec.ts:237` (`/practice/srs-review`)**:
   - **Kết luận nguyên nhân: do test (`tests/e2e/wire1.spec.ts`), không phải lỗi tự chấm của app.**
   - Khi tái hiện lỗi ở lần chạy song song 10 worker (`error-context.md`), màn hình `/practice/srs-review?mode=review` đang hiển thị đúng `L2 · Fill one letter` với từ `boy` (`b _ y`, lựa chọn `i, a, u, o`), nhưng test dùng vòng lặp brute-force `choiceBtns.nth(c).click()` rồi kiểm tra `await page.getByText('Great job!').isVisible()` (không auto-wait) và không chờ màn `"Đang tải bài ôn tập..."` kết thúc trước khi đọc bài, đồng thời không hỗ trợ `L3`/`L4`/`L7`.
   - Đã sửa `tests/e2e/wire1.spec.ts` để chờ hết `"Đang tải bài ôn tập..."`, đọc đúng loại bài và điền đúng đáp án theo `reviewWordObj` cho cả `L1`, `L2`–`L4`, `L7`, giữ nguyên assertion `await expect(page.getByText('Great job!')).toBeVisible()`.

## File thay đổi / tạo mới
- `vite.config.ts` — thêm `workbox.globPatterns` và `workbox.maximumFileSizeToCacheInBytes`.
- `src/components/WordImage.tsx` — sửa quản lý `failedSrc`/`prevSrc` và lắng nghe sự kiện `online`.
- `src/components/WordImage.test.tsx` — tạo mới unit test kiểm tra phục hồi lỗi ảnh khi quay lại thẻ và khi `online`.
- `tests/e2e/wire1.spec.ts` — sửa đoạn giải bài ở `/practice/srs-review` để chờ load xong và chọn đúng đáp án theo từng dạng bài.
- `reviews/FIXOFFLINE-report.md` — báo cáo task FIXOFFLINE.
- `HANDOFF.md` — thêm dòng nhật ký mới nhất.

## Bằng chứng
- `npm run lint`: PASS (exit 0)
- `npm run test`: PASS — 29 files, 164/164 tests passed
- `npm run build`: PASS — `validate:data` (24 topics, 500 words, 68 sentence patterns) + `tsc --noEmit` + `vite build` (`precache 571 entries (17798.97 KiB)`)
- Kiểm tra `dist/sw.js`: chứa `img/words/apple.webp` (`True`) và `img/ui/arrow_right.png` (`True`)
- `npm run e2e` (lần 1/2): PASS — 34/34 Playwright tests passed
- `npm run e2e` (lần 2/2): PASS — 34/34 Playwright tests passed (25.6s)

## Lệch so với yêu cầu / nợ
- Không có. Không commit/push, giữ nguyên các thay đổi FIXCHECK chưa commit.

## Câu hỏi cho Owner/Claude
- Không có.
