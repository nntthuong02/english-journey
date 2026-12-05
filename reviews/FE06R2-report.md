STATUS: DONE
# FE06R2 — Sửa S01 & S02 theo review Claude r1 — vòng r2 — 2026-12-05

## Plan
- **Phạm vi file sửa/tạo:** `src/components/{IslandNode.module.css,StationNode.module.css}`, `src/features/S01/{MapScreen.tsx,MapScreen.module.css}`, `src/features/S02/{TopicScreen.tsx,TopicScreen.module.css}`, `src/features/S00/S00toS02.test.tsx`, `tests/e2e/flow.spec.ts`, `reviews/screens/FE06R2/*.png`, `HANDOFF.md`, `reviews/FE06R2-report.md`.
- **Phụ thuộc & đối chiếu:** `reviews/FE06-claude-review-r1.md`, `design/exports/DS02/S01-Default-Tablet.png`, `design/exports/DS02/S02-Default-Tablet.png`, `docs/04_DESIGN_SYSTEM.md` §8. Không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- **Tiêu chí đạt (AC):**
  - S01: ảnh đảo `140–180px` trên desktop/tablet (`~110px` trên mobile), có đường chấm nối giữa các đảo trong hàng (responsive 4/3/2 cột, không tràn ngang), thanh nút `Bài hôm nay` / `Ôn tập` cố định đáy màn (`position: fixed`), thấy ngay khi mở và không che nhãn các hàng đầu khi mở cũng như hàng cuối `T21–T24` khi cuộn hết trang.
  - S02: bỏ tiêu đề đảo lặp 2 lần (gộp thành 1 header duy nhất gồm nút `← Bản đồ`, ảnh đảo, `<h1>`, phụ đề, tiến độ, sao, loa), icon trạm `>= 56px` trên mọi viewport.
  - Chụp ảnh **viewport** (`fullPage: false`) ở `1440x900`, `1280x800`, `390x844` vào `reviews/screens/FE06R2/` và tự mở kiểm tra; chạy `format:check`, `lint`, `test`, `build`, `e2e`.

## Đã làm
1. **S01 — Kích thước ảnh đảo (`src/components/IslandNode.module.css`):**
   - Tăng `.visualWrap` lên `176×142px`, `.islandRing` lên `168×140px`, `.islandArt` lên `154×140px` trên desktop/tablet (nằm gọn trong khoảng `140–180px` theo `docs/04` §8), và `114×110px` (`~110px`) trên mobile `<768px`.
   - Căn `.labelPill` (`margin-top: -10px`) và các badge sao/số ôn/khoá ôm sát kích thước đảo mới.
2. **S01 — Đường chấm nối & thanh CTA cố định đáy (`src/features/S01/MapScreen.tsx`, `MapScreen.module.css`):**
   - Thêm SVG đường chấm nối dạng vòng cung lượn sóng (`.pathConnector`, viền xanh biển đậm nhẹ + chấm tròn trắng) giữa các đảo liên tiếp trong từng hàng; tự ẩn ở cuối mỗi hàng theo breakpoint (`4n` desktop/tablet `>=1024px`, `3n` tablet `768–1023px`, `2n` mobile `<768px`) và đảo cuối để tránh tràn ngang.
   - Đổi `.bottomActionsWrap` sang `position: fixed; bottom: var(--space-12);` để thanh `Bài hôm nay` / `Ôn tập` luôn cố định ở đáy màn hình ngay khi mở.
   - Thu gọn nhẹ nhịp dọc phần đầu S01 và trên mobile (`<=767px`) đặt 2 nút cạnh nhau trên 1 hàng gọn (`min-height: 52px >= 48px` theo `docs/04` §8), đồng thời tăng `padding-bottom` của `.screen` (`128px` desktop/tablet, `116px` mobile) để: (a) 2 hàng đầu `T01–T08` trên `1280x800`/`1440x900` (và hàng đầu trên mobile) không chạm thanh CTA khi mở, (b) khi cuộn xuống đáy, hàng cuối `T21–T24` nằm trọn phía trên thanh CTA.
3. **S02 — Gộp 1 header & phóng to icon trạm (`src/features/S02/TopicScreen.tsx`, `TopicScreen.module.css`, `src/components/StationNode.module.css`):**
   - Bỏ thanh `TopBarKid` lặp tiêu đề phía trên `.topicBanner`, gộp thành 1 `<header className={styles.topicHeader}>` duy nhất chứa nút `← Bản đồ`, ảnh đảo, `<h1>` tên đảo tiếng Anh (xuất hiện 1 lần duy nhất), phụ đề tiếng Việt + số trạm/từ, thanh `ProgressBar` (`0/6 trạm`), số sao và `AudioButton`; bố cục CSS Grid thích ứng 1 hàng trên desktop (`>=1024px`), 2 hàng trên tablet (`768–1023px`), 3 hàng gọn trên mobile (`<=767px`).
   - Tăng vòng tròn `StationNode` lên `108×108px` (icon `64×64px`) trên desktop/tablet và `88×88px` (icon `56×56px`) trên mobile — bảo đảm icon trạm `>= 56px` ở mọi viewport; chỉnh lại đường chấm nối `.stationCell::after` theo tâm vòng tròn mới và bật nối 2 cột cho cả hàng 2 trên mobile.
