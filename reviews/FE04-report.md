STATUS: DONE
# FE04 — Audio player (Howler + fallback) + recorder — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** `src/audio/player.ts`, `src/audio/recorder.ts`, `src/audio/index.ts`, `src/audio/player.test.ts`, `src/audio/recorder.test.ts`, `HANDOFF.md`, `reviews/FE04-report.md`.
- **Phụ thuộc:** FE01 (`howler@2.2.4`, `@types/howler`, TypeScript strict, Vitest, Playwright). Không dựng giao diện, không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- **Tiêu chí đạt (AC):** `player.ts` phát mp3 qua Howler, dự phòng Web Speech API (`en-US`, rate `0.85` / chậm `0.6`), cờ `audio.fallbackTTS`, mở khoá audio sau lần chạm đầu cho iOS (`unlockAudio` / `setupIOSAudioUnlock`); `recorder.ts` dùng `MediaRecorder` (`webm/opus` / `mp4`), giới hạn 30s (mặc định) và 90s (Show & Tell), trả `Blob`, xử lý sạch khi bị từ chối mic; unit test với mock + `npm run lint`, `test`, `build`, `e2e` pass.

## Đã làm
1. **`src/audio/player.ts`:**
   - `player.play(id, options)`: dựng và cache `Howl` để phát file mp3 (tự phân giải đường dẫn từ `id` / `kind` hoặc dùng `options.src`; với `rate: 'slow'` tự dùng `*_slow.mp3` cho word/sentence ở tốc độ `1.0` hoặc giảm tốc `0.7` nếu truyền `src` thường).
   - **Cờ `audio.fallbackTTS` và fallback tự động:** khi `audio.fallbackTTS = true` (hoặc cấu hình qua `VITE_AUDIO_FALLBACK_TTS=true`), bỏ qua tải mp3 và dùng ngay `window.speechSynthesis` (`en-US`, rate `0.85`, `slow` `0.6`); khi `audio.fallbackTTS = false`, nếu Howler gặp `loaderror`/`playerror` thì tự động chuyển sang Web Speech API (trừ `kind: 'sfx'` mặc định không đọc thành tiếng) và ghi nhớ `src` lỗi để không lặp request 404.
   - **Mở khoá audio cho iOS/Safari:** `unlockAudio()` (resume `Howler.ctx`, phát silent buffer 1 mẫu qua Web Audio, resume/kích hoạt `speechSynthesis`) và `setupIOSAudioUnlock()` gắn listener một lần cho chạm/click/phím đầu tiên; `player.play()` cũng tự gọi `unlockAudio()` nếu chưa mở khoá.
   - Điều khiển bổ sung: `player.stop()`, `player.preload()`, `player.setMuted()`, `player.isMuted()`, `player.setVolume()`, `player.clearCache()`.
2. **`src/audio/recorder.ts`:**
   - `createAudioRecorder()` và singleton `recorder`: xin quyền mic qua `navigator.mediaDevices.getUserMedia({ audio: true })` chỉ khi gọi `start()`, tự chọn MIME hỗ trợ (`audio/webm;codecs=opus` → `audio/webm` → `audio/mp4;codecs=mp4a.40.2` → `audio/mp4` → `audio/ogg;codecs=opus`).
   - Giới hạn thời lượng `30s` (`RECORDER_LIMIT_STANDARD_SEC`) mặc định và `90s` (`RECORDER_LIMIT_SHOW_TELL_SEC`) cho `mode: 'show_and_tell'` hoặc `kind: 'showtell'`, tự động dừng khi hết giờ (`reachedLimit: true`), giải phóng toàn bộ track micro (`track.stop()`) và trả `RecordingResult` chứa `Blob`.
   - Xử lý lỗi an toàn (không throw unhandled khi từ chối mic): ánh xạ `NotAllowedError`/`PermissionDeniedError`/`SecurityError` → `permission_denied`, `NotFoundError` → `no_microphone`, `NotReadableError` → `device_busy`, thiếu API → `unsupported`, kèm thông báo tiếng Việt thân thiện cho bé/phụ huynh và callback `onError`. Không gửi dữ liệu ghi âm ra ngoài.
3. **`src/audio/index.ts`:** re-export đầy đủ API và types của `player.ts` và `recorder.ts`.
4. **Unit tests (`src/audio/player.test.ts`, `src/audio/recorder.test.ts`):** 16 test cases mới với mock `howler`, `AudioContext`, `speechSynthesis`, `navigator.mediaDevices.getUserMedia`, `MediaRecorder` và fake timers (tổng bộ test 18/18).

## File thay đổi / tạo mới
- `src/audio/player.ts` — module phát âm thanh Howler + Web Speech fallback (`en-US`, 0.85/0.6) + cờ `audio.fallbackTTS` + mở khoá iOS.
- `src/audio/recorder.ts` — module ghi âm `MediaRecorder` (30s/90s, trả `Blob`, xử lý lỗi từ chối mic).
- `src/audio/index.ts` — barrel export cho `src/audio`.
- `src/audio/player.test.ts` — 8 unit test cho `player.ts`.
- `src/audio/recorder.test.ts` — 8 unit test cho `recorder.ts`.
- `HANDOFF.md` — thêm 1 dòng nhật ký FE04, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
- `reviews/FE04-report.md` — báo cáo hoàn thành FE04.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  3 passed (3) | Tests  18 passed (18) | Duration 806ms` (`src/app/router.test.tsx`: 2, `src/audio/player.test.ts`: 8, `src/audio/recorder.test.ts`: 8)
- `npm run build`:
  `tsc --noEmit && vite build` → `✓ 70 modules transformed`, `✓ built in 611ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)`
- `npm run e2e`:
  `1 passed (2.2s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`)
- Kiểm thử thủ công trên trình duyệt thật (Chrome Android / Safari iPad): `NOT RUN` — FE04 chỉ làm logic thuần chưa có UI gắn nút bấm; kiểm thử trên thiết bị thật sẽ thực hiện ở QA01 sau khi nối vào màn S00/S03/S04/S07 (FE06–FE07).

## Lệch so với yêu cầu / nợ
- Không có lệch phạm vi. Ghi chú: chưa thêm thư viện mới ngoài danh sách `docs/07` §1 (`howler` đã có sẵn từ FE01).
- Chưa chạy test thủ công trên trình duyệt di động/tablet thật (lý do như mục Bằng chứng).

## Câu hỏi cho Owner/Claude
- Không có.
