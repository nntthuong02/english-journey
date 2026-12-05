STATUS: DONE
# FE05 — Tokens + component lõi theo Figma DS02 — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:** `package.json` (script `tokens`), `src/styles/{tokensGenerator.ts,tokens.cli.ts,tokensGenerator.test.ts,tokens.css,global.css}`, `src/components/*` (toàn bộ component lõi `docs/04` §3 + `ProfileCard`, `WordImage`, `phonics`), `src/features/DevComponents/{DevComponentsPage.tsx,DevComponentsPage.module.css}`, `src/app/router.tsx` (thêm `/dev/components`), `tests/e2e/components.spec.ts`, `reviews/screens/FE05/*.png`, `HANDOFF.md`, `reviews/FE05-report.md`.
- **Phụ thuộc:** DS02 (`PASS với sửa nhỏ`), `design/tokens.json`, `design/exports/DS02/*.png`, `public/img/{ui,mascot,islands,words}/`. Không sửa `data/`, `docs/`, `prompts/`, `tools/`, `design/`, `public/img/`, `public/audio/`, không sửa dòng `FIGMA WRITER`.
- **Tiêu chí đạt (AC):** `npm run tokens` sinh `src/styles/tokens.css` từ `design/tokens.json`; font Andika, Baloo 2, Nunito tự host (OFL); đủ component lõi `docs/04` §3 với variants/state, hover, focus bàn phím; trang `/dev/components` responsive desktop (≥1280), tablet (768–1279), mobile (<768); từ chưa có ảnh dùng ô giữ chỗ gọn gàng; `npm run lint`, `test`, `build`, `e2e` pass; chụp Playwright 1440×900, 1280×800, 390×844 và tự mở xem.

## Đã làm
1. **Sinh CSS variables từ `design/tokens.json` (`npm run tokens`):**
   - Tạo `src/styles/tokensGenerator.ts` (validate bằng `zod`, chuyển 47 Variables + 7 `textStyles` + `touchMin: 64` thành CSS custom properties, bổ sung token bóng, focus ring và margin responsive `48 / 32 / 16`) và `src/styles/tokens.cli.ts`.
   - Cập nhật script `"tokens"` trong `package.json` chạy esbuild + node sinh `src/styles/tokens.css`.
   - Kiểm tra font tự host qua `@fontsource/andika` (400, 700), `@fontsource/baloo-2` (700, 800), `@fontsource/nunito` (400, 700) trong `src/styles/fonts.css` — build đóng gói đủ subset `vietnamese` và `latin` dưới dạng `.woff2`/`.woff`. Cập nhật `src/styles/global.css` với `:focus-visible` focus ring và `prefers-reduced-motion`.
2. **Component lõi `docs/04` §3 (`src/components/`):**
   - `Button` (`primary`, `secondary`, `icon`; `kid`/`compact`; `pressed`, `disabled`, hover, `:focus-visible`).
   - `AudioButton` (`normal` dùng `/img/ui/speaker.png`, `slow` dùng `/img/ui/turtle_speed.png`; `idle`, `playing`).
   - `RecordButton` (`idle`, `recording` pulse đỏ, `has-recording` chấm xanh, `playing`; icon micro SVG).
   - `Flashcard` (`front`/`back`, lật bằng chuột hoặc bàn phím không lồng nút, mặt sau tô màu theo âm `phonics.ts`: nguyên âm / phụ âm / âm ghép, IPA, nghĩa Việt, câu ví dụ, `AudioButton`).
   - `LetterTile` (`default`, `selected`, `correct`, `wrong`, `hidden-slot`, `disabled`, kèm ký hiệu `✓`/`✕` hỗ trợ nhận diện ngoài màu).
   - `PictureCard` (`default`, `selected`, `correct`, `wrong`, ảnh 1:1 trên nền trắng, huy hiệu `/img/ui/check.png`).
   - `MatchLine` (SVG `dragging`, `correct`, `wrong` với 2 đầu tròn).
   - `ProgressBar` & `ProgressDots` (chuẩn `role="progressbar"` và danh sách bước).
   - `FeedbackToast` (`correct`, `try-again` nền `#FFB020` chữ tối `#1F2A44` đảm bảo tương phản cao, `hint`).
   - `RewardModal` (`star`, `sticker`, hỗ trợ inline preview và modal overlay đóng bằng `Escape`).
   - `TopBarKid` (`home`, `subpage`, dùng ảnh `/img/ui/{avatar_kid,star,speaker,sticker_album,parent_gear}.png`, tự xuống dòng gọn trên mobile 390px).
   - `IslandNode` (`locked`, `current`, `done`, `review-badge`, ảnh `/img/islands/t01..t08.png` và ô giữ chỗ cho đảo > T08).
   - `StationNode` (`locked`, `open`, `done`, `today`, nhãn pill tách bạch không chồng chữ).
   - `Mascot` (`hello`, `cheer`, `hint`, `sad-soft`, `sleep` dùng `/img/mascot/*.png`, hỗ trợ `speech` bubble).
   - `VirtualKeyboard` (`subset` ít phím và `qwerty` chuẩn 3 hàng `QWERTYUIOP` / `ASDFGHJKL` / `ZXCVBNM`, co giãn vừa 390px không tràn ngang).
   - `ParentCard` (`default`, `highlight`) & `Chart` (biểu đồ cột responsive).
   - `SubtitleKaraoke` (`full`, `keywords`, `hidden`, highlight theo `activeWordIndex` hoặc `timings` + `currentTimeSec`).
   - `ProfileCard` (`profile`, `add`, `selected`) & `WordImage` (ô giữ chỗ gọn gàng khi thiếu ảnh trong `public/img/words/`).
