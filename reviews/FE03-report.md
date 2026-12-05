STATUS: DONE
# FE03 — SRS Leitner & Practice Logic (L1–L7, hiding, session) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/srs/`: `leitner.ts`, `index.ts`, `leitner.test.ts`.
  - `src/practice/`: `random.ts`, `types.ts`, `hiding.ts`, `generators.ts`, `session.ts`, `index.ts`, `random.test.ts`, `hiding.test.ts`, `generators.test.ts`, `session.test.ts`.
  - `package.json`, `package-lock.json`: thêm devDependency `@vitest/coverage-v8@4.1.12` để đo coverage Vitest (`vitest run --coverage`).
  - `HANDOFF.md`: thêm 1 dòng nhật ký FE03, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
  - `reviews/FE03-report.md`: báo cáo hoàn thành FE03 (tạo sau cùng).
- **Phụ thuộc:** FE02 (`src/content/types.ts`, `src/db/types.ts`), `data/words.json`. Chỉ làm logic thuần, không dựng giao diện; không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`.
- **Tiêu chí đạt (AC):** Thuật toán SRS Leitner (`docs/07` §3.1–3.2, `docs/01` F05), chọn chữ ẩn & nhiễu chữ cái (`docs/07` §3.3), generators L1–L7 (`docs/01` F04), session builder trộn từ cần ôn (`<= 10`, ưu tiên hộp thấp); hàm thuần, random có seed; unit test coverage logic >= 80%; `npm run lint`, `test`, `build`, `e2e` pass.

## Đã làm
1. **Leitner SRS (`src/srs/leitner.ts`, `src/srs/index.ts`):**
   - Định nghĩa khoảng ôn chuẩn: `1 -> 1`, `2 -> 3`, `3 -> 7`, `4 -> 14`, `5 -> 30` ngày (`LEITNER_INTERVAL_DAYS`) cùng các hàm ngày UTC thuần (`toIsoDate`, `addDays`) tránh lệch múi giờ/DST.
   - `introduceFromFlashcard`: đưa từ mới học flashcard vào hộp 1 (`due = today + 1`), hoặc tăng `seen` nếu đã có tiến độ.
   - `applyLeitnerReview` & `computeNextBoxAndDue`: `L1` chỉ đánh dấu đã gặp (không tăng hộp); từ `L2` trở lên trả lời đúng thì lên 1 hộp (tối đa hộp 5), sai thì về hộp 1 (`due = today + 1`); cộng dồn `seen/correct/wrong` và `letterErrors`.
   - `selectDueReviews`: lọc `due <= today`, sắp theo hộp thấp nhất trước → `due` sớm nhất → `wrong` nhiều nhất → `wordId`, giới hạn tối đa 10 từ (`DEFAULT_MAX_DUE_REVIEWS = 10`).
   - `getPracticeLevelsForBox`: ánh xạ hộp → cấp bài đúng `docs/07` §3.2 (`mới/1: L1,L2,L5`, `2: L2,L3,L6`, `3: L3,L4`, `4–5: L4,L7`).
2. **PRNG có seed (`src/practice/random.ts`):**
   - `hashSeed` (FNV-1a 32-bit), `deriveSeed`, `createRng` (Mulberry32 cục bộ) hỗ trợ `nextFloat`, `nextInt`, `shuffle`, `pickOne`, `pickMany` thuần hàm và lặp lại chính xác theo seed.
3. **Chọn chữ ẩn & chữ nhiễu (`src/practice/hiding.ts`):**
   - `selectHiddenIndices`: ưu tiên đúng 4 tầng `docs/07` §3.3: `(1) letterErrors` (hỗ trợ cả `"b>d"` lẫn `"b"`) → `(2) phonicsFocus` (hỗ trợ cả chữ đơn và âm ghép 2 chữ như `sh`, `ee`) → `(3) nguyên âm (a, e, i, o, u)` → `(4) ngẫu nhiên có seed`. Không bao giờ ẩn khoảng trắng, dấu gạch `-`, hay dấu nháy `'`; giữ ít nhất 1 chữ hiển thị cho từ `>= 2` chữ cái (vẫn xử lý an toàn từ 1 chữ như `I`, `a`).
   - `pickLetterDistractors`: ưu tiên chữ dễ nhầm (`b/d`, `p/q`, `m/n`, `e/a`, `i/e`, …) rồi mới tới chữ cái thường gặp, giữ viết hoa khi toàn bộ chữ mục tiêu viết hoa.
   - `buildFullWordSlots`: tạo slot giữ nguyên ký tự ngăn cách cố định cho `L4`/`L7`.
