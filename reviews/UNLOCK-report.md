STATUS: DONE
# UNLOCK — Bỏ hết khoá bài học (D-021) & Tắt tiếng E2E — vòng r1 — 2026-12-05

## Đã làm
- **Tắt tiếng Web Speech & audio khi chạy Playwright:**
  - Thêm `launchOptions: { args: ['--mute-audio'] }` trong `playwright.config.ts`.
  - Tạo fixture chung `tests/e2e/fixtures.ts` ghi đè `window.speechSynthesis.speak` (hàm rỗng nhưng vẫn gọi `onend` bất đồng bộ nếu có) và `cancel`, chuyển toàn bộ 11 file `tests/e2e/*.spec.ts` sang dùng `./fixtures`. Không đổi hành vi app thật.
- **S01 Bản đồ 24 đảo:**
  - `src/app/learningProgress.ts` (`computeMapProgress`): đảo chưa học chuyển từ `'locked'` sang `'open'`.
  - `src/components/IslandNode.tsx` & `IslandNode.module.css`: thêm trạng thái `'open'` không làm mờ, không icon ổ khoá, bấm vào được mọi đảo t01–t24; giữ nguyên gợi ý `'current'` (đảo hôm nay), `'done'`, `'review-badge'`.
- **S02 Lộ trình 6 trạm:**
  - `src/app/learningProgress.ts` (`computeTopicStations`): trạm chưa làm chuyển từ `'locked'` sang `'open'` (màu xanh mở, không dùng màu xám khoá), giữ nguyên `'today'` và `'done'`.
  - `src/features/S02/TopicScreen.tsx`: truyền `storyId: topicStories[0]?.id ?? null` để không rơi nhầm sang truyện của chủ đề khác; khi trạm Story chưa có dữ liệu riêng thì hiện thông báo thân thiện.
- **Chọn dạng bài L1–L7 bằng tiếng Việt trong phiên học:**
  - Tạo `src/features/shared/practiceTypes.ts` định nghĩa `PRACTICE_TYPE_OPTIONS` (`Nghe & chọn`, `Điền 1 chữ`, `Điền nguyên âm`, `Xếp chữ`, `Nối hình`, `Nối nghĩa`, `Nghe & viết`).
  - Cập nhật `src/features/S04/PracticeScreen.tsx`, `src/features/S05/MatchScreen.tsx`, `src/features/S05/MatchScreen.module.css`: luôn hiển thị thanh chọn dạng bài tiếng Việt (bỏ `showDevLevelSwitch`, không hiện mã `L1`/`L2`).
- **IOE (S23):**
  - `src/features/S23/IoeHubScreen.tsx`: bỏ màn hình khoá 70% từ cơ bản; mở thẳng Đấu trường IOE và hiển thị tiến độ từ vựng như gợi ý (`gợi ý ≥ 70%`).
  - Cổng phụ huynh (`/parent/gate`) giữ nguyên.
- **Cập nhật unit test & e2e:**
  - Cập nhật `src/app/learningProgress.test.ts`, `src/features/S00/S00toS02.test.tsx`, `src/features/S03/S03toS07.test.tsx`, `src/features/S23/S23toS28.test.tsx`, `tests/e2e/flow.spec.ts`, `tests/e2e/ui07.spec.ts`, `tests/e2e/wire1.spec.ts`.
  - Thêm `tests/e2e/unlock.spec.ts` kiểm tra luồng mở khoá và chụp 2 ảnh 1280×800 (`S01.png`, `S02.png`).

## File thay đổi / tạo mới
- `playwright.config.ts` — thêm `launchOptions.args: ['--mute-audio']`
- `tests/e2e/fixtures.ts` — fixture chung tắt `window.speechSynthesis.speak` (vẫn gọi `onend`)
- `tests/e2e/*.spec.ts` (11 file) — import `test, expect` từ `./fixtures` (+ cập nhật assertion trong `flow.spec.ts`, `ui07.spec.ts`, `wire1.spec.ts`)
- `tests/e2e/unlock.spec.ts` — spec kiểm tra UNLOCK & chụp ảnh S01, S02
- `src/app/learningProgress.ts` — chuyển `'locked'` -> `'open'` cho đảo và trạm
- `src/components/IslandNode.tsx`, `src/components/IslandNode.module.css` — hỗ trợ state `'open'` không khoá/không mờ
- `src/features/S02/TopicScreen.tsx` — truyền `storyId ?? null`, cập nhật thông báo trống thân thiện
- `src/features/shared/practiceTypes.ts` — danh sách dạng bài L1–L7 tiếng Việt dùng chung
- `src/features/S04/PracticeScreen.tsx`, `src/features/S05/MatchScreen.tsx`, `src/features/S05/MatchScreen.module.css` — luôn hiện thanh chọn dạng bài tiếng Việt
- `src/features/S23/IoeHubScreen.tsx` — bỏ điều kiện khoá 70%, chỉ hiện tiến độ gợi ý
- `src/app/learningProgress.test.ts`, `src/features/S00/S00toS02.test.tsx`, `src/features/S03/S03toS07.test.tsx`, `src/features/S23/S23toS28.test.tsx` — cập nhật unit test

## Bằng chứng
- `npm run lint`: PASS (0 errors, 0 warnings)
- `npm run test`: PASS (`Test Files 28 passed (28)`, `Tests 161 passed (161)`)
- `npm run build`: PASS (`PASS: 24 topics, 500 words (500 core), 68 sentence patterns`, `tsc --noEmit`, `vite build` thành công)
- `npx playwright test tests/e2e/unlock.spec.ts`: PASS (`1 passed (2.6s)`)
- Ảnh chụp 1280×800:
  - `reviews/screens/UNLOCK/S01.png`
  - `reviews/screens/UNLOCK/S02.png`

## Lệch so với yêu cầu / nợ
- Theo yêu cầu tiết kiệm token của Owner, chỉ chạy spec Playwright liên quan (`tests/e2e/unlock.spec.ts`) và chụp 2 ảnh 1280×800 (`S01.png`, `S02.png`), chưa chạy toàn bộ 11 spec e2e còn lại (dù đã cập nhật `fixtures.ts` và các assertion liên quan trong `flow.spec.ts`, `ui07.spec.ts`, `wire1.spec.ts`).

## Câu hỏi cho Owner/Claude
- Không có.
