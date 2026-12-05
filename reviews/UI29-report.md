STATUS: DONE
# UI29 — Màn S29–S33 & Menu điều hướng toàn app trên S01 — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/assets/placeholder/{SpeakingArtSvg.tsx,index.ts}` — hoàn thiện bộ SVG minh hoạ phong cách đảo nhiệt đới nét viền navy `#1F2A44` (`AppMenuIconSvg` 11 icon điều hướng app, `VideoStageSvg`, `VideoBlockedSvg`, `VideoOfflineSvg`, `VideoThumbSvg`, `ShowTellStageSvg`, `ShowTellPhotoSvg`, `StageCurtainSvg`, `StarRatingSvg`, `AudioWaveSvg`).
  - `src/features/shared/speakingHelpers.ts` — helper hợp nhất dữ liệu video (`loadVideos()` + video phụ huynh thêm trong `localStorage` + dữ liệu mẫu `SAMPLE_VIDEOS`), tra cứu 20 chủ đề thật từ `data/show-and-tell.json`, và dữ liệu mẫu cho S33.
  - `src/features/S01/{MapScreen.tsx,MapScreen.module.css}` — bổ sung thanh menu icon nhanh trên desktop và nút mở hộp thoại `"Khám phá mọi khu học tập"` (`?state=menu`) dẫn tới mọi phần của app (Hội thoại, Đọc truyện, Phonics, Mini game, Quanh em, Thú cưng, IOE Lớp 1, Video, Show & Tell, Sân khấu, Ôn tập SRS, Sổ sticker, Phụ huynh, Thêm video) mà không làm lệch vị trí 24 đảo hay che thanh CTA đáy.
  - `src/features/S29/{ShadowingScreen.tsx,ShadowingScreen.module.css,S29toS33.test.tsx}` — S29 Shadowing player (`/video/:id`) & bộ unit/integration test UI29.
  - `src/features/S30/{VideoLibraryScreen.tsx,VideoLibraryScreen.module.css}` — S30 Thư viện video (`/videos`).
  - `src/features/S31/{ParentAddVideoScreen.tsx,ParentAddVideoScreen.module.css}` — S31 Công cụ thêm video phụ huynh (`/parent/videos/new`).
  - `src/features/S32/{ShowAndTellScreen.tsx,ShowAndTellScreen.module.css}` — S32 Show & Tell (`/show-and-tell/:topic`).
  - `src/features/S33/{StageScreen.tsx,StageScreen.module.css}` — S33 Sân khấu của bé (`/stage`).
  - `src/app/router.tsx` — nối route `/video`, `/video/:id`, `/videos`, `/parent/videos/new`, `/show-and-tell`, `/show-and-tell/:topic`, `/stage`.
  - `tests/e2e/ui29.spec.ts`, `reviews/screens/UI29/*.png` — E2E kiểm tra responsive (`1440x900`, `1280x800`, `768x1024`, `390x844`), font, overflow và chụp 42 ảnh viewport (`1280x800` & `390x844`).
  - `HANDOFF.md`, `reviews/UI29-report.md` — nhật ký và báo cáo UI29.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`, `docs/11_TRANG_THAI.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện mới.

## Đã làm
1. **Tiếp tục từ phần làm dở & hoàn thiện SVG minh hoạ:**
   - Kế thừa `SpeakingArtSvg.tsx` và `src/content/loaders.ts` từ lần chạy trước, bổ sung `ShowTellPhotoSvg` và export qua `src/assets/placeholder/index.ts`.
   - Không dùng emoji hay ô xám trống; toàn bộ icon menu mới và minh hoạ đều là SVG path viền navy `#1F2A44`.
2. **Menu icon trên S01 (`MapScreen.tsx`):**
   - Trên desktop (`>=1280px`), `.quickMenuPill` nằm cùng hàng với `.titlePill`, hiển thị 10 nút icon SVG nhanh + nút `"Tất cả"` mở modal 14 khu học tập (`?state=menu`).
   - Trên tablet (`<1280px`) hiển thị nút `"Tất cả"` gọn; trên mobile (`<768px`) nút `"Khu học"` đặt cạnh `"Đổi hồ sơ"` để không đẩy danh sách đảo xuống thanh CTA cố định đáy (`flow.spec.ts` giữ nguyên 0 overlap).
