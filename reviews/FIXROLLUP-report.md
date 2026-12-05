STATUS: BLOCKED
# FIXROLLUP — Thay rollup native bằng @rollup/wasm-node — vòng r1 — 2026-12-06
## Đã làm
- Kiểm tra phiên bản `rollup` đang khoá: `4.70.0` (qua `npm ls rollup --depth=1`).
- Thêm `"overrides": { "rollup": "npm:@rollup/wasm-node@4.70.0" }` vào `package.json`.
- Xoá `package-lock.json` và `node_modules/rollup`, chạy `npm install` để npm áp dụng override (`added 1 package, removed 2 packages`). Xác nhận `node_modules/rollup/package.json` là `@rollup/wasm-node` phiên bản `4.70.0`.
- Không thay đổi cài đặt bảo mật Windows, không tắt Smart App Control. Không ghi nhận thư viện native nào khác bị chặn (`esbuild` trong `validate:data` chạy bình thường).
## File thay đổi / tạo mới
- `package.json` — thêm `overrides.rollup = "npm:@rollup/wasm-node@4.70.0"`
- `package-lock.json` — cập nhật lockfile theo override `@rollup/wasm-node@4.70.0`
- `reviews/FIXROLLUP-report.md` — báo cáo task FIXROLLUP
- `HANDOFF.md` — thêm 1 dòng nhật ký
## Bằng chứng
- `npm run lint`: PASS (exit code 0).
- `npm run build`: PASS (`validate:data`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns`; `tsc --noEmit`; `vite build` 333 modules, `dist/sw.js` generated).
- `npm run dev -- --port 5179`: khởi động được, `Invoke-WebRequest http://localhost:5179/` trả `HTTP 200, length=677`, đã tắt server bằng `taskkill`.
- `npm test` (`vitest run`): chạy được toàn bộ 28 test files (không còn lỗi `ERR_DLOPEN_FAILED` của Rollup), kết quả **160/161 pass, 1 fail** (exit code 1):
  - `src/features/S13/S13toS18.test.tsx:136` (`S15 StoryQuizScreen validates story quiz answers and navigates to S16`): tìm nút `'Sang Picture Map'` ngay sau câu 1 nhưng hiện tại nút là `'Câu tiếp theo'` (`aria-valuemax="3"`). Nguyên nhân do task `CT08` trước đó đã cập nhật `st_t05_lost_pencil` lên đủ 3 câu quiz, ngoài phạm vi `FIXROLLUP` nên chưa tự sửa test này.
## Lệch so với yêu cầu / nợ
- Tiêu chí nghiệm thu yêu cầu `npm test` qua, hiện còn 1 test fail ở `src/features/S13/S13toS18.test.tsx:136` do dữ liệu `CT08`.
## Câu hỏi cho Owner/Claude
- Giao tiếp task sửa `src/features/S13/S13toS18.test.tsx` (trả lời đủ 3 câu quiz của `st_t05_lost_pencil` trước khi bấm `'Sang Picture Map'`) hay cho phép sửa luôn trong vòng r2 của `FIXROLLUP`?
