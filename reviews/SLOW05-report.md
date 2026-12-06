STATUS: DONE
# SLOW05 — Đồng bộ tốc độ đọc chậm về 0.5 — vòng r1 — 2026-12-06
## Đã làm
- Đổi `TTS_RATE_SLOW` từ `0.6` thành `0.5` và hệ số `resolveHowlerRate('slow', src)` (khi không phải `*_slow.mp3`) từ `0.7` thành `0.5` trong `src/audio/player.ts`; giữ nguyên `TTS_RATE_NORMAL = 0.85`. Web Speech API chấp nhận `rate` trong khoảng `0.1–10` (trong `player.ts` đã clamp `0.1–4.0`), `0.5` nghe rõ và chậm hơn rõ rệt so với `0.85`.
- Đồng bộ các nơi hard-code tốc độ đọc chậm (`0.6`, `0.65`) hoặc nhãn tốc độ chậm dùng cho nút rùa / `voiceRate === 'slow'`:
  - `src/features/shared/storyHelpers.ts`: đổi `speedScale` khi `rate === 'slow'` từ `1.4` thành `1.7` (`0.85 / 0.5`).
  - `src/features/S11/ParentSettingsScreen.tsx`: đổi nhãn nút `Chậm rãi (0.6x)` thành `Chậm rãi (0.5x)`.
  - `src/features/S24/IoePracticeScreen.tsx`, `src/features/S25/IoeExamScreen.tsx`, `src/features/S27/IoeMistakesScreen.tsx`, `src/features/S32/ShowAndTellScreen.tsx`, `src/features/S33/StageScreen.tsx`: đổi `0.6` thành `0.5`.
  - `src/features/S28/IoeKeyboardScreen.tsx` và `src/features/shared/IoeQuestionView.tsx`: đổi kiểu `0.85 | 0.6` và mọi tham số/so sánh `0.6` thành `0.5`.
  - `src/features/S29/ShadowingScreen.tsx`: đổi `profileVoiceRate` khi `'slow'` và tốc độ `AudioButton` `Nghe mẫu` khi ở chế độ chậm từ `0.65` thành `0.5`; giữ nguyên tốc độ phát video shadowing `0.75x`.
- Cập nhật unit test trong `src/audio/player.test.ts`, `src/app/studySessionHelpers.test.ts`, và selector nhãn trong `tests/e2e/wire1.spec.ts`.

## File thay đổi / tạo mới
- `src/audio/player.ts` — đổi `TTS_RATE_SLOW = 0.5`, `resolveHowlerRate` slow fallback `0.5`, cập nhật JSDoc
- `src/features/shared/storyHelpers.ts` — đổi `speedScale` cho `'slow'` từ `1.4` thành `1.7`
- `src/features/S11/ParentSettingsScreen.tsx` — đổi nhãn nút thành `Chậm rãi (0.5x)`
- `src/features/S24/IoePracticeScreen.tsx` — đổi `voiceRate` slow từ `0.6` thành `0.5`
- `src/features/S25/IoeExamScreen.tsx` — đổi `voiceRate` slow từ `0.6` thành `0.5`
- `src/features/S27/IoeMistakesScreen.tsx` — đổi `voiceRate` slow từ `0.6` thành `0.5`
- `src/features/S28/IoeKeyboardScreen.tsx` — đổi `voiceRate` và nút rùa `handlePlaySpeakerDrill` từ `0.6` thành `0.5`
- `src/features/S29/ShadowingScreen.tsx` — đổi tốc độ đọc audio mẫu chậm từ `0.65` thành `0.5` (giữ `0.75x` video shadowing)
- `src/features/S32/ShowAndTellScreen.tsx` — đổi `voiceRate` slow từ `0.6` thành `0.5`
- `src/features/S33/StageScreen.tsx` — đổi `voiceRate` slow từ `0.6` thành `0.5`
- `src/features/shared/IoeQuestionView.tsx` — đổi `voiceRate` và nút rùa `playWord`/`playQ1` từ `0.6` thành `0.5`
- `src/audio/player.test.ts` — cập nhật kỳ vọng `0.5` cho `resolveHowlerRate` và Web Speech fallback
- `src/app/studySessionHelpers.test.ts` — bổ sung kiểm tra `TTS_RATE_SLOW === 0.5`, `resolveTtsRate`, `resolveHowlerRate`
- `tests/e2e/wire1.spec.ts` — cập nhật nhãn nút `Chậm rãi (0.5x)`
- `reviews/SLOW05-report.md` — báo cáo task SLOW05
- `HANDOFF.md` — thêm dòng nhật ký SLOW05

## Bằng chứng
- `npm run lint`: pass (`LINT_EXIT=0`)
- `npx vitest run`: 32 test files passed, 188 tests passed (`TEST_EXIT=0`)
- `npm run build` (`validate:data && tsc --noEmit && vite build`): pass (`PASS: 24 topics, 500 words (500 core), 68 sentence patterns, 41 videos`, `built in 3.17s`, `BUILD_EXIT=0`)
- E2E & chụp ảnh: NOT RUN (không chạy theo yêu cầu task)

## Lệch so với yêu cầu / nợ
- Không có.

## Câu hỏi cho Owner/Claude
- Không có.
