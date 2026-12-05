STATUS: DONE
# UI19 — Màn S19–S22 (Phonics, Mini Game Hub + 5 game, Nhiệm vụ, Thú cưng ảo) — vòng r1 — 2026-12-05

## Plan
- **Phạm vi file tạo/sửa:**
  - `src/assets/placeholder/{PhonicsArtSvg.tsx,GameArtSvg.tsx,MissionPetSvg.tsx,index.ts}` — bộ SVG minh hoạ phong cách đảo nhiệt đới, viền navy `#1F2A44` cho Phonics (4 gói + vỗ tay âm tiết), Game Hub (5 icon game, mặt sau thẻ Memory, cảnh lớp học tương tác I Spy 6 đồ vật, minh hoạ động tác Simon Says), Nhiệm vụ ở nhà, và Thú cưng ảo 3 cấp + icon chăm sóc.
  - `src/features/S19/{PhonicsScreen.tsx,PhonicsScreen.module.css,S19toS22.test.tsx}` — S19 Phonics (`/phonics`, `/phonics/:pack`) và unit/integration test S19–S22.
  - `src/features/S20/{GamesScreen.tsx,GamesScreen.module.css}` — S20 Mini game hub + 5 game (`/games`, `/games/:gameId`).
  - `src/features/S21/{MissionsScreen.tsx,MissionsScreen.module.css}` — S21 Tiếng Anh quanh em (`/missions`).
  - `src/features/S22/{PetScreen.tsx,PetScreen.module.css}` — S22 Thú cưng ảo (`/pet`).
  - `src/app/router.tsx` — nối route `/phonics`, `/phonics/:pack`, `/games`, `/games/:gameId`, `/missions`, `/pet`.
  - `tests/e2e/ui19.spec.ts`, `reviews/screens/UI19/*.png` — Playwright E2E, kiểm tra font/overflow/ảnh ở `1440x900`, `1280x800`, `768x1024`, `390x844` và chụp 34 ảnh viewport (`1280x800` & `390x844`).
  - `HANDOFF.md`, `reviews/UI19-report.md` — nhật ký và báo cáo UI19.
- **Đối chiếu & ranh giới:** `DECISIONS.md` (D-019), `docs/01_PRD.md`, `docs/02_CURRICULUM.md`, `docs/03_SCREEN_INVENTORY.md`, `docs/04_DESIGN_SYSTEM.md` (§8), `docs/06_DATA_SCHEMA.md`, `docs/07_ARCHITECTURE.md`. Không sửa `data/`, `docs/`, `design/`, `prompts/`, `tools/`, `public/img/`, `public/audio/`. Không cài thư viện mới.

## Đã làm
1. **Minh hoạ SVG & tái dùng dữ liệu/ảnh thật:**
   - Vẽ bộ SVG đường nét navy `#1F2A44`, màu tươi trong `src/assets/placeholder/` (`PhonicsArtSvg.tsx`, `GameArtSvg.tsx`, `MissionPetSvg.tsx`), không dùng emoji hay ô xám trống.
   - Tra cứu từ thật từ `data/words.json` qua `buildWordLookup()`, tự động nhận ảnh thật ở `public/img/words/<id>.webp` qua `getWordImageSrc()` + `WordImage`.
2. **S19 — Phonics (`/phonics`, `/phonics/:pack`):**
   - Hỗ trợ đủ 4 state (`?state=alphabet|cvc|digraphs|rhyme` và `:pack`): Bảng 26 chữ cái phân biệt màu nguyên âm/phụ âm + thẻ chi tiết loa thường/rùa 🐢; Ghép CVC 5 nguyên âm bằng `LetterTile` + đọc từng âm/cả từ; Âm ghép & nguyên âm đôi tô màu `segmentPhonics` + mini quiz; Ghép vần & đếm nhịp âm tiết.
3. **S20 — Mini game hub + 5 game (`/games`, `/games/:gameId`):**
   - Hỗ trợ đủ 6 state (`?state=hub|memory|bingo|bubble|ispy|simonsays`): Hub 5 trò chơi; Memory lật thẻ 4 cặp tìm hình–chữ; Listen Bingo 3×3 dùng bộ 9 ảnh thật `t05`; Bubble Pop bắn bong bóng theo hình/loa; I Spy cảnh lớp học SVG tương tác + nút chạm nhanh 6 đồ vật; Simon Says với `Mascot` + `SimonActionSvg` + 2 nút quyết định lớn.
4. **S21 — Tiếng Anh quanh em (`/missions`):**
   - Hỗ trợ đủ 3 state (`?state=today|waiting|done`): danh sách nhiệm vụ hằng ngày có nút nghe mẫu câu, luồng bé báo xong → chờ phụ huynh xác nhận → hoàn thành (+2 sao), kèm khung 6 nhãn dán đồ vật trong nhà in được (`In nhãn dán (PDF)` qua `window.print()`).
