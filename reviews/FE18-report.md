STATUS: DONE
# FE18 — IOE generators (Q1–Q4, Q7, Q8), Adaptive, Exam & Mistakes — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/ioe/types.ts`: kiểu dữ liệu cho câu hỏi sinh tự động `Q1–Q4, Q7, Q8`, wrapper câu hỏi tĩnh, engine thích ứng, đề thi thử và sổ lỗi sai.
  - `src/ioe/generators/{helpers.ts,q1to4.ts,q7to8.ts,index.ts}`: bộ sinh câu hỏi `Q1–Q4, Q7, Q8` từ `words.json` và hàm chấm `checkIoeAnswer`.
  - `src/ioe/adaptive.ts`: thuật toán thích ứng `docs/07` §3.4 (trượt 20 câu theo `skill`/`type`, chọn 10 câu `6 + 3 + 1`, lên mức khi `>= 8/10`).
  - `src/ioe/exam.ts`: đọc cấu hình `data/ioe/exam-config.json` (có `DEFAULT_IOE_EXAM_CONFIG` khi chưa có file), dựng đề 3 cấp và chấm điểm/thống kê 5 kỹ năng yếu nhất.
  - `src/ioe/mistakes.ts`: sổ lỗi sai chu kỳ 1 và 3 ngày (`recordMistakeWrong`, `applyMistakeReview`, `selectDueMistakes`, `regenerateMistakeQuestion` đổi tranh/thứ tự đáp án).
  - `src/ioe/index.ts`: barrel export cho toàn bộ module `src/ioe/`.
  - Unit tests: `src/ioe/generators/generators.test.ts`, `src/ioe/adaptive.test.ts`, `src/ioe/exam.test.ts`, `src/ioe/mistakes.test.ts`.
  - `HANDOFF.md`: thêm 1 dòng nhật ký FE18, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
  - `reviews/FE18-report.md`: báo cáo hoàn thành FE18 (tạo sau cùng).
