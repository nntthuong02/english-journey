STATUS: DONE
# FIXQUIZ — Cập nhật test S15 cho truyện 3 câu quiz — vòng r1 — 2026-12-06

## Đã làm
- Sửa unit test S15 trong `src/features/S13/S13toS18.test.tsx` để trả lời đủ 3 câu quiz của `st_t05_lost_pencil` (`Where is the pencil?` -> `in the bag`, `What is missing?` -> `a pencil`, `Where do they look before finding it?` -> `behind the bag`) với nút `Câu tiếp theo` giữa các câu trước khi bấm `Sang Picture Map`.
- Xác nhận màn S15 (`src/features/S15/StoryQuizScreen.tsx:186-188`) truyền `progressValue={questionIdx + 1}` và `progressMax={quizItems.length}` vào `LessonHeader` -> `ProgressBar` (`src/components/Progress.tsx:10-27`), và bổ sung assertion kiểm tra `aria-valuenow` (`1` -> `2` -> `3`) và `aria-valuemax` (`3`) trong `S13toS18.test.tsx`.
- Kiểm tra toàn bộ `tests/` phát hiện `tests/e2e/ui13.spec.ts` và `tests/e2e/wire2.spec.ts` có cùng giả định 1 câu quiz ở S15; đã cập nhật cả hai spec để đi qua đủ 3 câu rồi mới bấm `Sang Picture Map`.

## File thay đổi / tạo mới
- `src/features/S13/S13toS18.test.tsx` — cập nhật test S15 trả lời đủ 3 câu quiz và kiểm tra progress bar `1/3`, `2/3`, `3/3`
- `tests/e2e/ui13.spec.ts` — cập nhật luồng S15 trả lời đủ 3 câu quiz trước khi sang Picture Map
- `tests/e2e/wire2.spec.ts` — cập nhật luồng S15 trả lời đủ 3 câu quiz trước khi sang Picture Map
- `reviews/FIXQUIZ-report.md` — báo cáo hoàn thành task FIXQUIZ
- `HANDOFF.md` — thêm dòng nhật ký hoàn thành FIXQUIZ

## Bằng chứng
- `npm test`: `Test Files  28 passed (28)`, `Tests  161 passed (161)` (vitest v4.1.12).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns`, `tsc --noEmit` + `vite build` thành công (`dist/` sinh xong).
- E2E Playwright (`ui13.spec.ts`, `wire2.spec.ts`): NOT RUN (không chạy theo yêu cầu tiết kiệm token, không chụp ảnh).

## Lệch so với yêu cầu / nợ
- Không có; `data/` không bị chỉnh sửa.

## Câu hỏi cho Owner/Claude
- Không có.