4. **Cập nhật test & chụp ảnh viewport (`src/features/S00/S00toS02.test.tsx`, `tests/e2e/flow.spec.ts`):**
   - Unit test xác nhận đủ 23 `.pathConnector` trên S01 và `Greetings & me` chỉ xuất hiện 1 lần trên S02.
   - Playwright E2E đo thực tế trên `1440x900`, `1280x800`, `390x844`: kích thước `<img>` đảo (`140–180px` desktop/tablet, `105–120px` mobile), connector hiển thị, thanh CTA nằm gọn trong viewport ban đầu và không đè hàng đầu/cuối khi cuộn đáy, tiêu đề S02 chỉ xuất hiện 1 lần, icon trạm `>= 56px`, chụp ảnh **viewport** (`fullPage: false`) vào `reviews/screens/FE06R2/`.

## File thay đổi / tạo mới
- `src/components/IslandNode.module.css` — phóng to ảnh đảo `154×140px` (`114×110px` mobile) và điều chỉnh badge/pill.
- `src/components/StationNode.module.css` — tăng `.circle` (`108px`/`88px`) và `.icon` (`64px`/`56px`, luôn `>= 56px`).
- `src/features/S01/MapScreen.tsx`, `src/features/S01/MapScreen.module.css` — thêm đường chấm nối SVG theo hàng, cố định thanh CTA đáy màn hình, cân khoảng cách tránh che nhãn.
- `src/features/S02/TopicScreen.tsx`, `src/features/S02/TopicScreen.module.css` — gộp thành 1 header duy nhất bỏ tiêu đề lặp, chỉnh connector cho trạm lớn hơn và đủ 3 hàng trên mobile.
- `src/features/S00/S00toS02.test.tsx` — thêm assertion kiểm tra connector S01 và không lặp tiêu đề S02.
- `tests/e2e/flow.spec.ts` — kiểm tra kích thước ảnh đảo, connector, CTA cố định đáy không che nhãn, header S02 đơn, icon trạm `>= 56px`, chụp 13 ảnh viewport vào `reviews/screens/FE06R2/`.
- `reviews/screens/FE06R2/*.png` — 13 ảnh viewport (`S00-empty-1280x800`, `S00-create-1280x800`, `S00/S01/S02` × `1440x900`/`1280x800`/`390x844`, `S01-bottom-1280x800`, `S01-bottom-390x844`).
- `HANDOFF.md`, `reviews/FE06R2-report.md` — cập nhật nhật ký và báo cáo hoàn thành (giữ `FIGMA WRITER: NONE`, `REPO WRITER: NONE`).

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  1 failed | 19 passed (20) | Tests  1 failed | 113 passed (114)`
  - 1 fail nằm ở `src/ioe/exam.test.ts:21` (`returns default exam config when exam-config.json is missing`: nhận `'file'` thay vì `'default'`) vì task **CT05** (12:04) đã tạo file `data/ioe/exam-config.json`, nằm ngoài phạm vi sửa của FE06R2.
  - Chạy riêng 4 file test liên quan S00–S02 & component (`npx vitest run src/features/S00/S00toS02.test.tsx src/app/router.test.tsx src/app/learningProgress.test.ts src/components/components.test.tsx`): `Test Files  4 passed (4) | Tests  17 passed (17)`.
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 165 modules transformed` · `✓ built in 1.08s` · `PWA v2.0.0 mode generateSW precache 6 entries (967.41 KiB)`
- `npm run e2e`:
  `8 passed (4.4s)` (`tests/e2e/components.spec.ts` 4 tests + `tests/e2e/flow.spec.ts` 4 tests tại `1440x900`, `1280x800`, `390x844`)
- Đã tự mở xem các ảnh trong `reviews/screens/FE06R2/` và `reviews/screens/FE05/dev-components-390x844.png`:
  - `S01-1280x800.png`, `S01-1440x900.png`, `S01-390x844.png`: ảnh đảo to rõ (`154×140px` / `114×110px`), có đường chấm nối mượt giữa các đảo, thanh `Bài hôm nay` / `Ôn tập` cố định dưới đáy ngay khi mở, 2 hàng đầu `T01–T08` trên desktop/tablet không bị che nhãn; mobile thanh CTA gọn 1 hàng.
  - `S01-bottom-1280x800.png`, `S01-bottom-390x844.png`: khi cuộn hết trang, hàng cuối `T21–T24` và toàn bộ nhãn nằm trọn phía trên thanh CTA cố định.
  - `S02-1280x800.png`, `S02-1440x900.png`, `S02-390x844.png`: chỉ còn 1 header thống nhất (không lặp tiêu đề đảo), icon trạm to rõ (`64px` / `56px`), đường chấm nối hiện đủ ở cả 3 hàng trên mobile.
  - `reviews/screens/FE05/dev-components-390x844.png`: hiển thị sạch, không tràn ngang hay vỡ bố cục sau khi tăng kích thước `IslandNode` & `StationNode`.

## Lệch so với yêu cầu / nợ
- Khi S01 ở `scrollY = 0` trên màn desktop/tablet (`1280x800`, `1440x900`), do bản đồ có 24 đảo cuộn dọc (6 hàng) nên hàng thứ 3 (`T09–T12`) bắt đầu đi vào mép dưới viewport ngay dưới thanh CTA cố định (với `T09–T24` hiện vẫn dùng ô giữ chỗ của Codex). Các hàng đầu (`T01–T08`) khi mở và hàng cuối (`T21–T24`) khi cuộn xuống đáy đều hoàn toàn không bị che nhãn.
- `src/ioe/exam.test.ts:21` đang fail do CT05 đã thêm `data/ioe/exam-config.json` (thuộc phạm vi IOE/FE18, không sửa trong FE06R2).

## Câu hỏi cho Owner/Claude
- Không có.
