STATUS: DONE
# FE21A — YouTube wrapper & Shadowing 4 bước + lồng tiếng — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/video/types.ts`: kiểu dữ liệu cho `VideoPlayerAdapter`, lỗi YouTube, trạng thái shadowing 4 bước, token phụ đề karaoke, adapter ghi âm/phát lại clip lồng tiếng.
  - `src/video/youtube.ts`: wrapper YouTube IFrame Player API bắt buộc `https://www.youtube-nocookie.com` và `rel: 0` (D-009), trích xuất/kiểm tra YouTube ID, nạp lazy API, hàng đợi lệnh trước `onReady`, polling `getCurrentTime()` khi phát, ánh xạ mã lỗi (`101`/`150` không nhúng được, `100`, `2`, `5`, offline).
  - `src/video/shadowing.ts`: hàm thuần (chuẩn hoá segment, tính thời gian chờ `1.5 × duration`, tìm segment theo thời gian, ẩn dần phụ đề `full` → `keywords` → `hidden` khớp cả cụm từ nhiều từ, chọn `dubRole`) và `createShadowingController` (máy trạng thái 4 bước `watch`, `repeat`, `speak_along`, `dub` + lồng tiếng & phát lại đồng bộ theo thời gian `docs/07` §3.5).
  - `src/video/index.ts`: barrel export cho `src/video/`.
  - `src/video/youtube.test.ts`, `src/video/shadowing.test.ts`: unit test với player, recorder và clip player giả.
  - `HANDOFF.md`: thêm 1 dòng nhật ký FE21A (giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`).
  - `reviews/FE21A-report.md`: báo cáo hoàn thành FE21A (tạo sau cùng).
- **Phụ thuộc:** FE01, FE02 (`src/content/types.ts`: `VideoItem`, `VideoSegment`), FE04 (`src/audio/recorder.ts` types). Chỉ làm logic thuần, không dựng UI; không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa dòng `FIGMA WRITER`.
- **Tiêu chí đạt (AC):** `youtube.ts` dùng `youtube-nocookie.com` và `rel=0`; `shadowing.ts` chạy đủ 4 bước và lồng tiếng đúng `docs/07` §3.5; unit test với player giả pass; `npm run lint`, `test`, `build`, `e2e` pass.

## Đã làm
1. **`src/video/types.ts`:**
   - Định nghĩa `VideoPlayerAdapter`, `VideoPlaybackState`, `YouTubePlayerError`, `ShadowingStep` (`'watch' | 'repeat' | 'speak_along' | 'dub'`), `ShadowingPhase` (`'idle' | 'playing' | 'paused' | 'waiting' | 'dub_replay' | 'completed' | 'error'`), `SubtitleDisplayMode` (`'full' | 'keywords' | 'hidden'`), `KaraokeToken`, `ShadowingRecorderAdapter` (tương thích trực tiếp `AudioRecorder` ở `src/audio/recorder.ts`), `ShadowingClipPlayer`, `ShadowingState`, `ShadowingController`.
2. **`src/video/youtube.ts`:**
   - `extractYouTubeId`: nhận diện và kiểm tra ID 11 ký tự từ raw ID hoặc URL `youtube.com/watch`, `youtu.be`, `youtube-nocookie.com/embed`, `youtube.com/shorts`, `youtube.com/live`.
   - `buildNoCookieEmbedUrl` & `buildYouTubePlayerOptions`: luôn gắn host `https://www.youtube-nocookie.com` và `rel: 0`, `playsinline: 1`, `enablejsapi: 1`, `iv_load_policy: 3`.
   - `loadYouTubeIFrameApi`: nạp script `https://www.youtube.com/iframe_api` 1 lần (singleton promise), bắt lỗi offline (`offline`), lỗi tải script hoặc timeout (`api_load_failed`) và reset cache để thử lại được.
   - `createYouTubePlayer`: hiện thực `VideoPlayerAdapter`, xếp hàng các lệnh (`seekTo`, `setPlaybackRate`, `mute`, `unMute`, `play`, `pause`) trước `onReady`, polling `getCurrentTime()` khi trạng thái `playing` để đồng bộ segment và dừng polling khi `paused`/`ended`/`destroy`, ánh xạ lỗi `101`/`150` (`embedBlocked: true`) để UI fallback mở YouTube (`buildYouTubeWatchUrl`). Hỗ trợ `playerFactory` và `apiLoader` để unit test không phụ thuộc mạng.
3. **`src/video/shadowing.ts`:**
   - **Hàm thuần:** `normalizeVideoSegments`, `computeWaitDurationMs` (`1.5 × (end - start)`), `findSegmentIndexAtTime`, `getAvailableDubRoles`, `resolveDubRole`, `isSegmentDubTarget`, `canEmbedVideo`, `resolveSubtitleMode`, `buildKaraokeTokens` (hỗ trợ cả keyword đơn và cụm nhiều từ như `"ice cream"`), `formatSubtitleText`.
   - **Máy trạng thái 4 bước (`createShadowingController`):**
     - Bước 1 (`watch` — Xem vui): phát liên tục tốc độ `1.0`, phụ đề `full`, cập nhật `activeSegment` và `completedSegments`, hoàn tất khi `ended`.
     - Bước 2 (`repeat` — Nghe và nhắc lại): mặc định `0.75x`, chạy `playing(segment)` → chạm `segment.end` tự `pause()` → vào `waiting(1.5 × duration)` với timer đếm ngược (`waitTotalMs`, `waitElapsedMs`, `waitRemainingMs`) → tự chuyển `next` (hoặc `completed` ở câu cuối); hỗ trợ `repeatSegment()`, `skipToNext()`, `goToSegment()`, ghi âm câu hiện tại (`startSegmentRecording`/`stopSegmentRecording`, tạm dừng tự động nhảy câu khi bé đang bấm ghi âm) và `compareSegment()` (nghe câu mẫu rồi phát bản ghi của bé).
     - Bước 3 (`speak_along` — Nói cùng): phụ đề ẩn dần qua 3 lượt (`1: full` → `2: keywords` → `3: hidden`), có `setSpeakAlongPass`, `nextSpeakAlongPass` và tuỳ chọn `autoAdvanceSpeakAlong`.
     - Bước 4 (`dub` — Lồng tiếng): trong lúc phát (`dubMode: 'record'`), cứ chạm segment có `role == dubRole` thì `player.mute()` và tự ghi âm qua hàng đợi tuần tự (tránh xung đột trạng thái `stopping → requesting` khi hai đoạn lồng tiếng nằm liền nhau); ra khỏi segment thì dừng ghi, lưu `RecordedSegmentClip` và `player.unMute()`. Sau đó `playDubbedReplay()` (`dubMode: 'replay'`) phát lại video: tự `mute()` YouTube tại các đoạn của `dubRole` và phát bản ghi của bé đồng bộ theo `offsetSec = currentTime - segment.start`, `unMute()` và dừng clip khi ra khỏi đoạn. Xử lý an toàn khi bị từ chối micro (`lastRecorderError`) mà không làm đứng video.
   - `createBrowserClipPlayer`: phát lại `Blob` qua `URL.createObjectURL` + `HTMLAudioElement`, tự `revokeObjectURL` khi dừng/huỷ.
4. **Unit tests (`src/video/youtube.test.ts`, `src/video/shadowing.test.ts`):**
   - 18 test cases mới với `YTPlayerInstance` giả, `VideoPlayerAdapter` giả, `ShadowingRecorderAdapter` giả, `ShadowingClipPlayer` giả và `MockAudio`.

## File thay đổi / tạo mới
- `src/video/types.ts` — toàn bộ kiểu dữ liệu cho module `src/video/`.
- `src/video/youtube.ts` — wrapper YouTube IFrame API (`youtube-nocookie.com`, `rel=0`, queue pre-ready, time polling, error mapping).
- `src/video/shadowing.ts` — pure helpers + máy trạng thái shadowing 4 bước và chế độ lồng tiếng (`docs/07` §3.5).
- `src/video/index.ts` — barrel export cho `src/video/`.
- `src/video/youtube.test.ts` — 8 unit test cho `youtube.ts`.
- `src/video/shadowing.test.ts` — 10 unit test cho `shadowing.ts`.
- `HANDOFF.md` — thêm 1 dòng nhật ký FE21A, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
- `reviews/FE21A-report.md` — báo cáo hoàn thành FE21A.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  16 passed (16) | Tests  97 passed (97) | Duration 1.75s` (gồm 18 test mới ở `src/video/{youtube,shadowing}.test.ts` và 79 test sẵn có).
- `npx vitest run src/video --coverage --coverage.include="src/video/*.ts" --coverage.exclude="src/video/*.test.ts"`:
  `Test Files  2 passed (2) | Tests  18 passed (18)`
  ```text
  File          | % Stmts | % Branch | % Funcs | % Lines
  All files     |    82.6 |    71.63 |    92.3 |   86.56
   shadowing.ts |    82.7 |    71.06 |   92.04 |   86.03
   youtube.ts   |    82.4 |    72.41 |   92.72 |   87.67
  ```
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 68 sentence patterns`
  `tsc --noEmit` PASS; `vite build` → `✓ 70 modules transformed`, `✓ built in 611ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)`
- `npm run e2e`:
  `1 passed (1.9s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`)

## Lệch so với yêu cầu / nợ
- Không có lệch. Không dựng UI, không thêm thư viện mới, không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- Chưa test với iframe YouTube thật trên trình duyệt vì nhiệm vụ FE21A chỉ làm logic thuần với player giả; kiểm thử tích hợp iframe thật sẽ thực hiện ở task dựng UI màn S29 (FE21B/FE22).

## Câu hỏi cho Owner/Claude
- Không có.