3. **S29 — Shadowing player (`/video/:id`):**
   - Đủ 4 bước (`?state=watch|repeat|speak-along|dub`) cùng trạng thái `embed-blocked` (thông báo + nút mở YouTube an toàn + nút tập sân khấu mẫu) và `offline` (`"Cần mạng để xem video"`).
   - Hỗ trợ `youtube-nocookie.com` + `rel=0` qua `buildNoCookieEmbedUrl` khi video nhúng được, và sân khấu SVG tương tác `VideoStageSvg` + `SubtitleKaraoke` 3 lượt (`Đủ chữ` -> `Từ khoá` -> `Ẩn chữ`), tốc độ `0.75x`, đếm ngược chờ nhắc lại `1.5x`, ghi âm/so sánh & lồng tiếng theo vai.
4. **S30 — Thư viện video (`/videos`):**
   - Lọc video theo chủ đề, hiển thị số sao từng video (`StarRatingSvg` 0–3 sao), nút `"+ Ba mẹ thêm video"`, và trạng thái trống `?state=empty`.
5. **S31 — Công cụ thêm video phụ huynh (`/parent/videos/new`):**
   - Đủ 4 trạng thái (`?state=paste|mark|edit|saved`): kiểm tra link YouTube (`extractYouTubeId`), đánh dấu mốc đầu/cuối khi chạy thử, nhập/sửa/xoá lời thoại và vai nói, lưu vào `localStorage` để dùng ngay ở S30/S29.
6. **S32 — Show & Tell (`/show-and-tell/:topic`):**
   - Dùng trực tiếp 20 chủ đề thật từ `data/show-and-tell.json`, hỗ trợ đủ state (`?state=level1|level2|level3|teleprompter|recording|rate`): ghép từ khung câu ở Cấp 1, chọn ảnh nội bộ trên máy hoặc tranh SVG ở Cấp 2, gợi ý tự do ở Cấp 3, máy nhắc chữ `Andika >= 32px`, đồng hồ ghi âm lên tới 90 giây, tự đánh giá 3 sao và lưu vào `recordingsRepo`.
7. **S33 — Sân khấu của bé (`/stage`):**
   - Hợp nhất bản ghi thật từ `recordingsRepo` (`showtell`, `retell`, `shadow`) với danh sách mẫu khi chưa có bản ghi; hỗ trợ `?state=default|playback|download|empty`, xem lại và tạo tệp tải về gửi gia đình hoàn toàn trên thiết bị.
8. **Kiểm tra ảnh chụp & sửa lỗi UI:**
   - Phát hiện `S29-dub` ban đầu cao `830px` -> thu gọn hàng vai lồng tiếng + nút `"Phát phim lồng tiếng"` cùng dòng và giới hạn danh sách câu để vừa khít `<= 800px` tại `1280x800`.
   - Phát hiện `S30-library` ban đầu cao `810px` và 2 badge góc trên đè nhẹ lên viền `VideoThumbSvg` -> tách `topicBadge` và `levelBadge` xuống hàng `.thumbMetaRow` ngay dưới thumbnail, giảm chiều cao SVG thumbnail xuống `92px`.
   - Phát hiện ở `S31-mark-390x844.png` ô nhập URL và dropdown `"Chủ đề"` bị tràn nhẹ ra mép phải thẻ trên mobile `390px` -> sửa grid `<1279px` thành `minmax(0, 1fr)`, thêm `min-width: 0; width: 100%;` cho input/select/label và xếp dọc hàng URL/thêm câu trên `<768px`.