4. **Generators L1–L7 & kiểm tra đáp án (`src/practice/generators.ts`, `src/practice/types.ts`):**
   - `generateL1` (nghe chọn hình: 4 lựa chọn, ưu tiên `confusables`, loại từ `image.kind === 'none'` khỏi nhiễu khi từ chính có hình).
   - `generateL2` (thiếu 1 chữ) & `generateL3` (thiếu nguyên âm / 2 chữ): dùng `selectHiddenIndices` + thẻ chữ nhiễu.
   - `generateL4` (xếp chữ): xáo trộn thẻ chữ có seed, đảm bảo khác thứ tự gốc khi có `>= 2` chữ khác nhau, giữ cố định dấu cách/`-`/`'`.
   - `generateL5` (nối từ–hình) & `generateL6` (nối nửa từ/chữ đầu–hình): `buildHalfWordCue` tạo gợi ý nửa từ, tự mở rộng thêm 1 chữ nếu trùng tiền tố trong cùng lượt (vd `pen` vs `pig`), đảm bảo cột phải xáo trộn khác cột trái khi `>= 2` cặp.
   - `generateL7` (nghe viết cả từ): bàn phím ảo thu gọn chứa đủ chữ cái cần gõ + chữ nhiễu.
   - `generateExerciseForLevel` & `checkExerciseAnswer`: chấm điểm thuần cho L1–L7 và sinh danh sách `wrongSlotIndices` + `letterErrorKeys` dạng `"expected>actual"`.
5. **Session builder (`src/practice/session.ts`, `src/practice/index.ts`):**
   - `pickLevelForWord`: chọn cấp bài theo hộp SRS, tự loại cấp cần hình (`L1/L5/L6`) với từ `image.kind === 'none'`, ưu tiên đổi khác `lastLevel`.
   - `buildPracticeSession`: chế độ `topic` trộn đều từ chủ đề với tối đa 10 từ cần ôn (`due <= today`, hộp thấp trước); chế độ `review` (S07) chỉ lấy từ cần ôn và trả `isEmpty: true` khi không có từ; gom lượt nối `L5`/`L6` (tự bù bạn đồng hành có hình hoặc lùi về `L2`/`L3` khi pool `< 2` từ có hình).
   - `summarizeSession`: quy đổi độ chính xác thành 1–3 sao (không có trạng thái thất bại).
6. **Unit tests (`leitner.test.ts`, `random.test.ts`, `hiding.test.ts`, `generators.test.ts`, `session.test.ts`):**
   - Tổng 59 test pass (riêng FE03 bổ sung 28 test mới trong 5 file test, gồm smoke test chạy `L1/L2/L3/L4/L7` trên toàn bộ 500 từ thật của `data/words.json`).

## File thay đổi / tạo mới
- `package.json`, `package-lock.json` — thêm devDependency `@vitest/coverage-v8@4.1.12`.
- `src/srs/leitner.ts` — logic Leitner SRS (hộp 1–5, khoảng ôn, ánh xạ cấp bài, lọc từ đến hạn).
- `src/srs/index.ts` — barrel export cho `src/srs`.
- `src/srs/leitner.test.ts` — unit test cho `src/srs/leitner.ts`.
- `src/practice/random.ts` — PRNG có seed (`hashSeed`, `deriveSeed`, `createRng`).
- `src/practice/types.ts` — kiểu dữ liệu cho mask, L1–L7, session, kết quả chấm bài.
- `src/practice/hiding.ts` — thuật toán chọn chữ ẩn ưu tiên 4 tầng và sinh chữ nhiễu.
- `src/practice/generators.ts` — generators L1–L7, `buildHalfWordCue`, `checkExerciseAnswer`.
- `src/practice/session.ts` — `pickLevelForWord`, `buildPracticeSession`, `summarizeSession`.
- `src/practice/index.ts` — barrel export cho `src/practice`.
- `src/practice/{random,hiding,generators,session}.test.ts` — unit test cho toàn bộ module practice và 500 từ thật.
- `HANDOFF.md` — thêm 1 dòng nhật ký FE03, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
- `reviews/FE03-report.md` — báo cáo hoàn thành FE03.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  10 passed (10) | Tests  59 passed (59) | Duration 1.21s`
- `npx vitest run --coverage --coverage.include="src/srs/**/*.ts" --coverage.include="src/practice/**/*.ts"`:
  `Test Files  10 passed (10) | Tests  59 passed (59)`
  ```text
  File            | % Stmts | % Branch | % Funcs | % Lines
  All files       |   98.77 |    89.94 |    99.1 |   98.66
   practice       |   98.81 |    88.33 |      99 |   98.69
    generators.ts |   98.99 |    85.83 |     100 |   98.87
    hiding.ts     |     100 |    92.18 |     100 |     100
    random.ts     |     100 |    94.44 |     100 |     100
    session.ts    |   97.51 |    87.23 |   96.15 |   97.29
   srs            |   98.38 |    97.05 |     100 |   98.38
    leitner.ts    |   98.38 |    97.05 |     100 |   98.38
  Statements: 98.77% (563/570) | Branches: 89.94% (331/368) | Functions: 99.1% (111/112) | Lines: 98.66% (516/523)
  ```
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 0 sentence patterns`
  `✓ 70 modules transformed`, `✓ built in 582ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)`
- `npm run e2e`:
  `1 passed (1.9s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`)

## Lệch so với yêu cầu / nợ
- Không có lệch. Không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không dựng giao diện, không sửa `FIGMA WRITER`.
- **Thư viện mới:** cài thêm `@vitest/coverage-v8@4.1.12` vào `devDependencies` (đồng bộ phiên bản `vitest@4.1.12` có sẵn) để xuất báo cáo coverage theo yêu cầu task (`>= 80%`); không đưa vào bundle production.

## Câu hỏi cho Owner/Claude
- Không có.
