STATUS: DONE
# WIRE2 — Nối logic GĐ2–GĐ3 (Hội thoại, Truyện S13–S18, Phonics, Game, Nhiệm vụ, Thú cưng) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/content/{loaders.ts,validate.cli.ts,content.test.ts}`, `src/db/backup.ts` — chịu UTF-8 BOM (`\uFEFF`) khi nạp JSON thô từ `data/dialogs`, `data/stories`, `data/*.json` và file backup + unit test đọc trực tiếp 40 hội thoại và 30 truyện (vốn có UTF-8 BOM trên đĩa).
  - `src/app/{learningProgress.ts,learningProgress.test.ts,petState.ts}` — mở khoá trạm `Story time` trên S02 sau `Match pairs` trỏ tới truyện của chủ đề (`/story/<storyId>`), thêm helper lưu trạng thái thú cưng ảo (`growthPoints`, `spentStars`) theo `profileId`.
  - `src/features/shared/storyHelpers.ts` — thêm `resolveDialog`/`resolveStory` theo `:id` hoặc `?topic=` và `computeStoryWordTimings` (dùng `timings` hoặc chia theo trọng số âm tiết + tốc độ đọc khi `timings` rỗng).
  - `src/features/S02/{TopicScreen.tsx,TopicScreen.module.css}` — truyền `storyId` cho trạm `Story time`, thêm nút phụ `Hội thoại` khi chủ đề có hội thoại trong `data/dialogs/`.
  - `src/features/S13/{DialogScreen.tsx,DialogScreen.module.css,S13toS18.test.tsx}` — nối bộ chọn đủ 40 hội thoại, `voiceRate` theo hồ sơ, lưu/nạp ghi âm `dialog` vào `recordingsRepo` (kể cả `onAutoStop`), lưu `SessionRecord` (`type: 'dialog'`) khi hoàn thành bài.
  - `src/features/S14/{StoryReaderScreen.tsx,StoryReaderScreen.module.css}` — nối bộ chọn đủ 30 truyện, karaoke `computeStoryWordTimings`, `voiceRate` theo hồ sơ.
  - `src/features/S15/StoryQuizScreen.tsx`, `src/features/S16/PictureMapScreen.tsx`, `src/features/S17/MindMapScreen.tsx` — nối `voiceRate` theo hồ sơ và phản hồi âm thanh `"Great job!"` khi xếp đúng Picture Map.
  - `src/features/S18/RetellScreen.tsx` — lưu/nạp bản ghi `retell` vào `recordingsRepo`, đồng bộ `parentStars` xuống `recordingsRepo.setParentStars`, lưu `SessionRecord` (`type: 'story'`) + mở khoá sticker đảo khi `Hoàn thành truyện`.
  - `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx` — hiển thị tiêu đề hội thoại/truyện cho bản ghi `dialog`/`retell` trên S10, dọn trạng thái thú cưng khi xoá hồ sơ/xoá dữ liệu trên S11.
  - `src/features/S19/{PhonicsScreen.tsx,S19toS22.test.tsx}` — sửa chữ `I` (`ice_cream`) và `U` (`under`) trỏ đúng từ thật trong `words.json`, tôn trọng `voiceRate`, cộng sao phiên `phonics` vào Dexie khi hoàn thành CVC/âm ghép/vần/âm tiết.
  - `src/features/S20/GamesScreen.tsx` — tôn trọng `voiceRate`, chống bấm trùng lượt ở Simon Says, thêm nút `Chơi lại` cho Bubble/I Spy, lưu `SessionRecord` (`type: 'game'`, `+2` sao) khi thắng các mini game.
  - `src/features/S21/MissionsScreen.tsx` — nối `missionsRepo` theo `profileId + ngày` (giữ được trạng thái sau reload), cộng `+2` sao 1 lần/ngày khi phụ huynh xác nhận, tôn trọng `voiceRate`.
  - `src/features/S22/PetScreen.tsx` — nối ví sao thật từ `sessionsRepo` trừ `spentStars`, lưu `growthPoints`/`spentStars` theo hồ sơ để không mất khi reload, giữ tab xem trước không ghi đè điểm thật.
  - `tests/e2e/wire2.spec.ts` — E2E trọn luồng GĐ2–GĐ3 (`S00 -> S02 -> S13 -> S14..S18 -> S02 -> S19 -> S20 -> S21 -> S22 -> S10`).
  - `HANDOFF.md`, `reviews/WIRE2-report.md` — nhật ký & báo cáo WIRE2.
