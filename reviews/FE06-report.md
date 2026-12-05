STATUS: DONE
# FE06 — Màn S00–S02 (hồ sơ, bản đồ 24 đảo, lộ trình đảo) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** `src/app/{profileStore.ts,learningProgress.ts,learningProgress.test.ts,router.test.tsx}`, `src/components/{TopBarKid.tsx,TopBarKid.module.css}`, `src/features/S00/{ProfileSelectScreen.tsx,ProfileSelectScreen.module.css,S00toS02.test.tsx}`, `src/features/S01/{MapScreen.tsx,MapScreen.module.css}`, `src/features/S02/{TopicScreen.tsx,TopicScreen.module.css}`, `tests/e2e/flow.spec.ts`, `reviews/screens/FE06/*.png`, `HANDOFF.md`, `reviews/FE06-report.md`.
- **Phụ thuộc:** FE02 (`src/content`, `src/db`), FE04 (`src/audio`), FE05 (`src/components`, `src/styles/tokens.css`), `design/exports/DS02/*.png`, `reviews/DS02-claude-review-r2.md`, `docs/04_DESIGN_SYSTEM.md` §8. Không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- **Tiêu chí đạt (AC):** Dựng S00 (Empty/Default/Create), S01 (24 đảo từ `data/topics.json`, cuộn được, badge ôn tập/hiện tại/khoá theo Dexie thật), S02 (6 trạm theo `computeTopicStations`, mỗi trạm 1 nhãn căn giữa, bỏ chữ Done/Locked/Today, có nút quay lại), dùng component FE05; responsive `>=1280`, `768–1279`, `<768`; chụp Playwright `1440x900`, `1280x800`, `390x844` vào `reviews/screens/FE06/` và tự mở xem; `npm run lint`, `test`, `build`, `e2e` pass; E2E tạo hồ sơ → bản đồ → đảo.

## Đã làm
1. **Store hồ sơ & tính tiến độ từ Dexie thật (`src/app/profileStore.ts`, `src/app/learningProgress.ts`):**
   - `useProfileStore` (Zustand) đồng bộ hồ sơ với `profilesRepo` (Dexie) và `localStorage` (`kiddo_active_profile_id`), cung cấp 4 avatar phân biệt (`PROFILE_AVATARS`: `/img/ui/avatar_kid.png`, `/img/mascot/turtle_hat.png`, `/img/mascot/cheer.png`, `/img/mascot/hint.png`).
   - `computeMapProgress` tính trạng thái cả 24 đảo (`locked`, `current`, `done`, `review-badge`), số từ cần ôn `due <= today`, tổng sao từ `sessionsRepo` và `progressRepo`. `getAvailableIslandArtSrc` trả ảnh thật `/img/islands/t01..t08.png` và `null` cho `t09..t24` (dùng ô giữ chỗ gọn gàng của `WordImage`).
   - `computeTopicStations` tính 6 trạm (`Flashcards`, `Listen & pick`, `Fill letters`, `Match pairs`, `Story time`, `Review`) với trạng thái `done` / `today` / `locked` theo `sessions` và `wordProgress` trong Dexie.
2. **S00 (`src/features/S00/ProfileSelectScreen.tsx` & `.module.css`):**
   - Đủ 3 trạng thái: `Empty` (khi chưa có hồ sơ trong Dexie), `Default` (danh sách `ProfileCard` + thẻ `Thêm hồ sơ` + nút `Bắt đầu`), và `Create` (chọn 1 trong 4 avatar, nhập tên, kiểm tra rỗng, tạo hồ sơ vào Dexie và mở khoá audio qua `player.unlock()`).
   - Tránh render `<h1>` ở trạng thái đang tải (`!hydrated`) để không bị nháy/rời DOM khi `hydrate()` hoàn tất; có `AudioButton` đọc hướng dẫn tiếng Việt theo từng trạng thái.
3. **S01 (`src/features/S01/MapScreen.tsx` & `.module.css`):**
   - Dùng `TopBarKid` (`variant="home"`), banner tên màn + link `Đổi hồ sơ` về `/`, lưới 24 đảo (`IslandNode`) cuộn dọc đầy đủ (desktop 4 cột, tablet `<=1023px` 3 cột, mobile `<768px` 2 cột), `Mascot` cạnh đảo hiện tại, thanh hành động nổi dưới cùng (`Bài hôm nay`, `Ôn tập`).
   - Nền biển kết hợp `sea_sky.png` và dải chuyển màu đại dương liền mạch để các hàng đảo T09–T24 khi cuộn xuống không bị đứt nền.
4. **S02 (`src/features/S02/TopicScreen.tsx` & `.module.css`, sửa tương thích `TopBarKid`):**
   - Khắc phục lỗi PNG DS02: mỗi `StationNode` chỉ có 1 nhãn căn giữa (`Flashcards`, `Listen & pick`, `Fill letters`, `Match pairs`, `Story time`, `Review`), bỏ hoàn toàn chữ `Done`/`Locked`/`Today` (thể hiện qua màu vòng tròn và icon sao/khoá/đảo), có nút quay lại `← Bản đồ` trên `TopBarKid`.
   - Sửa `TopBarKid.tsx` (`<span className={styles.title}>` thay cho `<h2>`) để không trùng vai trò `heading` với `<h1>` của `TopicScreen`, và bổ sung `flex-shrink: 0` + rule `<767px` trong `TopBarKid.module.css` để nút `← Bản đồ` không bị cắt chữ ở `390x844`.
   - Sửa `FeedbackToast` trong `TopicScreen.tsx` bỏ prop `title` không hợp lệ khi báo trạm `Story time` mở ở Giai đoạn 2.