## File thay đổi / tạo mới
- `src/assets/placeholder/{SpeakingArtSvg.tsx,index.ts}` — bổ sung `ShowTellPhotoSvg` và xuất đủ SVG cho S01 menu + S29–S33.
- `src/features/shared/speakingHelpers.ts` — dữ liệu mẫu, hợp nhất video/Show & Tell/Sân khấu.
- `src/features/S01/{MapScreen.tsx,MapScreen.module.css}` — thanh menu icon nhanh + modal 14 khu học tập.
- `src/features/S29/{ShadowingScreen.tsx,ShadowingScreen.module.css,S29toS33.test.tsx}` — S29 Shadowing player và bộ test UI29.
- `src/features/S30/{VideoLibraryScreen.tsx,VideoLibraryScreen.module.css}` — S30 Thư viện video.
- `src/features/S31/{ParentAddVideoScreen.tsx,ParentAddVideoScreen.module.css}` — S31 Công cụ thêm video phụ huynh.
- `src/features/S32/{ShowAndTellScreen.tsx,ShowAndTellScreen.module.css}` — S32 Show & Tell.
- `src/features/S33/{StageScreen.tsx,StageScreen.module.css}` — S33 Sân khấu của bé.
- `src/app/router.tsx` — bổ sung route S29–S33.
- `tests/e2e/ui29.spec.ts` — E2E kiểm tra responsive, font, overflow trên `1440x900`, `1280x800`, `768x1024`, `390x844` và chụp 42 ảnh vào `reviews/screens/UI29/`.
- `reviews/screens/UI29/*.png` — 42 ảnh viewport `1280x800` & `390x844` (21 state × 2 viewport).
- `HANDOFF.md`, `reviews/UI29-report.md` — nhật ký và báo cáo UI29.

## Bằng chứng
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings).
- `npm run test`: `Test Files  26 passed (26) | Tests  146 passed (146)` (gồm 6 test trong `src/features/S29/S29toS33.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `tsc --noEmit` exit 0 · `✓ 324 modules transformed` · `✓ built in 1.62s` · `PWA v2.0.0 mode generateSW precache 6 entries (1740.77 KiB)`.
- `npm run e2e`: `28 passed (20.9s)` (toàn bộ `components`, `flow`, `ui07`, `ui08`, `ui13`, `ui19`, `ui23`, `ui29` đều pass; kiểm tra `1440x900`, `1280x800`, `768x1024`, `390x844` không tràn ngang, các state `1280x800` vừa khung nhìn `scrollHeight <= 800`, nạp đủ font Andika/Baloo 2/Nunito, mọi thẻ `<img>` tải hợp lệ).
- Đã mở xem trực tiếp các ảnh sau lần sửa cuối trong `reviews/screens/UI29/`: `S01-quick-menu`, `S01-menu-modal`, `S29-repeat`, `S29-speak-along`, `S29-dub`, `S29-embed-blocked`, `S29-offline`, `S30-library`, `S31-paste`, `S31-mark`, `S31-saved`, `S32-level1`, `S32-level2`, `S32-teleprompter`, `S32-recording`, `S32-rate`, `S33-stage` ở cả `1280x800` và `390x844` — cân đối, rõ nét, không chồng chữ, không tràn ngang.

## Lệch so với yêu cầu / nợ
- Theo chỉ đạo D-019 (tập trung giao diện, logic nối sau), `data/videos.json` chưa được tạo (chờ CT07 của Codex), nên S29/S30 đang hiển thị bằng `SAMPLE_VIDEOS` (dùng `VideoStageSvg` tương tác khi `youtubeId: null`) kết hợp với video do phụ huynh thêm từ S31 lưu tạm trong `localStorage`; sẽ nối đầy đủ vào kho dữ liệu/Dexie ở batch `WIRE`.
- Nút phát video/âm thanh trên sân khấu mẫu của S29 và nút xem lại bản ghi mẫu trên S33 hiện dùng bộ mô phỏng karaoke + Web Speech fallback khi chưa có audio/video YouTube thật; phần đồng bộ `createShadowingController` với `YouTube IFrame API` thật sẽ nối hoàn chỉnh ở batch `WIRE`.
- Không cài đặt thư viện mới nào ngoài `package.json` hiện có.

## Câu hỏi cho Owner/Claude
- Không có vướng mắc chặn cổng; sẵn sàng chuyển sang batch nối logic `WIRE1–3` sau khi Claude review UI29.