3. **Trang `/dev/components` (`src/features/DevComponents/DevComponentsPage.tsx`):**
   - Đăng ký route `/dev/components` trong `src/app/router.tsx`.
   - Trưng bày toàn bộ component lõi đủ variants/state, có tương tác thật (chọn hồ sơ, lật flashcard, gõ bàn phím ảo, bật/tắt audio/record, mở/đóng `RewardModal`).
4. **Unit test & E2E Playwright:**
   - `src/styles/tokensGenerator.test.ts`: kiểm tra sinh biến CSS từ `design/tokens.json` và schema lỗi.
   - `src/components/components.test.tsx`: kiểm tra `segmentPhonics` và render/tương tác của toàn bộ component lõi + `DevComponentsPage`.
   - `tests/e2e/components.spec.ts`: kiểm tra font (`Andika`, `Baloo 2`, `Nunito`), `scrollWidth <= innerWidth`, không ảnh vỡ, focus/Enter lật flashcard, mở/Escape đóng `RewardModal`, chụp ảnh `1440x900`, `1280x800`, `390x844`.

## File thay đổi / tạo mới
- `package.json` — cập nhật script `"tokens"`.
- `src/styles/tokensGenerator.ts`, `src/styles/tokens.cli.ts`, `src/styles/tokensGenerator.test.ts` — trình sinh token CSS từ `design/tokens.json` và unit test.
- `src/styles/tokens.css`, `src/styles/global.css` — token CSS sinh tự động và quy tắc `:focus-visible`, `prefers-reduced-motion`, chống tràn ngang.
- `src/components/` — `phonics.ts`, `WordImage.{tsx,module.css}`, `Button.{tsx,module.css}`, `AudioButton.{tsx,module.css}`, `RecordButton.{tsx,module.css}`, `Flashcard.{tsx,module.css}`, `LetterTile.{tsx,module.css}`, `PictureCard.{tsx,module.css}`, `MatchLine.{tsx,module.css}`, `Progress.{tsx,module.css}`, `FeedbackToast.{tsx,module.css}`, `RewardModal.{tsx,module.css}`, `TopBarKid.{tsx,module.css}`, `IslandNode.{tsx,module.css}`, `StationNode.{tsx,module.css}`, `Mascot.{tsx,module.css}`, `VirtualKeyboard.{tsx,module.css}`, `ParentCard.{tsx,module.css}`, `Chart.{tsx,module.css}`, `SubtitleKaraoke.{tsx,module.css}`, `ProfileCard.{tsx,module.css}`, `index.ts`, `components.test.tsx`.
- `src/features/DevComponents/{DevComponentsPage.tsx,DevComponentsPage.module.css}` — trang `/dev/components`.
- `src/app/router.tsx` — thêm route `dev/components`.
- `tests/e2e/components.spec.ts` — E2E Playwright 3 viewport + tương tác bàn phím.
- `reviews/screens/FE05/dev-components-{1440x900,1280x800,390x844}.png` — ảnh chụp kiểm tra responsive.
- `HANDOFF.md`, `reviews/FE05-report.md` — cập nhật nhật ký và báo cáo hoàn thành.

## Bằng chứng
- `npm run tokens`:
  `Generated G:\Workspace\html\English\src\styles\tokens.css from G:\Workspace\html\English\design\tokens.json` (exit code 0).
- `npm run format:check`:
  `All matched files use Prettier code style!` (exit code 0).
- `npm run lint`:
  `> eslint .` (exit code 0, 0 errors, 0 warnings).
- `npm run test`:
  `Test Files  18 passed (18) | Tests  108 passed (108) | Duration 2.30s`
- `npm run build`:
  `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 114 modules transformed` · `✓ built in 762ms` · `PWA v2.0.0 mode generateSW precache 6 entries (312.41 KiB)` (đã đóng gói đầy đủ font woff2/woff của Andika, Baloo 2, Nunito).
- `npm run e2e`:
  `5 passed (3.4s)` (`flow.spec.ts` + 4 test trong `components.spec.ts` tại `1440x900`, `1280x800`, `390x844` và kiểm tra bàn phím).
- Ảnh chụp đã mở xem trực tiếp:
  - `reviews/screens/FE05/dev-components-1440x900.png` — bố cục 1200px căn giữa gọn, không tràn ngang, không chồng chữ.
  - `reviews/screens/FE05/dev-components-1280x800.png` — hiển thị cân đối, đúng tỷ lệ token DS02.
  - `reviews/screens/FE05/dev-components-390x844.png` — xếp 1–2 cột hợp lý, TopBarKid tự xuống dòng sạch không cắt tên, VirtualKeyboard QWERTY 10 phím/hàng vừa khít chiều rộng 390px, không tràn ngang.

## Lệch so với yêu cầu / nợ
- Không có thư viện mới nào được cài thêm.
- Lưu ý đồng bộ thiết kế: ảnh export `Component-VirtualKeyboard.png` trong DS02 có phím `Z` đặt nhầm ở cuối hàng 2; code thực tế trong `VirtualKeyboard.tsx` dùng bố cục QWERTY chuẩn (`QWERTYUIOP` / `ASDFGHJKL` / `ZXCVBNM`).
- `FeedbackToast` biến thể `try-again` giữ nền `--color-accent` (`#FFB020`) nhưng dùng màu chữ `--color-text` (`#1F2A44`) thay cho chữ trắng để đạt tỷ lệ tương phản văn bản theo `docs/04` §2.

## Câu hỏi cho Owner/Claude
- Không có.
