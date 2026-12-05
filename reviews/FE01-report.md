STATUS: DONE
# FE01 — Scaffold dự án web — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** cấu hình gốc (`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.gitignore`, `index.html`), icon PWA (`public/icons/pwa-icon.svg`), toàn bộ cây `src/` đúng `docs/07_ARCHITECTURE.md` §2 (`app/`, `styles/`, `features/S00..S12/`, và các barrel `index.ts` khung cho `content/`, `db/`, `audio/`, `srs/`, `practice/`, `ioe/`, `video/`, `components/`), test (`src/app/router.test.tsx`, `tests/e2e/flow.spec.ts`), ảnh chụp `reviews/screens/FE01/flow.png`, `HANDOFF.md`, `reviews/FE01-report.md`.
- **Phụ thuộc:** G-PLAN (D-002 stack đã `ACCEPTED`). Không đụng `docs/`, `prompts/`, `data/`, `design/`, `assets-src/`, `tools/`, `public/img/`, `public/audio/`, không sửa `FIGMA WRITER`.
- **Tiêu chí đạt (AC):** `npm run lint`, `npm run test`, `npm run build`, `npm run e2e` đều pass; S00–S12 chỉ là trang khung hiển thị `<ID> — <tên màn>` + link điều hướng theo luồng (không tự thiết kế UI); `tokens.css` có biến khởi điểm từ `docs/04` §2; nạp font Andika, Baloo 2, Nunito (OFL); PWA manifest + SW mặc định; E2E chụp `reviews/screens/FE01/flow.png` tại 1280×800.

