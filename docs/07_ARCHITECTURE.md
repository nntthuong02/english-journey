# 07 — Kiến trúc kỹ thuật (Antigravity đọc kỹ)

## 1. Stack (D-002, chờ Owner duyệt)

| Phần | Chọn | Lý do |
|---|---|---|
| Build | Vite + TypeScript (strict) | nhanh, tĩnh, deploy ở đâu cũng được |
| UI | React 18 + React Router | component hoá theo Figma |
| State | Zustand | nhẹ, đủ cho phiên học |
| Lưu trữ | Dexie (IndexedDB) | tiến độ, ghi âm (Blob) offline |
| Style | CSS Modules + CSS variables sinh từ Figma Variables (`src/styles/tokens.css`) | token thống nhất với thiết kế |
| Âm thanh | Howler.js | phát mp3 ổn định trên iPad/Android, sprite âm hiệu ứng |
| Ghi âm | MediaRecorder API (webm/opus; mp4 trên Safari) | không gửi ra ngoài |
| Video | YouTube IFrame Player API qua `youtube-nocookie.com` | seekTo, setPlaybackRate, mute theo đoạn |
| Kéo thả | Pointer Events tự viết, hoặc `@dnd-kit/core` | chạm tốt trên tablet |
| PWA | vite-plugin-pwa (Workbox) | cài đặt, offline |
| Validate dữ liệu | zod | build fail khi JSON sai |
| PDF in map | `window.print()` + CSS in ấn | không cần thư viện nặng |
| Test | Vitest (logic), Playwright (E2E, viewport 1280×800) | |
| Lint | ESLint + Prettier | |

Không thêm thư viện ngoài danh sách khi chưa ghi lý do trong report và được Claude duyệt.

## 2. Cấu trúc thư mục

```
/                       package.json, vite.config.ts, tsconfig.json, index.html
data/                   nội dung JSON (Codex)
public/img, public/audio  asset (Codex)
src/
  app/                  router, layout, providers, error boundary
  styles/               tokens.css (sinh từ Figma), global.css, fonts
  content/              types.ts, schemas.ts (zod), loaders.ts
  db/                   dexie.ts, repositories (profiles, progress, recordings…)
  audio/                player.ts (Howler + fallback Web Speech), recorder.ts
  srs/                  leitner.ts (+ tests)
  practice/             generators L1–L7, hiding.ts (chọn chữ ẩn), session.ts (+ tests)
  ioe/                  generators Q1–Q4/Q7/Q8, adaptive.ts, exam.ts (+ tests)
  video/                youtube.ts (wrapper IFrame API), shadowing.ts
  components/           component dùng chung, đúng tên component Figma
  features/             mỗi màn S00–S33 một thư mục: <Screen>.tsx, <Screen>.module.css
tests/e2e/              Playwright
tools/                  script Python (Claude/Codex)
```

## 3. Thuật toán

### 3.1 SRS Leitner (`src/srs/leitner.ts`)

- Hộp 1–5, khoảng ôn: 1 → 1 ngày, 2 → 3, 3 → 7, 4 → 14, 5 → 30.
- Trả lời đúng ở bài **nhớ lại** (L2 trở lên) thì lên 1 hộp. Sai thì về hộp 1. L1 (nhận diện) chỉ đánh dấu "đã gặp", không lên hộp.
- Từ mới vào hộp 1 sau lần đầu học flashcard.
- Ôn hôm nay = các từ có `due <= today`, tối đa 10, ưu tiên hộp thấp. Trộn vào bài mới nếu bé không mở màn Ôn.
- Thuần hàm (pure function), có unit test với ngày giả lập.

### 3.2 Cấp bài L1–L7 theo hộp

| Hộp | Cấp được chọn |
|---|---|
| mới / 1 | L1, L2, L5 |
| 2 | L2, L3, L6 |
| 3 | L3, L4 |
| 4–5 | L4, L7 |

### 3.3 Chọn chữ ẩn (`src/practice/hiding.ts`)

Thứ tự ưu tiên: (1) chữ trong `letterErrors` của bé có đếm cao, (2) `phonicsFocus` của từ, (3) nguyên âm, (4) ngẫu nhiên có seed. Không ẩn khoảng trắng hay dấu gạch. Đáp án nhiễu cho thẻ chữ: lấy chữ dễ nhầm (b/d, p/q, m/n, e/a, i/e) và chữ cái thường gặp.

### 3.4 IOE thích ứng (`src/ioe/adaptive.ts`)

Tỉ lệ đúng theo `skill` và `type` (trượt 20 câu gần nhất). Chọn 10 câu: 6 câu từ 3 skill yếu nhất, 3 câu ở mức hiện tại, 1 câu ở mức kế tiếp. Lên mức khi ≥ 8/10 đúng ở mức đó.

### 3.5 Shadowing (`src/video/shadowing.ts`)

Máy trạng thái: `playing(segment)` → khi chạm `segment.end` thì `pause` → `waiting(1.5 × duration)` (hiện nút ghi âm, đếm ngược trực quan) → `next`. Chế độ lồng tiếng: tại segment có `role == dubRole` thì `mute()` trong khoảng thời gian của segment và ghi âm bé. Sau đó phát lại video, thay đoạn đó bằng bản ghi của bé (đồng bộ bằng thời gian).

## 4. Âm thanh và ghi âm

- `player.play(id, {rate})`: dùng file mp3 nếu có, nếu không thì Web Speech API (`en-US`, rate 0.85 / slow 0.6), cờ `audio.fallbackTTS`.
- iOS/Safari: chỉ phát âm sau thao tác chạm đầu tiên → màn S00 có nút "Bắt đầu" để mở khoá audio.
- Recorder: xin quyền mic khi cần lần đầu. Giới hạn 30 giây mỗi bản (Show & Tell 90 giây). Lưu Blob vào `recordings`. Có nút xoá. Không upload.

## 5. Hiệu năng và chất lượng

- Ảnh webp 384×384, lazy-load theo chủ đề. Mục tiêu tải lần đầu < 2 MB (chưa tính asset chủ đề).
- Lighthouse PWA và Accessibility ≥ 90 (Accessibility đo trên khu phụ huynh). Khu của bé: mọi nút có `aria-label`.
- Chạy mượt trên tablet Android tầm trung (60 fps khi lật thẻ, kéo thả).

## 6. Bảo mật và riêng tư

Không có tài khoản, không analytics bên thứ ba, không cookie theo dõi. Cổng phụ huynh là phép tính ngẫu nhiên (vd 7 × 6). Nút "Xoá toàn bộ dữ liệu" có xác nhận 2 bước.

## 7. Lệnh (Antigravity duy trì trong `package.json`)

`npm run dev` · `npm run build` · `npm run preview` · `npm run test` (Vitest) · `npm run e2e` (Playwright) · `npm run lint` · `npm run validate:data` · `npm run tokens` (sinh `tokens.css` từ file export Figma Variables `design/tokens.json`).
