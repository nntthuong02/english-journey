STATUS: DONE
# UI08 — Màn S08–S12 & Đảo SVG t09–t24 trên S01 — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/assets/placeholder/{IslandArtSvg.tsx,UiIconsSvg.tsx,index.ts}` — SVG đảo nhiệt đới `t09`–`t24` (đảo cát, cỏ xanh, cây dừa, đồ vật theo từng chủ đề, viền navy `#1F2A44`) và các icon SVG phụ trợ (`WaterCupSvg`, `LookFarSvg`, `StretchHandsSvg`, `ParentShieldSvg`, `ClockBadgeSvg`).
  - `src/components/{IslandNode.tsx,IslandNode.module.css}`, `src/features/S02/TopicScreen.tsx` — hiển thị `IslandArtSvg` cho `t09`–`t24` ở đúng kích thước `t01`–`t08`, không còn ô trống `"T09"`.
  - `src/features/shared/{ParentHeader.tsx,ParentHeader.module.css}` — header dùng chung cho khu phụ huynh S10–S11.
  - `src/features/S08/{StickersScreen.tsx,StickersScreen.module.css,S08toS12.test.tsx}` — S08 Album sticker (`/stickers`).
  - `src/features/S09/{ParentGateScreen.tsx,ParentGateScreen.module.css}` — S09 Cổng phụ huynh (`/parent/gate`).
  - `src/features/S10/{ParentOverviewScreen.tsx,ParentOverviewScreen.module.css}` — S10 Phụ huynh: tổng quan (`/parent`).
  - `src/features/S11/{ParentSettingsScreen.tsx,ParentSettingsScreen.module.css}` — S11 Phụ huynh: cài đặt (`/parent/settings`).
  - `src/features/S12/{BreakReminderOverlay.tsx,BreakReminderOverlay.module.css}` — S12 Nhắc nghỉ (`?overlay=s12`).
  - `tests/e2e/ui08.spec.ts`, `reviews/screens/UI08/*.png`, `HANDOFF.md`, `reviews/UI08-report.md`.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`, `design/exports/DS02`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện ngoài.

## Đã làm
1. **Đảo SVG `t09`–`t24` cho bản đồ S01 & S02:**
   - Tạo `src/assets/placeholder/IslandArtSvg.tsx` vẽ đủ 16 hòn đảo `t09`–`t24` bằng SVG path viền navy `#1F2A44` theo đúng bố cục của `t01`–`t08` (nước biển xanh ngọc, bãi cát vàng, thảm cỏ xanh, cây dừa nghiêng bên phải có 2 quả dừa, cùng đồ vật đặc trưng từng chủ đề từ `Toys` đến `Little words`).
   - Cập nhật `IslandNode` và `TopicScreen` dùng `IslandArtSvg` khi chưa có ảnh raster trong `public/img/islands/`, giữ đúng kích thước `154×140` (desktop/tablet) và `114×110` (mobile), giữ nguyên `t01`–`t08` dùng ảnh PNG đã có.
2. **S08 — Album sticker (`/stickers`):**
   - Dùng `TopBarKid` + nền `sea_sky.png` + thẻ tổng hợp tiến độ (`ProgressBar`) + tab lọc `Tất cả / Đã nhận / Chưa mở`.
   - Đọc dữ liệu thật từ `rewardsRepo` và `sessionsRepo` (hoặc `?state=empty|partial|full`), hiển thị 24 thẻ sticker dùng `StickerBadgeSvg` (mở khoá viền vàng + sao + nghe tên chủ đề; chưa mở làm mờ kèm `/img/ui/lock.png`).
3. **S09 — Cổng phụ huynh (`/parent/gate`):**
   - Căn giữa trên nền `sea_sky.png`, toàn bộ nội dung nằm gọn trong `1280×800`.
   - Có `ParentShieldSvg`, `AudioButton` đọc hướng dẫn tiếng Việt, câu phép tính nhân (mặc định `7 × 6 = ?` + nút `Đổi phép tính`), ô nhập số kết hợp bàn phím số chạm tay `≥ 64px` (và bàn phím thật), trạng thái sai (`?state=wrong` hoặc nhập sai hiện `FeedbackToast` thử lại), nhập đúng mở `/parent`.
4. **S10 — Phụ huynh: tổng quan (`/parent`):**
   - Dùng `ParentHeader` chung, 4 `ParentCard` (Từ đã thuộc, Thời gian học, Sao & Sticker, Tỉ lệ làm đúng), `Chart` phân bố 5 hộp Leitner SRS, danh sách Từ cần chú ý (nghe lại bằng `AudioButton`), và Bản ghi âm của bé (nghe lại Blob/preview + chấm 1–3 sao khen ngợi qua `recordingsRepo.setParentStars`).
   - Hỗ trợ `?state=empty` (và tự hiện khi Dexie chưa có dữ liệu), `?state=populated`, cùng responsive 1440×900 / 1280×800 / 390×844.
