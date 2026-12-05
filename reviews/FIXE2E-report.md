STATUS: DONE
# FIXE2E — Sửa 2 e2e fail (S05 overflow 1280×800 & UI23 bỏ IOE khoá theo D-021) — vòng r1 — 2026-12-05

## Plan ngắn
- File sửa: `src/features/S05/MatchScreen.module.css`, `src/features/S23/IoeHubScreen.module.css`, `tests/e2e/ui23.spec.ts`.
- Tiêu chí đạt: giữ nguyên cỡ chữ và vùng chạm `>= 64px`, `S05` vừa khung `1280×800` (`scrollHeight <= 800`), bỏ CSS state khoá không còn dùng ở `S23`, cập nhật `tests/e2e/ui23.spec.ts` theo D-021, toàn bộ `lint`, `test`, `build`, `e2e` pass 100%.

## Đã làm
- **S05 (`MatchScreen.module.css`):** Khắc phục lỗi `scrollHeight = 832 > 800` tại `1280×800` (trên màn `/practice/t05-match?topic=t05&type=match&level=L5&state=matched` do thanh chọn dạng bài L1–L7 tiếng Việt khiến tổng chiều cao vượt khung):
  - Giảm khoảng trống thừa trong board desktop: `.pictureTarget` `min-height: 140px -> 116px`, `.pictureInner` `152×130px -> 136×108px`, `.wordPill` `min-height: 84px -> 76px`, `.leftCol/.rightCol` `gap: var(--space-12) -> var(--space-8)`, `.cardShell` `min-height: 580px -> 540px` & padding ngang `48px -> 40px`, `.footerBar` `min-height: 68px -> 64px`.
  - Không thu nhỏ cỡ chữ (`32px` ở `.wordPill`, `--text-title` ở tiêu đề) và mọi vùng chạm giữ `>= 64px`. Không nới assertion trong `tests/e2e/ui07.spec.ts`.
- **S23 & `tests/e2e/ui23.spec.ts` (theo D-021):**
  - Xoá các class CSS của màn khoá không còn dùng trong `src/features/S23/IoeHubScreen.module.css` (`.lockedCard`, `.lockedVisual`, `.trophyHero`, `.mascotWrap`, `.lockedBody`, `.statusTagLocked`, `.lockedTitle`, `.lockedDesc`, `.progressBox`, `.progressLabels`, `.lockedActions` và media query mobile tương ứng).
  - Cập nhật `tests/e2e/ui23.spec.ts`: bỏ capture `S23-locked` (`/ioe?state=locked`) và cập nhật bước kiểm tra `/ioe` mở thẳng không qua nút `Xem thử khu IOE`.

## File thay đổi / tạo mới
- `src/features/S05/MatchScreen.module.css` — tinh gọn chiều cao desktop để S05 vừa khung 1280×800 (vùng chạm `>= 64px`, giữ nguyên cỡ chữ).
- `src/features/S23/IoeHubScreen.module.css` — xoá CSS state khoá IOE không còn dùng.
- `tests/e2e/ui23.spec.ts` — cập nhật test bỏ màn IOE khoá theo D-021.
- `reviews/FIXE2E-report.md` — báo cáo hoàn thành task.
- `HANDOFF.md` — thêm 1 dòng nhật ký.

## Bằng chứng
- `npm run lint`: PASS (`eslint .`, exit 0).
- `npm run test`: PASS (`28 passed (28)` test files, `161 passed (161)` tests).
- `npm run build`: PASS (`PASS: 24 topics, 500 words (500 core), 68 sentence patterns`, `tsc --noEmit`, `vite build` 333 modules).
- `npm run e2e`: PASS (`34 passed (32.3s)` — toàn bộ `ui07.spec.ts`, `ui23.spec.ts` và các spec khác đều pass).
- Thư viện cài thêm: Không có.

## Lệch so với yêu cầu / nợ
- Không chụp thêm ảnh mới ngoài các ảnh do `npm run e2e` tự ghi (theo yêu cầu tiết kiệm token).
- Trong `tests/e2e/ui23.spec.ts`, `S23-unlocked` (`/ioe?state=unlocked`) và `S23-progress` (`/ioe?state=progress`) vẫn giữ để test 2 trạng thái tiến độ của `IoeHubScreen`.

## Câu hỏi cho Owner/Claude
- Không có.