## Đã làm
1. **Khởi tạo dự án & thư viện (thư mục gốc):** Vite + React 18 + TypeScript strict (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`).
   - **Dependencies (phiên bản thực tế cài đặt):**
     - `react@18.3.1`, `react-dom@18.3.1`
     - `react-router-dom@7.18.7`
     - `zustand@5.1.0`
     - `dexie@4.4.7`
     - `howler@2.2.4`
     - `zod@3.25.76`
     - `vite-plugin-pwa@2.0.0`
     - `@fontsource/andika@5.3.0` (License: `OFL-1.1`)
     - `@fontsource/baloo-2@5.3.0` (License: `OFL-1.1`)
     - `@fontsource/nunito@5.3.0` (License: `OFL-1.1`)
   - **DevDependencies (phiên bản thực tế cài đặt):**
     - `vite@7.3.8`, `@vitejs/plugin-react@5.2.0`, `typescript@5.9.3`
     - `vitest@4.1.12`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom@6.9.1`, `jsdom@26.1.0`
     - `@playwright/test@1.65.2` (cài thêm trình duyệt Chromium v1255)
     - `eslint@9.39.5`, `@eslint/js@9.39.5`, `typescript-eslint@8.74.0`, `eslint-plugin-react-hooks@5.2.0`, `eslint-plugin-react-refresh@0.4.26`, `globals@17.15.0`
     - `prettier@3.10.2`
     - `@types/react@18.3.32`, `@types/react-dom@18.3.7`, `@types/howler@2.2.13`, `@types/node@20.19.0`
   - *Ghi chú thư viện ngoài bảng tóm tắt `docs/07` §1:* `@fontsource/*` (yêu cầu mục 4 của FE01, OFL-1.1), `@vitejs/plugin-react` / `@eslint/js` / `typescript-eslint` / `eslint-plugin-*` / `globals` / `@types/*` / `@testing-library/jest-dom` là gói đồng hành chuẩn cho Vite + React + TS + ESLint 9 + Vitest.
2. **Cấu trúc thư mục đúng `docs/07_ARCHITECTURE.md` §2:** tạo đầy đủ `src/app`, `src/styles`, `src/content`, `src/db`, `src/audio`, `src/srs`, `src/practice`, `src/ioe`, `src/video`, `src/components`, `src/features/S00..S12`, `tests/e2e`.
3. **Router S00–S12 (`src/app/router.tsx`, `PracticeRoute.tsx`, `AppLayout.tsx`):**
   - `/` (S00), `/map` (S01), `/topic/:topicId` (S02), `/topic/:topicId/cards` (S03), `/practice/:sessionId` (S04 mặc định; S05 khi `?type=match`), `/practice/:sessionId/done` (S06), `/review` (S07), `/stickers` (S08), `/parent/gate` (S09), `/parent` (S10), `/parent/settings` (S11), và overlay S12 (`?overlay=s12`).
   - Mỗi trang chỉ hiển thị `<ID> — <tên màn>` và `<Link>` sang màn kế theo luồng, không tự thiết kế giao diện.
4. **Tokens & Fonts (`src/styles/tokens.css`, `fonts.css`, `global.css`):**
   - Khai báo đầy đủ biến màu, chữ, spacing, radius, shadow, touch target (`--touch-min: 64px`), lề tablet (`--margin-tablet: 32px`) theo `docs/04_DESIGN_SYSTEM.md` §2.
   - Nạp Andika (400, 700), Baloo 2 (700, 800), Nunito (400, 700) từ `@fontsource/*` (OFL-1.1), đã kiểm tra build đóng gói đủ subset `vietnamese` và `latin`.
5. **PWA cơ bản (`vite.config.ts`, `public/icons/pwa-icon.svg`):**
   - Cấu hình `VitePWA` (`registerType: 'autoUpdate'`), `manifest` tên `"Kiddo English"`, `theme_color`/`background_color` `#FFF9EC`, sinh `dist/manifest.webmanifest` và `dist/sw.js`.
6. **Scripts `package.json`:** `dev`, `build` (`tsc --noEmit && vite build`), `preview`, `test` (`vitest run`), `e2e` (`playwright test`), `lint` (`eslint .`), `format` (`prettier --write .`), `format:check`, `validate:data` (in `TODO FE02`), `tokens` (in `TODO FE05`).
7. **Test:**
   - Unit test `src/app/router.test.tsx` (2 test cases kiểm tra S00, S02, S05).
   - E2E `tests/e2e/flow.spec.ts` viewport 1280×800: `/` → `/map` → `/topic/t05` → chụp `reviews/screens/FE01/flow.png`.
8. **`.gitignore`:** chuẩn Node + `node_modules/`, `dist/`, `playwright-report/`, `test-results/`, `runs/`, v.v.

## File thay đổi / tạo mới
- `.gitignore`, `.prettierrc`, `.prettierignore`, `eslint.config.js`, `index.html`, `package.json`, `package-lock.json`, `playwright.config.ts`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` — cấu hình gốc dự án.
- `public/icons/pwa-icon.svg` — icon placeholder SVG cho PWA manifest (không chạm `public/img/` hay `public/audio/`).
- `src/main.tsx`, `src/vite-env.d.ts`, `src/test-setup.ts` — entry point & khai báo môi trường.
- `src/app/{App.tsx,AppLayout.tsx,ErrorBoundary.tsx,PracticeRoute.tsx,Providers.tsx,router.tsx,router.test.tsx}` — router, layout, providers, error boundary và unit test mẫu.
- `src/styles/{tokens.css,fonts.css,global.css}` — biến CSS khởi điểm và nạp font OFL.
- `src/{content,db,audio,srs,practice,ioe,video,components}/index.ts` — khung barrel theo `docs/07` §2.
- `src/features/S00`..`S12` (`*.tsx`, `*.module.css`) — trang khung S00–S12 theo `docs/03` §1.
- `tests/e2e/flow.spec.ts` — kịch bản E2E Playwright 1280×800.
- `reviews/screens/FE01/flow.png` — ảnh chụp màn hình cuối luồng E2E (`/topic/t05`).
- `HANDOFF.md` — cập nhật nhật ký và trả `REPO WRITER: NONE`.

## Bằng chứng
- `npm run format:check`:
  `All matched files use Prettier code style!`
- `npm run lint`:
  `> eslint .` → exit code 0 (0 errors, 0 warnings).
- `npm run test`:
  `Test Files  1 passed (1) | Tests  2 passed (2) | Duration 1.04s`
- `npm run build`:
  `tsc --noEmit && vite build` → `✓ 70 modules transformed`, `✓ built in 623ms`, `PWA v2.0.0 mode generateSW precache 6 entries (250.32 KiB)` (`dist/sw.js`, `dist/manifest.webmanifest`).
- `npm run e2e`:
  `1 passed (12.5s)` (`[chromium] › tests\e2e\flow.spec.ts:5:1 › navigates S00 -> S01 (/map) -> S02 (/topic/t05) and captures flow.png`).
- `npm run validate:data` → `TODO FE02`
- `npm run tokens` → `TODO FE05`
- Ảnh chụp: `reviews/screens/FE01/flow.png` (1280×800, hiển thị `S02 — Đảo chủ đề: lộ trình trạm (t05)` cùng link sang S03 và quay lại S01).

## Lệch so với yêu cầu / nợ
- Không có lệch. Ghi chú: `eslint.config.js` và `.prettierignore` loại trừ các thư mục ngoài phạm vi Antigravity (`design/`, `tools/`, `data/`, `docs/`, `prompts/`, `reviews/`, `public/`, `runs/`) để tránh lỗi parse các script JS tạm trong `design/`.
- Các module logic (`content`, `db`, `audio`, `srs`, `practice`, `ioe`, `video`, `components`) đang ở mức khung `index.ts` để phục vụ FE02–FE05+.

## Câu hỏi cho Owner/Claude
- Không có.