5. **S11 — Phụ huynh: cài đặt (`/parent/settings`):**
   - Chỉnh giới hạn thời gian (`10/15/20/30 phút`) và tốc độ giọng đọc (`Bình thường 0.85x` / `Chậm rãi 0.6x`) lưu xuống `profilesRepo.updateSettings`.
   - Quản lý tối đa 3 hồ sơ bé (chọn, đổi tên, xoá từng hồ sơ), **xuất/nhập JSON tiến độ** (`exportProgressJson` / `importProgressJson`), và **xoá toàn bộ dữ liệu có xác nhận 2 bước** (`clearAllDatabaseData`, hỗ trợ `?state=confirm-delete` và `?state=saved`).
6. **S12 — Nhắc nghỉ (`?overlay=s12` trong `AppLayout`):**
   - Overlay toàn màn với `Mascot` `sleep`, huy hiệu thời gian theo cài đặt hồ sơ, `AudioButton` hướng dẫn tiếng Việt, 3 thẻ minh hoạ nghỉ ngơi bằng SVG (`WaterCupSvg`, `LookFarSvg`, `StretchHandsSvg`), nút đóng (`Đã nghỉ xong, học tiếp` / `Escape`), `Về bản đồ`, và liên kết `Phụ huynh chỉnh thời gian học`.

## File thay đổi / tạo mới
- `src/assets/placeholder/IslandArtSvg.tsx` — SVG đảo `t09`–`t24`.
- `src/assets/placeholder/UiIconsSvg.tsx` — các icon SVG cho S09–S12 (`WaterCupSvg`, `LookFarSvg`, `StretchHandsSvg`, `ParentShieldSvg`, `ClockBadgeSvg`).
- `src/assets/placeholder/index.ts` — export `IslandArtSvg` và các SVG icon mới.
- `src/components/IslandNode.tsx`, `src/components/IslandNode.module.css` — hiển thị `IslandArtSvg` khi chưa có PNG.
- `src/features/S02/TopicScreen.tsx` — dùng `IslandArtSvg` cho thumbnail đảo `t09`–`t24`.
- `src/features/shared/ParentHeader.tsx`, `src/features/shared/ParentHeader.module.css` — header dùng chung cho S10–S11.
- `src/features/S08/StickersScreen.tsx`, `src/features/S08/StickersScreen.module.css` — màn S08 Album sticker.
- `src/features/S09/ParentGateScreen.tsx`, `src/features/S09/ParentGateScreen.module.css` — màn S09 Cổng phụ huynh.
- `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S10/ParentOverviewScreen.module.css` — màn S10 Tổng quan phụ huynh.
- `src/features/S11/ParentSettingsScreen.tsx`, `src/features/S11/ParentSettingsScreen.module.css` — màn S11 Cài đặt phụ huynh.
- `src/features/S12/BreakReminderOverlay.tsx`, `src/features/S12/BreakReminderOverlay.module.css` — overlay S12 Nhắc nghỉ.
- `src/features/S08/S08toS12.test.tsx` — unit/integration test cho S01 (`t09`–`t24`) và S08–S12.
- `tests/e2e/ui08.spec.ts` — Playwright E2E + kiểm tra overflow/font/ảnh + chụp 22 ảnh viewport vào `reviews/screens/UI08/`.
- `reviews/screens/UI08/*.png` — 22 ảnh chụp viewport `1280x800`, `1440x900` (S10), `390x844`.
- `HANDOFF.md`, `reviews/UI08-report.md` — nhật ký và báo cáo UI08.

## Bằng chứng
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings).
- `npm run test`: `Test Files  22 passed (22) | Tests  124 passed (124)` (gồm `S08toS12.test.tsx` kiểm tra S01 SVG `t09`–`t24`, S08–S12 và thao tác Dexie thật).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 180 modules transformed` · `✓ built in 1.20s` · `PWA v2.0.0 mode generateSW precache 6 entries (1122.11 KiB)`.
- `npm run e2e`: `15 passed (7.2s)` (`components.spec.ts` 4, `flow.spec.ts` 4, `ui07.spec.ts` 3, `ui08.spec.ts` 4).
- Đã tự mở xem trực tiếp các ảnh chụp trong `reviews/screens/UI08/` (`S01-islands-t09-t24`, `S01-islands-t17-t24`, `S08-partial/empty`, `S09-default/wrong`, `S10-populated/empty`, `S11-default/confirm-delete`, `S12-break-overlay` ở `1280x800`, `1440x900` và `390x844`): không tràn ngang, không chồng chữ, các nút và nội dung chính nằm gọn trong khung nhìn desktop `1280×800`, các đảo SVG `t09`–`t24` đồng bộ với `t01`–`t08`.

## Lệch so với yêu cầu / nợ
- Theo chỉ đạo D-019 (tập trung dựng UI), timer tự động bật overlay S12 theo thời lượng thực trong lúc bé đang học và việc cộng sao/sticker tự động sau mỗi phiên học sẽ được nối hoàn chỉnh ở batch `WIRE`.
- Sticker trên S08 đang dùng `StickerBadgeSvg` (SVG placeholder theo chủ đề) cho tới khi có asset sticker raster chính thức.

## Câu hỏi cho Owner/Claude
- Không có.
