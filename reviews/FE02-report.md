STATUS: DONE
# FE02 — Content layer & Dexie database — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/content/`: `types.ts`, `schemas.ts` (Zod theo `docs/06_DATA_SCHEMA.md`), `loaders.ts`, `validator.ts`, `validate.cli.ts`, `index.ts`, `content.test.ts`.
  - `src/db/`: `types.ts`, `dexie.ts` (8 bảng đúng `docs/06` §9), `utils.ts`, `repositories/{profiles,progress,sessions,recordings,rewards,ioeResults,mistakes,missions,index}.ts`, `backup.ts` (xuất/nhập JSON + xoá dữ liệu), `index.ts`, `db.test.ts`.
  - `package.json`, `package-lock.json`: thêm devDependency `fake-indexeddb`, cập nhật script `validate:data` và gộp `npm run validate:data` vào `npm run build`.
  - `HANDOFF.md` (thêm 1 dòng nhật ký, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`), `reviews/FE02-report.md`.
- **Phụ thuộc:** FE01, CT01 (`data/topics.json`, `data/words.json`). Không dựng giao diện; không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`.
- **Tiêu chí đạt (AC):** `src/content/` đọc `topics.json`, `words.json`, `sentences.json` (trả `[]` không lỗi khi file chưa tồn tại); `npm run validate:data` chạy thật và fail build khi sai cấu trúc, trùng `id`, hoặc không đủ 500 từ; `src/db/` đúng schema Dexie `docs/06` §9, có repositories và xuất/nhập JSON; unit test pass với `fake-indexeddb`; `npm run lint`, `test`, `build`, `e2e` pass.

## Đã làm
1. **Content layer (`src/content/`):**
   - `types.ts`: định nghĩa đầy đủ kiểu TypeScript theo `docs/06_DATA_SCHEMA.md` §§1–8 (`Topic`, `Word`, `SentencePattern`, `Dialog`, `Story`, `IoeQuestion`, `IoeExamConfig`, `VideoItem`, `ShowAndTellTopic`).
   - `schemas.ts`: schema Zod khớp `types.ts` (ràng buộc `satisfies z.ZodType<...>`) cho toàn bộ đối tượng nội dung và kiểm tra chỉ số đáp án hợp lệ (`answer < options.length`).
   - `loaders.ts`: dùng `import.meta.glob('../../data/*.json', { eager: true, import: 'default' })` cùng `createContentLoaders` để đọc `topics.json`, `words.json`, `sentences.json`; khi file chưa tồn tại (ví dụ `data/sentences.json` trước CT02) loader trả `[]` và không báo lỗi lúc build hay runtime.
   - `validator.ts` & `validate.cli.ts`: kiểm tra schema Zod, trùng `id` (topic/word/example/sentence pattern/line), trùng `order` topic, tối thiểu 500 từ (`DEFAULT_MIN_WORDS = 500`), toàn vẹn tham chiếu (`word.topic`, `confusables`, `sentence.topic`, `slots` `word:<id>`). Nếu `sentences.json` chưa có thì ghi cảnh báo bỏ qua; nếu có thì kiểm tra nghiêm ngặt.
   - `package.json`: nối `validate:data` chạy `src/content/validate.cli.ts` (compile qua `esbuild` có sẵn trong `vite` ra `node_modules/.cache/validate-data.mjs`) và cập nhật `"build": "npm run validate:data && tsc --noEmit && vite build"` để sai cấu trúc/trùng id/thiếu 500 từ sẽ fail build.
2. **Database layer (`src/db/`):**
   - `dexie.ts`: `KiddoDatabase` (Dexie v1) với 8 bảng và khoá đúng `docs/06` §9: `profiles` (`id`), `wordProgress` (`[profileId+wordId]`), `sessions` (`id`), `recordings` (`id`), `rewards` (`[profileId+stickerId]`), `ioeResults` (`id`), `mistakes` (`[profileId+questionKey]`), `missions` (`[profileId+date]`).
   - `repositories/*.ts`: CRUD và truy vấn theo hồ sơ cho cả 8 bảng (`profilesRepo` có xoá dây chuyền theo `profileId` trong transaction; `progressRepo.listDue` sắp xếp theo hộp thấp nhất rồi ngày `due`; `progressRepo.recordAttempt` cộng dồn `seen/correct/wrong` và `letterErrors`).
   - `backup.ts`: `exportProgressBundle`, `exportProgressJson` (hỗ trợ lọc `profileId` và tuỳ chọn `includeRecordings` mã hoá `Blob` base64), `importProgressJson` (validate bằng Zod `BackupPayloadSchema` và ghi trong transaction hỗ trợ `replace`/`merge`, từ chối file lỗi mà không làm mất dữ liệu hiện có), `clearAllDatabaseData`.
3. **Unit tests:**
   - `src/content/content.test.ts` (9 test): kiểm tra loader trên `data/` thật, loader trả `[]` khi thiếu file, validator pass với 24 chủ đề + 500 từ thật và fail khi `< 500` từ, trùng `id`, sai schema, sai tham chiếu `topic`/`confusables`/`slots`, cùng smoke check schema §4–§8.
   - `src/db/db.test.ts` (4 test): chạy trên `fake-indexeddb` cô lập từng test, kiểm tra toàn bộ 8 repositories, xoá dây chuyền theo profile, `listDue`, xuất/nhập JSON (cả `replace`, `merge`, `includeRecordings`), và từ chối backup lỗi không làm mất dữ liệu.

## File thay đổi / tạo mới
- `package.json`, `package-lock.json` — thêm `fake-indexeddb@^6.2.9` (devDependencies), cập nhật `validate:data` và `build`.
- `src/content/types.ts` — kiểu TypeScript cho toàn bộ schema `docs/06` §§1–8.
- `src/content/schemas.ts` — Zod schemas tương ứng `types.ts`.
- `src/content/loaders.ts` — loader `topics.json`, `words.json`, `sentences.json` (an toàn khi thiếu file).
- `src/content/validator.ts` — logic kiểm tra schema, trùng id, ≥ 500 từ, tham chiếu chéo.
- `src/content/validate.cli.ts` — CLI cho `npm run validate:data`.
- `src/content/index.ts` — barrel export cho `src/content`.
- `src/content/content.test.ts` — 9 unit test cho content layer.
- `src/db/types.ts` — kiểu dữ liệu 8 bảng IndexedDB và payload sao lưu JSON.
- `src/db/dexie.ts` — Dexie schema `docs/06` §9 và factory `createDatabase`.
- `src/db/utils.ts` — helper tạo ID và timestamp ISO.
- `src/db/repositories/{profiles,progress,sessions,recordings,rewards,ioeResults,mistakes,missions,index}.ts` — repositories cho 8 bảng.
- `src/db/backup.ts` — xuất/nhập JSON có kiểm tra Zod và `clearAllDatabaseData`.
- `src/db/index.ts` — barrel export cho `src/db`.
- `src/db/db.test.ts` — 4 unit test Dexie + repositories + export/import dùng `fake-indexeddb`.
- `HANDOFF.md` — thêm 1 dòng nhật ký FE02, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
- `reviews/FE02-report.md` — báo cáo hoàn thành FE02.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test` (`npx vitest run`):
  `Test Files  5 passed (5) | Tests  31 passed (31) | Duration 909ms`
  (`src/app/router.test.tsx`: 2, `src/audio/player.test.ts`: 8, `src/audio/recorder.test.ts`: 8, `src/content/content.test.ts`: 9, `src/db/db.test.ts`: 4)
- `npm run validate:data`:
  `WARN: sentences.json: file not found yet (skipped until CT02)`
  `PASS: 24 topics, 500 words (500 core), 0 sentence patterns` (exit code 0)
- `npm run build`:
  `npm run validate:data && tsc --noEmit && vite build` → `PASS: 24 topics, 500 words (500 core), 0 sentence patterns`, `✓ 70 modules transformed`, `✓ built in 581ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)`
- `npm run e2e`:
  `1 passed (1.9s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`)

## Lệch so với yêu cầu / nợ
- Không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`.
- **Thư viện mới:** thêm `fake-indexeddb` vào `devDependencies` để test Dexie trong Vitest (đã được cho phép trong prompt FE02; không đưa vào bundle production).
- **Dữ liệu `data/`:** `data/topics.json` (24 chủ đề) và `data/words.json` (500 từ, pack `core`) hiện pass toàn bộ kiểm tra Zod, duy nhất ID và tham chiếu chéo (`topic`, `confusables`). `data/sentences.json` chưa tồn tại (chờ CT02) nên loader trả `[]` và `validate:data` in cảnh báo bỏ qua; khi CT02 bổ sung `data/sentences.json`, `validate:data` sẽ tự động kiểm tra nghiêm ngặt.

## Câu hỏi cho Owner/Claude
- Không có.
