STATUS: DONE
# FIXCHECK — Chấm ngay khi chọn đáp án / điền đủ ô — vòng r1 — 2026-12-06

## Đã làm
Rà toàn bộ các màn bài tập/quiz trong `src/features` và chuyển sang chấm ngay khi chọn đáp án hoặc hoàn thành phần cuối của bài nhiều phần, bỏ nút Check/Kiểm tra, giữ nút sang câu tiếp và chặn cộng điểm/sao lặp:

| Màn hình | Trước | Sau |
|---|---|---|
| **S04 · PracticeScreen** (`L1` nghe chọn 1 đáp án) | Chọn tranh xong phải bấm `Check` mới chấm và hiện đúng/sai; sai bấm `Try again`. | Chạm đáp án chấm ngay (màu + âm `Great job!` + toast), bỏ nút `Check`/`Try again`, giữ nút `Next` khi đúng; `checkedIndicesRef` + guard `viewState === 'correct'` chặn cộng SRS/item lặp. |
| **S04 · PracticeScreen** (`L2`, `L3`, `L4` điền chữ cái; `L7` nghe & gõ) | Điền đủ ô chữ hoặc gõ đủ từ xong phải bấm `Check` mới chấm. | Tự chấm ngay khi điền đủ ô cuối (`L2`–`L4`) hoặc gõ đủ chữ cái cuối (`L7`); bỏ nút `Check`/`Try again`, sai vẫn xoá ô/Backspace để làm lại; giữ `Next` khi đúng. |
| **S05 · MatchScreen** (`L5`, `L6` nối cặp từ – tranh/nghĩa) | Nối đủ cặp xong phải bấm `Check` mới chấm. | Tự chấm ngay khi nối xong cặp cuối cùng; bỏ nút `Check`, sai nối lại cặp khác tự chấm lại; `checkedRoundsRef` chặn ghi SRS lặp; giữ `Next` khi đúng. |
| **S13 · DialogScreen** (chọn câu trả lời hội thoại) | Đã chấm ngay khi chạm lựa chọn (`handleSelectChoice`), không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |
| **S15 · StoryQuizScreen** (câu hỏi đọc hiểu sau truyện) | Đã chấm ngay khi chạm phương án (`handleChooseOption`), không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |
| **S16 · PictureMapScreen** (xếp thứ tự tranh truyện) | Xếp đủ 4 tranh vào 4 ô phải bấm `Kiểm tra thứ tự`. | Tự chấm ngay khi đặt đủ tranh vào ô cuối cùng (hiện toast + phát `Great job!` nếu đúng); bỏ nút `Kiểm tra thứ tự`, giữ `In phiếu (PDF)` và `Sang Mind Map`. |
| **S17 · MindMapScreen** (điền nhánh sơ đồ) | Đã chấm ngay khi chọn chip (`handlePickChip`), không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |
| **S19 · PhonicsScreen** (ghép âm / chọn từ) | Chạm chữ/âm/lựa chọn phản hồi ngay, không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |
| **S20 · GamesScreen** (5 mini-game) | Chạm thẻ/bong bóng/lựa chọn chấm ngay, không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |
| **S24 · IoePracticeScreen** (`Q1`–`Q11` luyện IOE) | Chọn A/B/C/D (`Q1, Q6, Q7, Q9, Q10, Q11`) hoặc ghép đủ chữ/từ/cặp (`Q2–Q5, Q8`) xong phải bấm `Kiểm tra`. | Câu một lựa chọn chấm ngay khi bấm đáp án; bài nhiều phần tự chấm ngay khi điền đủ chữ cuối (`Q2–Q4`), xếp đủ từ (`Q5`), nối đủ cặp (`Q8`) qua `isIoeAnswerComplete`. Bỏ nút `Kiểm tra`, giữ `Câu tiếp theo`/`Làm lại`/`Đổi câu khác`; chặn đổi/chấm lặp khi `feedback === 'correct'` và giữ `checkedKeysThisMount` chống cộng sao/attempt hai lần. |
| **S25 · IoeExamScreen** (thi thử IOE tính giờ — ngoại lệ) | Ghi nhận lựa chọn ngay vào state + palette `Đã trả lời`, không lộ đúng/sai trước khi nộp, giữ `Nộp bài`. | Giữ nguyên đúng ngoại lệ yêu cầu. |
| **S27 · IoeMistakesScreen** (ôn sổ lỗi sai IOE) | Chọn/điền xong phải bấm `Kiểm tra`. | Tự chấm ngay khi chọn đáp án hoặc hoàn thành phần cuối (`isIoeAnswerComplete`), bỏ nút `Kiểm tra`, giữ `Hoàn thành câu này`; thêm `awardedKeysRef` + chặn đổi khi `feedback === 'correct'` để không cộng sao 2 lần. |
| **S28 · IoeKeyboardScreen** (luyện chuột/bàn phím/loa) | Phản hồi trực tiếp khi thao tác, không có nút Check. | Giữ nguyên (đã đạt yêu cầu). |

## File thay đổi / tạo mới
- `src/features/shared/ioeHelpers.ts` — thêm helper `isIoeAnswerComplete(question, answer)` kiểm tra đủ đáp án cho `Q1`–`Q11`.
- `src/features/S04/PracticeScreen.tsx` — chấm ngay cho `L1`, `L2–L4`, `L7`; bỏ nút `Check`/`Try again`.
- `src/features/S05/MatchScreen.tsx` — tự chấm ngay khi nối đủ cặp `L5`/`L6`; bỏ nút `Check`.
- `src/features/S16/PictureMapScreen.tsx` — tự chấm ngay khi đặt đủ tranh vào các ô; bỏ nút `Kiểm tra thứ tự`.
- `src/features/S24/IoePracticeScreen.tsx` — tự chấm ngay qua `isIoeAnswerComplete`, chặn bấm lặp sau khi đúng, bỏ nút `Kiểm tra`.
- `src/features/S27/IoeMistakesScreen.tsx` — tự chấm ngay qua `isIoeAnswerComplete`, thêm `awardedKeysRef` chống cộng sao 2 lần, bỏ nút `Kiểm tra`.
- `src/features/S03/S03toS07.test.tsx` — cập nhật assertion bỏ `Check`/`Try again`, thêm kiểm tra không cộng SRS lặp khi gõ thêm sau lúc đúng.
- `src/features/S13/S13toS18.test.tsx` — cập nhật test `S16` tự chấm khi đặt đủ 4 ô.
- `src/features/S23/S23toS28.test.tsx` — cập nhật test `S24`, thêm test không cộng sao hai lần khi bấm lặp đáp án đúng.
- `tests/e2e/ui07.spec.ts`, `tests/e2e/ui23.spec.ts`, `tests/e2e/wire1.spec.ts`, `tests/e2e/wire2.spec.ts`, `tests/e2e/wire3.spec.ts` — cập nhật luồng E2E không bấm `Check`/`Kiểm tra`/`Kiểm tra thứ tự`.
- `reviews/FIXCHECK-report.md` — báo cáo task FIXCHECK.

## Bằng chứng
- `npm run lint`: PASS (exit 0)
- `npm run test`: PASS — 28 files, 162/162 tests passed
- `npm run build`: PASS — `validate:data` (24 topics, 500 words, 68 sentence patterns) + `tsc --noEmit` + `vite build`
- `npm run e2e`: PASS — 34/34 Playwright tests passed (22.1s)

## Lệch so với yêu cầu / nợ
- Không có. Không commit/push theo yêu cầu.

## Câu hỏi cho Owner/Claude
- Không có.
