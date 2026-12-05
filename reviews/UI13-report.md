STATUS: DONE
# UI13 — Màn S13–S18 (Hội thoại, Đọc truyện, Câu hỏi, Picture Map, Mind Map, Kể lại) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/assets/placeholder/{DialogSceneSvg.tsx,StorySceneSvg.tsx,StoryUiSvg.tsx,index.ts}` — SVG minh hoạ nhân vật `Ben`/`Lily` & cảnh hội thoại (`DialogSceneSvg`, `CharacterAvatarSvg`), cảnh truyện theo từng trang (`StorySceneSvg`), và bộ icon/huy hiệu nhánh (`BranchWhoSvg`, `BranchWhereSvg`, `BranchWhatSvg`, `BranchFeelingSvg`, `PrintPdfSvg`, `BookPageSvg`, `QuizChoiceVisualSvg`) vẽ hoàn toàn bằng SVG path viền navy `#1F2A44`.
  - `src/features/shared/storyHelpers.ts` — helper đọc dữ liệu thật từ `data/dialogs/` & `data/stories/`, tra cứu từ vựng `buildWordLookup` và phát hướng dẫn tiếng Việt `playGuideVi`.
  - `src/features/S13/{DialogScreen.tsx,DialogScreen.module.css,S13toS18.test.tsx}` — S13 Hội thoại (`/dialog/:id`), test unit/integration cho S13–S18.
  - `src/features/S14/{StoryReaderScreen.tsx,StoryReaderScreen.module.css}` — S14 Đọc truyện tương tác (`/story/:id`).
  - `src/features/S15/{StoryQuizScreen.tsx,StoryQuizScreen.module.css}` — S15 Câu hỏi sau truyện (`/story/:id/quiz`).
  - `src/features/S16/{PictureMapScreen.tsx,PictureMapScreen.module.css}` — S16 Picture Map (`/story/:id/picture-map`).
  - `src/features/S17/{MindMapScreen.tsx,MindMapScreen.module.css}` — S17 Mind Map (`/story/:id/mind-map`).
  - `src/features/S18/{RetellScreen.tsx,RetellScreen.module.css}` — S18 Kể lại truyện 3 cấp (`/story/:id/retell`).
  - `src/app/router.tsx` — nối route `/dialog`, `/dialog/:id`, `/story`, `/story/:id`, `/story/:id/quiz`, `/story/:id/picture-map`, `/story/:id/mind-map`, `/story/:id/retell`.
  - `tests/e2e/ui13.spec.ts`, `reviews/screens/UI13/*.png` — Playwright E2E, kiểm tra overflow/font/ảnh và chụp 40 ảnh viewport (`1280x800` và `390x844`) + kiểm tra responsive tại `1440x900` và `768x1024`.
  - `HANDOFF.md`, `reviews/UI13-report.md` — nhật ký và báo cáo UI13.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện ngoài.

## Đã làm
1. **SVG minh hoạ & helper dữ liệu thật:**
   - Hoàn thiện & dùng lại bộ SVG minh hoạ nét viền navy `#1F2A44` trong `src/assets/placeholder/` cho toàn bộ cảnh hội thoại (`DialogSceneSvg`, `CharacterAvatarSvg`), tranh truyện (`StorySceneSvg`) và icon câu hỏi/sơ đồ/in PDF (`StoryUiSvg`), không dùng ô xám trống hay emoji.
   - Đọc trực tiếp dữ liệu thật từ `data/dialogs/*.json`, `data/stories/*.json`, `data/words.json`, `data/topics.json` (mặc định `d_t05_borrow_eraser` và `st_t05_lost_pencil`, hỗ trợ route `:id`).
2. **S13 — Hội thoại (`/dialog/:id`):**
   - Đủ 4 chế độ & state qua thao tác thật hoặc `?state=watch|roleplay|recording|choose|playback`: xem từng lượt nghe bình thường/chậm 🐢, nhập vai ghi âm (có fallback thân thiện khi mic bị từ chối, không chặn bài), chọn câu đáp kèm `FeedbackToast` đúng/sai, và màn nghe lại cả đoạn (`Great dialog!`).
3. **S14 — Đọc truyện (`/story/:id`):**
   - Đủ state `?state=reading|word-popup|last-page`: đọc trang có highlight từng từ, chạm từ mở popup hiển thị ảnh từ vựng (`getWordImageSrc` tự nhận `/img/words/<id>.webp` nếu có), IPA, nghĩa tiếng Việt và loa phát âm lại; trang cuối hiện `The End!` + nút `Làm câu hỏi sau truyện`.
4. **S15 — Câu hỏi sau truyện (`/story/:id/quiz`):**
   - Hỗ trợ phân loại Who/Where/What/How many/Feeling, hỗ trợ cả câu hỏi dạng chữ và dạng `img:*` (`PictureCard`), đủ state `?state=default|correct|wrong`, có nút `Thử lại` và chuyển sang Picture Map.
5. **S16 — Picture Map (`/story/:id/picture-map`):**
   - Hỗ trợ kéo thả Pointer Events và chạm-chọn đặt tranh vào 4 ô `Đầu truyện – Giữa truyện – Cuối truyện`, đủ state `?state=empty|dragging|correct`, nút `Kiểm tra thứ tự`, và `In phiếu (PDF)` (`window.print()` + `@media print`).
   - Kiểm tra ảnh và chỉnh căn giữa tranh trong ô (`.placedContent { align-items: center }`), nâng cỡ nhãn ô lên `18px`, thêm khoảng cách chuẩn cho icon máy in trong nút `In phiếu (PDF)`.