- **Đối chiếu & ranh giới:** `AGENTS.md`, `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện mới.

## Đã làm
1. **Chịu UTF-8 BOM ở loader & validate (`src/content/`, `src/db/backup.ts`):**
   - Bổ sung `stripUtf8Bom` và `parseMaybeBomJson` trong `src/content/loaders.ts` để `loadTopics`, `loadWords`, `loadSentences`, `loadDialogs`, `loadStories` chịu được cả object JSON lẫn chuỗi thô có UTF-8 BOM (`\uFEFF`); bổ sung xử lý BOM tương tự trong `src/content/validate.cli.ts` và `src/db/backup.ts`.
   - Kiểm chứng thực tế: toàn bộ 30 file trong `data/stories/*.json` đều có UTF-8 BOM (`EF BB BF`) trên đĩa; thêm test trong `src/content/content.test.ts` đọc trực tiếp 40 file `data/dialogs/*.json` và 30 file `data/stories/*.json` từ ổ đĩa qua `createContentLoaders`, pass 100%.
2. **Nối luồng Hội thoại & Truyện S02 + S13–S18 (`data/dialogs`, `data/stories`, `recordingsRepo`, `sessionsRepo`, Web Speech fallback):**
   - **S02 (`TopicScreen` & `learningProgress.ts`):** Mở khoá trạm `Story time` ngay sau `Match pairs` trỏ tới `/story/<storyId>` của đảo; bổ sung nút phụ `Hội thoại` dẫn tới `/dialog/<dialogId>` của chủ đề (nếu chủ đề có hội thoại); hoàn thành truyện mở khoá trạm `Review`.
   - **S13 (`DialogScreen`):** Thêm chọn nhanh toàn bộ 40 hội thoại, phát tiếng Anh qua Web Speech API dự phòng theo `voiceRate` của hồ sơ (`0.85` / `0.6`), lưu/nạp ghi âm `dialog` trong Dexie `recordingsRepo` (gồm cả `onAutoStop`), lưu `SessionRecord` (`type: 'dialog'`) khi hoàn thành.
   - **S14–S18 (`StoryReaderScreen`, `StoryQuizScreen`, `PictureMapScreen`, `MindMapScreen`, `RetellScreen`):** Thêm bộ chọn toàn bộ 30 truyện ở S14; triển khai `computeStoryWordTimings` tô sáng karaoke theo `timings` hoặc ước lượng theo âm tiết khi `timings` rỗng (khớp `docs/06` §5); nối `voiceRate` toàn chuỗi S14–S18; lưu/nạp bản ghi `retell` + cập nhật `parentStars` xuống `recordingsRepo` và lưu `SessionRecord` (`type: 'story'`) + cấp sticker đảo ở S18.
   - **S10 (`ParentOverviewScreen`):** Hiển thị tiêu đề hội thoại/truyện thân thiện (`Hội thoại · Borrowing an Eraser`, `Kể lại truyện · The Lost Pencil`) thay cho ID thô.
3. **Nối Phonics, Mini Game, Nhiệm vụ & Thú cưng ảo S19–S22:**
   - **S19 (`PhonicsScreen`):** Chuẩn hoá chữ `I` (`ice_cream`) và `U` (`under`) theo từ thật trong `data/words.json`, tôn trọng `voiceRate`, thưởng 1 sao vào `sessionsRepo` (`type: 'phonics'`) cho mỗi mốc ghép từ CVC thật / giải đúng âm ghép / vần / đếm âm tiết.
   - **S20 (`GamesScreen`):** Tôn trọng `voiceRate`, chống ghi điểm lặp câu ở Simon Says, thêm nút `Chơi lại` cho Bubble Pop và I Spy, lưu `SessionRecord` (`type: 'game'`, `+2` sao) mỗi lượt thắng.
   - **S21 (`MissionsScreen`):** Nối bảng `missions` (`missionsRepo`) theo `profileId + ngày` (chờ phụ huynh xác nhận / hoàn thành được giữ nguyên qua reload) và thưởng `+2` sao 1 lần/ngày vào `sessionsRepo` khi phụ huynh bấm xác nhận.
   - **S22 (`PetScreen` & `petState.ts`):** Tính ví sao khả dụng từ `sessionsRepo` trừ `spentStars`, lưu `growthPoints` và `spentStars` theo `profileId` (tự dọn khi xoá hồ sơ/xoá toàn bộ dữ liệu trên S11), giữ nguyên chế độ xem trước khi không có hồ sơ hoặc có `?state=`.

## File thay đổi / tạo mới
- `src/content/loaders.ts`, `src/content/validate.cli.ts`, `src/content/content.test.ts` — xử lý UTF-8 BOM và test đọc thực tế `data/dialogs` + `data/stories`.
- `src/db/backup.ts` — chịu UTF-8 BOM khi nhập file backup JSON.
- `src/app/petState.ts` — lưu/đọc/xoá tiến độ thú cưng ảo theo `profileId`.
- `src/app/learningProgress.ts`, `src/app/learningProgress.test.ts` — nối trạm `Story time` S02 -> S14 và unit test lộ trình.
- `src/features/shared/storyHelpers.ts` — `resolveDialog`/`resolveStory` theo `?topic=` và `computeStoryWordTimings`.
- `src/features/S02/{TopicScreen.tsx,TopicScreen.module.css}` — mở đường sang `Story time` và `Hội thoại` của đảo.
- `src/features/S10/ParentOverviewScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx` — nhãn ghi âm S13/S18 và dọn `petState` khi xoá dữ liệu.
- `src/features/S13/{DialogScreen.tsx,DialogScreen.module.css,S13toS18.test.tsx}` — nối 40 hội thoại, `recordingsRepo`, `sessionsRepo`, test tích hợp.
- `src/features/S14/{StoryReaderScreen.tsx,StoryReaderScreen.module.css}` — nối 30 truyện, karaoke theo âm tiết/`timings`, `voiceRate`.
- `src/features/S15/StoryQuizScreen.tsx`, `src/features/S16/PictureMapScreen.tsx`, `src/features/S17/MindMapScreen.tsx`, `src/features/S18/RetellScreen.tsx` — nối `voiceRate`, `recordingsRepo` + `parentStars`, phiên `story` + sticker.
- `src/features/S19/{PhonicsScreen.tsx,S19toS22.test.tsx}`, `src/features/S20/GamesScreen.tsx`, `src/features/S21/MissionsScreen.tsx`, `src/features/S22/PetScreen.tsx` — nối phonics, 5 mini game, nhiệm vụ (`missionsRepo`), thú cưng ảo và test tích hợp Dexie.
- `tests/e2e/wire2.spec.ts` — kiểm thử E2E luồng chính WIRE2.
- `HANDOFF.md`, `reviews/WIRE2-report.md` — cập nhật nhật ký và báo cáo WIRE2.

## Bằng chứng
- `npm run lint`: `> eslint .` — exit 0 (0 errors, 0 warnings).
- `npm run test`: `Test Files  28 passed (28) | Tests  158 passed (158)` (bao gồm test UTF-8 BOM trong `content.test.ts`, lộ trình S02 trong `learningProgress.test.ts`, `S13toS18.test.tsx` và `S19toS22.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `tsc --noEmit` pass · `✓ 327 modules transformed` · `PWA v2.0.0 mode generateSW precache 6 entries (1766.66 KiB)`.
- `npm run e2e`: `30 passed (34.0s)` (gồm `components.spec.ts`, `flow.spec.ts`, `ui07.spec.ts`, `ui08.spec.ts`, `ui13.spec.ts`, `ui19.spec.ts`, `ui23.spec.ts`, `ui29.spec.ts`, `wire1.spec.ts` và `wire2.spec.ts`).

## Lệch so với yêu cầu / nợ
- Chưa có file mp3 thật trong `public/audio/`; toàn bộ âm thanh hội thoại, truyện, phonics, game, nhiệm vụ và thú cưng đang chạy qua Web Speech API dự phòng theo đúng cấu hình dev/fallback.
- Trạng thái thú cưng ảo (`growthPoints`, `spentStars`) được lưu tại `localStorage` theo `profileId` (`kiddo_pet_state_<profileId>`) tương tự bộ đếm thời gian học `studyTimer` để không phải đổi schema bảng Dexie v1 (`docs/06` §9).
- Phần nối logic IOE (`S23–S28`) và Luyện nói (`S29–S33`) thuộc batch kế tiếp (`WIRE3`).
- Thư viện sử dụng: không cài thêm thư viện mới.

## Câu hỏi cho Owner/Claude
- Không có.