- **Phụ thuộc:** FE02 (`src/content/`, `src/db/types.ts`), FE03 (`src/practice/random.ts`, `src/practice/hiding.ts`, `src/srs/leitner.ts`), `data/words.json`. Chỉ làm logic thuần, không dựng giao diện; không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`.
- **Tiêu chí đạt (AC):** Đủ generators Q1–Q4, Q7, Q8 từ `words.json`; `adaptive.ts` đúng `docs/07` §3.4; `exam.ts` đọc cấu hình và có mặc định khi chưa có file; sổ lỗi sai chu kỳ 1 và 3 ngày có đổi tranh/thứ tự đáp án; hàm thuần + unit test pass; `npm run lint`, `test`, `build`, `e2e` pass.

## Đã làm
1. **Generators Q1–Q4, Q7, Q8 (`src/ioe/generators/`):**
   - `Q1` (`generateQ1`, `listening:vocab`): nghe → chọn 1 trong 4 tranh, ưu tiên `confusables` → cùng chủ đề → cùng cấp độ → toàn bộ kho từ, tránh từ `image.kind === 'none'` làm nhiễu khi từ đích có ảnh.
   - `Q2` (`generateQ2`, `listening:spelling`): nghe → điền chữ còn thiếu (mức 1 ẩn 1 chữ, mức 2 ẩn 2 chữ theo ưu tiên `selectHiddenIndices`) hoặc viết cả từ (mức 3 với bàn phím ảo thu gọn).
   - `Q3` (`generateQ3`, `reading:spelling`): nhìn tranh → điền chữ cái còn thiếu, giữ nguyên dấu cách/gạch nối/nháy đơn.
   - `Q4` (`generateQ4`, `vocab:anagram`): xáo trộn chữ cái có seed, bảo đảm khác thứ tự gốc khi từ có `>= 2` chữ cái khác nhau.
   - `Q7` (`generateQ7`, `vocab:odd_one_out`): chọn 3 từ cùng chủ đề (ưu tiên cùng từ loại `pos`) và 1 từ khác loại từ họ chủ đề không chồng lấn (`SEMANTIC_TOPIC_FAMILY`, tránh cặp dễ nhầm như `t10`/`t11`, `t12`/`t13`, `orange` vs `t13`), có fallback theo `pos` cho pool nhỏ.
   - `Q8` (`generateQ8`, `reading:matching`): nối từ–tranh (mặc định 4 cặp), xáo trộn cột phải khác cột trái khi `>= 2` cặp.
   - `generateIoeQuestion` & `checkIoeAnswer`: điều phối và chấm điểm thống nhất cho cả câu sinh tự động lẫn `IoeStaticQuestionWrapper`.
2. **Adaptive engine (`src/ioe/adaptive.ts`, `docs/07` §3.4):**
   - `computeAdaptiveStats` & `rankWeakestSkills`: trượt tối đa `20` câu gần nhất (`ADAPTIVE_WINDOW_SIZE = 20`) tính tỉ lệ đúng theo `skill` và `type`.
   - `shouldPromoteLevel` & `resolveAdaptiveLevel`: lên mức (`1 -> 2 -> 3`) khi đạt `>= 8/10` câu đúng ở mức hiện tại (`ADAPTIVE_PROMOTION_THRESHOLD = 8`, `ADAPTIVE_PROMOTION_WINDOW = 10`).
   - `selectAdaptiveRound`: chọn `10` câu gồm `6` câu từ `3` skill yếu nhất, `3` câu ở mức hiện tại, `1` câu ở mức kế tiếp (`6 + 3 + 1`), không trùng `questionKey` trong cùng lượt.
3. **Exam config, builder & scorer (`src/ioe/exam.ts`):**
   - `createIoeExamLoader` / `loadIoeExamConfig` / `loadStaticIoeQuestions`: dùng `import.meta.glob('../../data/ioe/*.json')` và `../../data/ioe/questions/*.json` (an toàn khi thư mục `data/ioe/` chưa tồn tại). Khi chưa có `exam-config.json` trả về `DEFAULT_IOE_EXAM_CONFIG` (3 cấp đề `1`, `2`, `3`: `20/25/30` câu, `900/1200/1500` giây) với `source: 'default'`; khi có file thì validate bằng `IoeExamConfigSchema`.
   - `allocateQuestionCountsByType` (largest-remainder) + `buildIoeExam`: chia đúng số câu theo tỉ trọng và tự bù bằng các dạng sinh từ `words.json` nếu câu hỏi tĩnh (`Q5/Q6/Q9–Q11`) chưa đủ.
   - `scoreIoeExam`: chấm bài, xuất `byType` (`[correct, total]` khớp `IoeResultRecord`), `bySkill`, tối đa `5` kỹ năng yếu nhất (`weakestSkills`, `docs/01` F24) và danh sách `wrongItems`.
4. **Sổ lỗi sai 1 và 3 ngày (`src/ioe/mistakes.ts`):**
   - `recordMistakeWrong`: ghi lỗi mới hoặc lặp lại, đặt `nextAsk = today + 1 ngày` (giai đoạn 1).
   - `applyMistakeReview`: trả lời đúng ở mốc 1 ngày → chuyển sang mốc `+3 ngày` (giai đoạn 2); đúng ở mốc 3 ngày → `resolved: true, record: null`; trả lời sai → quay lại mốc `+1 ngày` và tăng `count`.
   - `selectDueMistakes`: lọc `nextAsk <= today`, sắp theo hạn sớm nhất → `count` cao nhất.
   - `regenerateMistakeQuestion`: tái sinh câu hỏi từ `questionKey` với seed theo lần ôn để đổi tranh nhiễu và thứ tự đáp án (`docs/01` F23).
5. **Unit tests:** 20 test mới trong 4 file test (tổng toàn repo 14 file test / 79 test), gồm smoke test chạy trên toàn bộ 500 từ thật của `data/words.json`.

## File thay đổi / tạo mới
- `src/ioe/types.ts` — toàn bộ kiểu dữ liệu cho module `src/ioe/`.
- `src/ioe/generators/helpers.ts` — helper lọc từ hợp lệ, ảnh nhiễu, key câu hỏi, họ chủ đề Q7.
- `src/ioe/generators/q1to4.ts` — generators `Q1`, `Q2`, `Q3`, `Q4`.
- `src/ioe/generators/q7to8.ts` — generators `Q7`, `Q8`.
- `src/ioe/generators/index.ts` — `generateIoeQuestion`, `checkIoeAnswer`, re-exports.
- `src/ioe/adaptive.ts` — thuật toán thích ứng 20 câu, 6+3+1, lên mức >= 8/10.
- `src/ioe/exam.ts` — loader cấu hình (có mặc định), dựng đề thi thử 3 cấp, chấm điểm & 5 kỹ năng yếu.
- `src/ioe/mistakes.ts` — sổ lỗi sai chu kỳ 1 và 3 ngày + tái sinh đổi tranh/thứ tự đáp án.
- `src/ioe/index.ts` — barrel export `src/ioe`.
- `src/ioe/generators/generators.test.ts` — unit test Q1–Q4, Q7, Q8 & smoke test 500 từ thật.
- `src/ioe/adaptive.test.ts` — unit test adaptive engine.
- `src/ioe/exam.test.ts` — unit test exam config, builder, scorer.
- `src/ioe/mistakes.test.ts` — unit test sổ lỗi sai 1/3 ngày và tái sinh câu hỏi.
- `HANDOFF.md` — thêm 1 dòng nhật ký FE18, giữ nguyên `FIGMA WRITER: CODEX` và `REPO WRITER: NONE`.
- `reviews/FE18-report.md` — báo cáo hoàn thành FE18.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0)
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings)
- `npm run test`:
  `Test Files  14 passed (14) | Tests  79 passed (79) | Duration 1.63s`
- `npx vitest run --coverage --coverage.include="src/ioe/**/*.ts"`:
  `Test Files  14 passed (14) | Tests  79 passed (79)`
  ```text
  File            | % Stmts | % Branch | % Funcs | % Lines
  All files       |   88.93 |    72.21 |   94.02 |   88.67
   ioe            |   89.03 |    69.51 |    93.9 |   88.91
    adaptive.ts   |   89.71 |    72.27 |   92.59 |    89.8
    exam.ts       |   88.03 |    64.54 |   94.11 |   88.02
    mistakes.ts   |   90.78 |    73.21 |     100 |      90
    types.ts      |      80 |      100 |   66.66 |      80
   ioe/generators |   88.76 |    75.72 |   94.23 |   88.25
    helpers.ts    |   91.02 |    85.71 |     100 |   90.41
    index.ts      |   91.66 |    73.46 |    87.5 |    90.9
    q1to4.ts      |     100 |    92.68 |     100 |     100
    q7to8.ts      |   79.16 |     59.7 |   88.88 |   78.65
  ```
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 68 sentence patterns`
  `✓ 70 modules transformed`, `✓ built in 628ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)`
- `npm run e2e`:
  `1 passed (2.0s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`)

## Lệch so với yêu cầu / nợ
- Không có lệch. Không dựng giao diện, không cài thêm thư viện, không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- Hiện tại `data/ioe/exam-config.json` và `data/ioe/questions/*.json` chưa tồn tại (chờ CT06), nên `loadIoeExamConfig()` đang trả `DEFAULT_IOE_EXAM_CONFIG` và `buildIoeExam()` dùng ngân hàng sinh tự động từ `words.json`; khi CT06 bổ sung file vào `data/ioe/`, loader sẽ tự động đọc và validate bằng Zod.

## Câu hỏi cho Owner/Claude
- Không có.