6. **S17 — Mind Map (`/story/:id/mind-map`):**
   - Sơ đồ 4 nhánh `Who? / Where? / What? / Feeling?` nối đường SVG nét đứt với chủ đề trung tâm, đủ state `?state=full|filling` (chạm nhánh để nghe hoặc chọn thẻ điền nhánh còn thiếu), nút `In phiếu (PDF)` và chuyển sang Kể lại.
7. **S18 — Kể lại (`/story/:id/retell`):**
   - Dải 4 tranh gợi ý đánh số thứ tự, đủ 3 cấp (`Cấp 1 · Câu gợi ý` điền từ vào chỗ trống, `Cấp 2 · Từ khoá`, `Cấp 3 · Chỉ tranh`), ghi âm & phát lại (`?state=recording`), và thẻ `Phụ huynh khen` chọn 1–3 sao (`?state=praise`), chuyển sang S06 `Hoàn thành truyện`.
8. **Rà soát ảnh & cỡ chữ/vùng chạm:**
   - Mở xem trực tiếp ảnh trong `reviews/screens/UI13/` ở `1280x800` và `390x844`; sửa lỗi lệch trái của tranh đã đặt trên S16, chỉnh spacing nút `In phiếu (PDF)` trên S16–S17, nâng các chữ phụ (`speakerTag`, `rolePill`, `slotTag`, `recordHint`, `praiseTag`) lên `>= 18px` và các tab/chip chính lên `>= 52–56px` (nút chính `Button` giữ `>= 64px` trên desktop/tablet) mà vẫn nằm gọn trong chiều cao `800px` ở `1280x800`.

## File thay đổi / tạo mới
- `src/assets/placeholder/{DialogSceneSvg.tsx,StorySceneSvg.tsx,StoryUiSvg.tsx,index.ts}` — SVG cảnh hội thoại, nhân vật, tranh truyện, icon sơ đồ & in ấn.
- `src/features/shared/storyHelpers.ts` — hàm giải quyết dialog/story, tra từ vựng và phát hướng dẫn tiếng Việt.
- `src/features/S13/{DialogScreen.tsx,DialogScreen.module.css,S13toS18.test.tsx}` — S13 và bộ unit/integration test S13–S18.
- `src/features/S14/{StoryReaderScreen.tsx,StoryReaderScreen.module.css}` — S14 Đọc truyện tương tác.
- `src/features/S15/{StoryQuizScreen.tsx,StoryQuizScreen.module.css}` — S15 Câu hỏi sau truyện.
- `src/features/S16/{PictureMapScreen.tsx,PictureMapScreen.module.css}` — S16 Picture Map.
- `src/features/S17/{MindMapScreen.tsx,MindMapScreen.module.css}` — S17 Mind Map.
- `src/features/S18/{RetellScreen.tsx,RetellScreen.module.css}` — S18 Kể lại truyện.
- `src/app/router.tsx` — thêm route S13–S18.
- `tests/e2e/ui13.spec.ts` — kiểm tra E2E luồng truyện, kiểm tra font/overflow ở `1440x900`, `1280x800`, `768x1024`, `390x844`, và chụp 40 ảnh vào `reviews/screens/UI13/`.
- `reviews/screens/UI13/*.png` — 40 ảnh viewport `1280x800` & `390x844` cho S13–S18.
- `HANDOFF.md`, `reviews/UI13-report.md` — nhật ký và báo cáo hoàn thành UI13.

## Bằng chứng
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings).
- `npm run test`: `Test Files  23 passed (23) | Tests  130 passed (130)` (gồm `src/features/S13/S13toS18.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 266 modules transformed` · `✓ built in 1.33s` · `PWA v2.0.0 mode generateSW precache 6 entries (1318.24 KiB)`.
- `npm run e2e`: `19 passed (9.6s)` (`components.spec.ts` 4, `flow.spec.ts` 4, `ui07.spec.ts` 3, `ui08.spec.ts` 4, `ui13.spec.ts` 4 — kiểm tra `1440x900`, `1280x800`, `768x1024`, `390x844` không tràn ngang, desktop `1280x800` `scrollHeight <= 800`, font Andika/Baloo 2/Nunito nạp đủ, toàn bộ `<img>` tải hợp lệ).
- Đã mở xem trực tiếp ảnh chụp `1280x800` và `390x844` trong `reviews/screens/UI13/`: không tràn ngang, không chồng chữ, popup từ `S14-word-popup` hiển thị đúng `pencil /ˈpɛnsəl/ bút chì` cùng ảnh bút chì, `S16` căn giữa tranh đều 4 ô, các nút chính nằm trọn trong khung nhìn `1280×800`.

## Lệch so với yêu cầu / nợ
- Theo chỉ đạo D-019 (tập trung dựng giao diện, logic nối sau), kết quả ghi âm thực tế trên S13/S18 chưa lưu xuống bảng `recordings` của Dexie, và việc mở trạm `Story time` trên S02 / cộng sao vào Dexie sau khi hoàn thành S13/S18 sẽ được nối ở batch `WIRE`.
- Cảnh hội thoại, tranh truyện và hình nhân vật đang dùng SVG minh hoạ placeholder trong `src/assets/placeholder/` cho tới khi bổ sung asset raster chính thức.

## Câu hỏi cho Owner/Claude
- Không có.