5. **Unit test & E2E Playwright (`learningProgress.test.ts`, `S00toS02.test.tsx`, `router.test.tsx`, `tests/e2e/flow.spec.ts`):**
   - `S00toS02.test.tsx` kiểm tra tích hợp Dexie (`fake-indexeddb`): tạo hồ sơ ở S00 → S01 đủ 24 đảo → mở S02, xác nhận không có chữ `Done`/`Locked`/`Today`, bấm nút quay lại về S01, và đọc sao + ôn tập + trạm đã xong từ Dexie thật.
   - `tests/e2e/flow.spec.ts` kiểm tra luồng đầy đủ S00 → S01 (24 đảo, cuộn tới `Little words`) → S02 → quay lại S01 → về S00 thấy hồ sơ đã lưu; nạp và kiểm tra 3 font (`Andika`, `Baloo 2`, `Nunito`), `scrollWidth <= innerWidth`, không ảnh vỡ, chụp 11 ảnh vào `reviews/screens/FE06/` tại `1440x900`, `1280x800`, `390x844`.

## File thay đổi / tạo mới
- `src/app/profileStore.ts` — Zustand store quản lý hồ sơ hoạt động và 4 avatar phân biệt với Dexie + `localStorage`.
- `src/app/learningProgress.ts`, `src/app/learningProgress.test.ts` — hàm thuần tính trạng thái 24 đảo (S01) và 6 trạm (S02) từ Dexie + unit test.
- `src/app/router.test.tsx` — cập nhật assertion nút quay lại từ tiêu đề đảo trên S02.
- `src/components/TopBarKid.tsx`, `src/components/TopBarKid.module.css` — đổi tiêu đề subpage thành `<span>` tránh trùng heading với `<h1>` màn con, thêm `flex-shrink: 0` và bố cục `<767px` chống cắt nút quay lại ở 390px.
- `src/features/S00/{ProfileSelectScreen.tsx,ProfileSelectScreen.module.css,S00toS02.test.tsx}` — màn S00 (Empty/Default/Create) và test tích hợp S00–S02 với Dexie.
- `src/features/S01/{MapScreen.tsx,MapScreen.module.css}` — màn S01 đủ 24 đảo cuộn được, nối dữ liệu và Dexie thật.
- `src/features/S02/{TopicScreen.tsx,TopicScreen.module.css}` — màn S02 lộ trình 6 trạm (1 nhãn căn giữa, không chữ Done/Locked/Today, có nút quay lại).
- `tests/e2e/flow.spec.ts` — E2E tạo hồ sơ → bản đồ 24 đảo → lộ trình đảo và chụp ảnh responsive 3 viewport.
- `reviews/screens/FE06/*.png` — 11 ảnh chụp Playwright (`S00-empty-1280x800`, `S00-create-1280x800`, `S00/S01/S02` × `1440x900`, `1280x800`, `390x844`).
- `HANDOFF.md`, `reviews/FE06-report.md` — cập nhật nhật ký, trả `REPO WRITER: NONE`, báo cáo hoàn thành.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  20 passed (20) | Tests  114 passed (114) | Duration 2.73s`
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 163 modules transformed` · `✓ built in 1.19s` · `PWA v2.0.0 mode generateSW precache 6 entries (945.41 KiB)`
- `npm run e2e`:
  `8 passed (5.4s)` (`components.spec.ts` 4 tests + `flow.spec.ts` 4 tests: luồng tạo hồ sơ → bản đồ 24 đảo → đảo và ảnh chụp `1440x900`, `1280x800`, `390x844`)
- Ảnh chụp đã tự mở xem trong `reviews/screens/FE06/`:
  - `S00-empty-1280x800.png`, `S00-create-1280x800.png`, `S00-1440x900.png`, `S00-1280x800.png`, `S00-390x844.png`: hiển thị đủ 3 state, 4 avatar khác nhau, không tràn ngang, không chồng chữ.
  - `S01-1440x900.png`, `S01-1280x800.png`, `S01-390x844.png`: đủ 24 đảo T01–T24, nền biển nối liền mạch xuống hết T24, T09–T24 dùng ô giữ chỗ gọn gàng, thanh CTA nổi dưới cùng không che nhãn.
  - `S02-1440x900.png`, `S02-1280x800.png`, `S02-390x844.png`: có nút `← Bản đồ` rõ ràng không bị cắt chữ trên 390px, mỗi trạm 1 nhãn căn giữa, không còn chữ `Done`/`Locked`/`Today`, đường nối và CTA `Bắt đầu bài hôm nay` cân đối.
  - Đã mở lại `reviews/screens/FE05/dev-components-390x844.png`: không vỡ bố cục FE05 sau khi chỉnh `TopBarKid.module.css`.

## Lệch so với yêu cầu / nợ
- Không có thư viện mới nào được cài thêm.
- Đảo `t09`–`t24` chưa có ảnh trong `public/img/islands/` nên dùng ô giữ chỗ `WordImage` đúng yêu cầu không tự tạo ảnh.
- Trạm `Story time` trên S02 đang khoá/hiển thị thông báo Giai đoạn 2 khi mở vì màn S14 thuộc giai đoạn sau.

## Câu hỏi cho Owner/Claude
- Không có.