5. **S22 — Thú cưng ảo (`/pet`):**
   - Hỗ trợ đủ 4 state (`?state=stage1|stage2|stage3|feeding`): Bé Rùa Nở (Cấp 1), Rùa Thám Hiểm (Cấp 2), Thuyền Trưởng Đảo (Cấp 3), hiển thị ví sao, thanh điểm trưởng thành, 3 nút chăm sóc bằng sao và trạng thái hiệu ứng sao/tim khi cho ăn.
6. **Kiểm tra ảnh & sửa lỗi bố cục:**
   - Mở xem trực tiếp ảnh chụp `1280x800` và `390x844` trong `reviews/screens/UI19/`:
     - Phát hiện ô giữ chỗ `WordImage` ở phần nhãn dán S21 bị giãn cao quá khung `64×64` do `min-height: 96px` mặc định -> thêm `.labelThumb .labelThumbImg { min-height: 0; padding: 4px; gap: 0; }` và `placeholderLabel=""` để 6 nhãn dán gọn trong khung đứt nét.
     - Phát hiện S20 Simon Says có khoảng trống dọc lớn trên desktop và bị ép 2 cột chật trên mobile `390px` -> căn giữa dọc trên desktop và chuyển `flex-direction: column` cho `.simonStage` trên mobile `<768px`.
     - Thêm `<clipPath>` bo góc cho khung cảnh SVG `PetStageSvg` trên S22 và nâng nút chính trên S19 CVC, S20 Hub/I Spy lên cỡ chuẩn `>= 64px`.

## File thay đổi / tạo mới
- `src/assets/placeholder/{PhonicsArtSvg.tsx,GameArtSvg.tsx,MissionPetSvg.tsx,index.ts}` — SVG minh hoạ S19–S22.
- `src/features/S19/{PhonicsScreen.tsx,PhonicsScreen.module.css,S19toS22.test.tsx}` — S19 Phonics và bộ test S19–S22.
- `src/features/S20/{GamesScreen.tsx,GamesScreen.module.css}` — S20 Mini Game Hub + 5 mini game.
- `src/features/S21/{MissionsScreen.tsx,MissionsScreen.module.css}` — S21 Tiếng Anh quanh em + nhãn dán PDF.
- `src/features/S22/{PetScreen.tsx,PetScreen.module.css}` — S22 Thú cưng ảo 3 cấp.
- `src/app/router.tsx` — thêm route `/phonics`, `/phonics/:pack`, `/games`, `/games/:gameId`, `/missions`, `/pet`.
- `tests/e2e/ui19.spec.ts` — E2E kiểm tra luồng tương tác, font, overflow ở `1440x900`, `1280x800`, `768x1024`, `390x844` và chụp 34 ảnh vào `reviews/screens/UI19/`.
- `reviews/screens/UI19/*.png` — 34 ảnh viewport `1280x800` & `390x844` cho S19–S22.
- `HANDOFF.md`, `reviews/UI19-report.md` — nhật ký và báo cáo UI19.

## Bằng chứng
- `npm run lint`: `> eslint .` (exit 0, 0 errors, 0 warnings).
- `npm run test`: `Test Files  24 passed (24) | Tests  134 passed (134)` (gồm 4 test tích hợp trong `src/features/S19/S19toS22.test.tsx`).
- `npm run build`: `PASS: 24 topics, 500 words (500 core), 68 sentence patterns` · `✓ 277 modules transformed` · `✓ built in 1.40s` · `PWA v2.0.0 mode generateSW precache 6 entries (1413.45 KiB)`.
- `npm run e2e`: `22 passed (10.8s)` (`components.spec.ts` 4, `flow.spec.ts` 4, `ui07.spec.ts` 3, `ui08.spec.ts` 4, `ui13.spec.ts` 4, `ui19.spec.ts` 3 — kiểm tra `1440x900`, `1280x800`, `768x1024`, `390x844` không tràn ngang, `1280x800` vừa khung nhìn `scrollHeight <= 800`, font Andika/Baloo 2/Nunito nạp đủ, toàn bộ `<img>` tải hợp lệ).
- Đã mở xem trực tiếp ảnh chụp sau khi sửa lỗi trong `reviews/screens/UI19/`: `S19-alphabet`, `S20-hub`, `S20-simonsays` (1280×800 & 390×844), `S21-today`, `S22-stage1`, `S22-feeding` hiển thị cân đối, không chồng chữ, không tràn ngang.

## Lệch so với yêu cầu / nợ
- Theo chỉ đạo D-019 (tập trung dựng giao diện, logic nối sau), trạng thái hoàn thành nhiệm vụ trên S21 (`missions` table), điểm/cấp thú cưng và trừ sao thật trong Dexie trên S22, cũng như cộng sao sau khi chơi xong các game trên S20 sẽ được nối xuống IndexedDB ở batch `WIRE`.
- Minh hoạ game, nhiệm vụ và thú cưng dùng SVG placeholder trong `src/assets/placeholder/` cho tới khi có asset raster chính thức (nếu cần).

## Câu hỏi cho Owner/Claude
- Không có.
