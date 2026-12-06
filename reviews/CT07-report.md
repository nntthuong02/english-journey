STATUS: DONE
# CT07 — Thư viện video thật & nghĩa tiếng Việt S29/S30 — vòng r1 — 2026-12-06

## Đã làm
1. **Cài công cụ tìm & kiểm tra phụ đề YouTube:**
   - Cài qua `py -m pip install yt-dlp youtube-transcript-api` (Python 3.12.10).
2. **Tuyển chọn & kiểm tra 41 video chính thức (`data/videos.json`, phủ đủ 24 chủ đề `t01`–`t24`):**
   - Mức 1 (27 video): Super Simple Songs (16), English Singsing (8), Maple Leaf Learning (2), Dream English Kids (1).
   - Mức 2 (6 video): Peppa Pig (3), Numberblocks (2), Hey Duggee (1).
   - Mức 3 (8 video): British Council LearnEnglish Kids (8).
   - Mọi video đều < 5 phút, kiểm tra nhúng thật qua **cả** YouTube oEmbed (`https://www.youtube.com/oembed?url=...&format=json`, HTTP 200) **và** cờ `"playableInEmbed":true` từ trang watch YouTube, `checkedAt: "2026-12-06"`.
   - Tổng cộng **420 segments** (mỗi câu 1.0–8.0s, `start < end`, không chồng lấn, đã loại nhãn `[Music]`/`[Applause]`/`♪` và bỏ đoạn điệp khúc lặp dài).
   - **Phụ đề Anh:** 35/41 video dùng phụ đề người đăng tải (`manual:en` / `manual:en-US` / `manual:en-GB`); 6/41 video dùng phụ đề tự động (`auto:en`: 2 Numberblocks, 3 Peppa Pig, 1 English Singsing `v_t18_what_do_you_do`).
   - **Phụ đề Việt (`vi` & `viSource`):** 10/41 video (Super Simple Songs) lấy trực tiếp phụ đề tiếng Việt có sẵn trên YouTube (`viSource: "caption"`); 31/41 video còn lại được dịch ngắn gọn, tự nhiên cho trẻ lớp 1 (`viSource: "machine"`).
   - Các video hội thoại / nhiều nhân vật (14 video) đã điền `role` từng câu và gợi ý `dubRole` cho vai bé dễ đóng.
3. **Cập nhật schema, types & validator:**
   - `src/content/types.ts`: thêm `VideoViSource = 'caption' | 'machine'`, `vi?: string`, `viSource?: VideoViSource` vào `VideoSegment`.
   - `src/content/schemas.ts`: thêm `VideoViSourceSchema` và các trường tuỳ chọn `vi`, `viSource` vào `VideoSegmentSchema`; xuất `VideosFileSchema`.
   - `src/content/validator.ts` & `src/content/validate.cli.ts`: thêm `validateVideos` kiểm tra `youtubeId` 11 ký tự hoặc `null`, `embeddable === true` khi có `youtubeId`, topic tồn tại, ID video/segment không trùng, `start < end`, các segment không chồng lấn; tích hợp vào `npm run validate:data`.
4. **Cập nhật S29 (`ShadowingScreen`) & S30 (`VideoLibraryScreen`):**
   - **S29:** thêm công tắc `"Hiện nghĩa tiếng Việt"` (`role="switch"`, mặc định tắt, nhớ qua `localStorage` key `kiddo_shadowing_vi_subtitle`), hiển thị `activeSegment.vi` ngay dưới phụ đề tiếng Anh khi bật; bổ sung nhãn `"Nghe mẫu"` dưới icon `AudioButton` và giữ nguyên nhãn `"Quay lại"`, `"Hướng dẫn"` dưới icon ở `LessonHeader`; responsive 1440/1280/768/390.
   - **S30:** liệt kê video từ `data/videos.json`, ẩn các mục có `youtubeId === null`, thêm lọc theo mức (`Mọi mức` / `Cấp 1` / `Cấp 2` / `Cấp 3`) cùng dải lọc chủ đề cuộn ngang gọn gàng, xử lý trạng thái trống và trạng thái offline (`?state=offline` hoặc `navigator.onLine === false`).
5. **Unit test & E2E:**
   - Bổ sung unit test cho `VideoItemSchema` (`vi`, `viSource`, `youtubeId` null/invalid) và `validateContentBundle` (`videos`) trong `src/content/content.test.ts`.
   - Cập nhật & bổ sung unit test S29 (công tắc nghĩa tiếng Việt mặc định tắt + nhớ `localStorage`) và S30 (ẩn `youtubeId: null`, lọc chủ đề/mức, trạng thái offline/empty) trong `src/features/S29/S29toS33.test.tsx`.
   - Thêm `tests/e2e/ct07.spec.ts` mở S30 → lọc chủ đề → S29 với `window.YT` mock + tắt giọng đọc, kiểm tra công tắc tiếng Việt, responsive 1280×800 & 390×844 và trạng thái offline S30; cập nhật ID/tên video thật trong `tests/e2e/ui29.spec.ts` và `tests/e2e/wire3.spec.ts`.

## File thay đổi / tạo mới
- `data/videos.json` — Tạo mới 41 video chính thức (420 segments) phủ đủ `t01`–`t24` (ngoại lệ phạm vi được phép theo prompt CT07).
- `src/content/types.ts` — Thêm `VideoViSource`, `vi?`, `viSource?` vào `VideoSegment`.
- `src/content/schemas.ts` — Thêm `VideoViSourceSchema`, trường tuỳ chọn `vi`/`viSource`, `VideosFileSchema`.
- `src/content/validator.ts` — Thêm `validateVideos` (`start < end`, không chồng, `youtubeId` 11 ký tự hoặc `null`, `embeddable=true` khi có `youtubeId`).
- `src/content/validate.cli.ts` — Đọc và kiểm tra `data/videos.json` khi chạy `npm run validate:data`.
- `src/content/content.test.ts` — Thêm test schema và validator cho `videos`.
- `src/features/S29/ShadowingScreen.tsx` — Công tắc "Hiện nghĩa tiếng Việt" (mặc định tắt, `localStorage`), hiện `vi` dưới phụ đề, nhãn `Nghe mẫu` dưới icon loa.
- `src/features/S29/ShadowingScreen.module.css` — Style cho công tắc, khung nghĩa tiếng Việt và giữ fit 1280×800 & 390×844.
- `src/features/S30/VideoLibraryScreen.tsx` — Lọc bỏ `youtubeId` rỗng/null, thêm lọc mức Cấp 1–3, xử lý trạng thái `offline` (`?state=offline` + `navigator.onLine`).
- `src/features/S30/VideoLibraryScreen.module.css` — Dải lọc chủ đề cuộn ngang và hàng nút lọc mức responsive.
- `src/features/S29/S29toS33.test.tsx` — Cập nhật test theo `data/videos.json` và thêm test S29 toggle / S30 null `youtubeId` & offline.
- `tests/e2e/ct07.spec.ts` — E2E flow S30 → S29 (mock `YT.Player`, tắt TTS, kiểm tra toggle tiếng Việt + 1280/390 + S30 offline).
- `tests/e2e/ui29.spec.ts` — Cập nhật ID video thật (`v_t01_hello_sss`) và cho phép S30 cuộn danh sách 41 video (`fitInViewDesktop: false`).
- `tests/e2e/wire3.spec.ts` — Cập nhật tên video đầu tiên từ `data/videos.json` trên S33.
- `reviews/screens/CT07/*.png` — Ảnh chụp S30 và S29 bật nghĩa tiếng Việt ở 1280×800 và 390×844.

## Bảng video (`data/videos.json`)
| ID | YouTube ID | Kênh | Chủ đề | Mức | Embeddable | Số segment | Nguồn phụ đề Anh | Nguồn phụ đề Việt |
|---|---|---|---|---|---|---|---|---|
| `v_t01_hello_sss` | `tVlcKp3bWH8` | Super Simple Songs | `t01` | 1 | `true` | 10 | `manual:en` | `caption` |
| `v_t01_greeting_dialogue` | `xb3za6PAXQE` | English Singsing | `t01` | 1 | `true` | 12 | `manual:en` | `machine` |
| `v_t01_bc_hello` | `nIGrAQZv6mU` | British Council LearnEnglish Kids | `t01` | 3 | `true` | 12 | `manual:en-GB` | `machine` |
| `v_t02_count_to_20` | `S84fcGdEULk` | Super Simple Songs | `t02` | 1 | `true` | 9 | `manual:en` | `machine` |
| `v_t02_numberblocks_ten` | `DGXuQqJlf_I` | Numberblocks | `t02` | 2 | `true` | 10 | `auto:en` | `machine` |
| `v_t03_something_blue` | `jYAWf8Y91hA` | Super Simple Songs | `t03` | 1 | `true` | 9 | `manual:en` | `caption` |
| `v_t03_color_dialogue` | `3Sq8ibmgmS8` | English Singsing | `t03` | 1 | `true` | 8 | `manual:en-US` | `machine` |
| `v_t04_shape_song` | `TJhfl5vdxp4` | Super Simple Songs | `t04` | 1 | `true` | 11 | `manual:en` | `machine` |
| `v_t04_numberblocks_shapes` | `JMbRCt8MAgQ` | Numberblocks | `t04` | 2 | `true` | 8 | `auto:en` | `machine` |
| `v_t05_school_bag` | `AS5nhKzaOqo` | English Singsing | `t05` | 1 | `true` | 12 | `manual:en` | `machine` |
| `v_t05_bc_organise_bag` | `jFzxr9MrRXA` | British Council LearnEnglish Kids | `t05` | 3 | `true` | 12 | `manual:en-GB` | `machine` |
| `v_t06_shake_hands` | `pHmsE1mnhgg` | Maple Leaf Learning | `t06` | 1 | `true` | 10 | `manual:en` | `machine` |
| `v_t06_bc_robot_says` | `VwJ59Dv7_Bs` | British Council LearnEnglish Kids | `t06` | 3 | `true` | 12 | `manual:en` | `machine` |
| `v_t07_head_shoulders` | `WX8HmogNyCY` | Super Simple Songs | `t07` | 1 | `true` | 6 | `manual:en` | `caption` |
| `v_t07_eyes_nose` | `B2pmcJPQW3Q` | Maple Leaf Learning | `t07` | 1 | `true` | 6 | `manual:en` | `machine` |
| `v_t08_my_family` | `yDua9ms9_eg` | Super Simple Songs | `t08` | 1 | `true` | 15 | `manual:en` | `machine` |
| `v_t08_bc_family` | `tR3YC6XadKY` | British Council LearnEnglish Kids | `t08` | 3 | `true` | 11 | `manual:en` | `machine` |
| `v_t09_my_toys` | `RjRbX4UTOG8` | English Singsing | `t09` | 1 | `true` | 10 | `manual:en` | `machine` |
| `v_t10_have_a_pet` | `pWepfJ-8XU0` | Super Simple Songs | `t10` | 1 | `true` | 11 | `manual:en` | `caption` |
| `v_t10_peppa_vets` | `fHNQPrsMfQA` | Peppa Pig | `t10` | 2 | `true` | 8 | `auto:en` | `machine` |
| `v_t11_walking_jungle` | `GoSq-yZcJ-4` | Super Simple Songs | `t11` | 1 | `true` | 12 | `manual:en` | `machine` |
| `v_t11_duggee_animals` | `GbiaxMDR6I8` | Hey Duggee | `t11` | 2 | `true` | 12 | `manual:en` | `machine` |
| `v_t12_broccoli` | `frN3nvhIHUk` | Super Simple Songs | `t12` | 1 | `true` | 12 | `manual:en` | `caption` |
| `v_t12_bc_snack_time` | `3hRFGxWxggM` | British Council LearnEnglish Kids | `t12` | 3 | `true` | 10 | `manual:en` | `machine` |
| `v_t13_fruits_veggies` | `S2hX3N7mHYk` | English Singsing | `t13` | 1 | `true` | 12 | `manual:en` | `machine` |
| `v_t14_put_on_shoes` | `-jBfb33_KHU` | Super Simple Songs | `t14` | 1 | `true` | 10 | `manual:en` | `caption` |
| `v_t15_rooms_house` | `IjnlkdZvYTE` | Dream English Kids | `t15` | 1 | `true` | 12 | `manual:en` | `machine` |
| `v_t16_if_youre_happy` | `l4WNrvVjiTw` | Super Simple Songs | `t16` | 1 | `true` | 8 | `manual:en` | `caption` |
| `v_t16_bc_feelings` | `UuNrP4Q_y9U` | British Council LearnEnglish Kids | `t16` | 3 | `true` | 10 | `manual:en` | `machine` |
| `v_t17_hows_weather` | `rD6FRDd9Hew` | Super Simple Songs | `t17` | 1 | `true` | 11 | `manual:en` | `machine` |
| `v_t17_peppa_snow` | `WrmNm_7P8-s` | Peppa Pig | `t17` | 2 | `true` | 12 | `auto:en` | `machine` |
| `v_t18_what_do_you_do` | `Ts21xUQUF6Y` | English Singsing | `t18` | 1 | `true` | 11 | `auto:en` | `machine` |
| `v_t18_peppa_doctors` | `vyALYdw_Wqc` | Peppa Pig | `t18` | 2 | `true` | 10 | `auto:en` | `machine` |
| `v_t19_wheels_bus` | `GzrjwOQpAl0` | Super Simple Songs | `t19` | 1 | `true` | 9 | `manual:en` | `caption` |
| `v_t20_around_town` | `EfD2k9beP-4` | English Singsing | `t20` | 1 | `true` | 9 | `manual:en` | `machine` |
| `v_t20_bc_go_outside` | `AdyY3VuzYHE` | British Council LearnEnglish Kids | `t20` | 3 | `true` | 8 | `manual:en` | `machine` |
| `v_t21_this_is_the_way` | `4XLQpRI_wOQ` | Super Simple Songs | `t21` | 1 | `true` | 9 | `manual:en` | `caption` |
| `v_t21_bc_brush_teeth` | `synTxcnHyrA` | British Council LearnEnglish Kids | `t21` | 3 | `true` | 11 | `manual:en-GB` | `machine` |
| `v_t22_yes_i_can` | `_Ir0Mc6Qilo` | Super Simple Songs | `t22` | 1 | `true` | 13 | `manual:en` | `caption` |
| `v_t23_open_shut_them` | `RNUZBHlRH4Y` | Super Simple Songs | `t23` | 1 | `true` | 10 | `manual:en` | `machine` |
| `v_t24_in_on_under_dialogue` | `4RVWqBdD_Oo` | English Singsing | `t24` | 1 | `true` | 7 | `manual:en-US` | `machine` |

## Phần chưa tìm được / ghi chú tuyển chọn
- Cả 24 chủ đề `t01`–`t24` đều đã có ít nhất 1 video thật và nhúng được (`embeddable: true`), không có video nào phải để `youtubeId: null`.
- Kênh **Pocoyo (English)** và **Alphablocks**: các kết quả tìm kiếm/kênh công khai dưới 5 phút hoặc là tổng hợp dài (30–99 phút) hoặc đúng tròn 300s nên ưu tiên dùng **Peppa Pig**, **Hey Duggee**, **Numberblocks** cho Mức 2 để đảm bảo dưới 5 phút và lời thoại rõ.
- Video **Bluey** (`uxkzq6MmrLg` Dance Mode) có quá ít lời thoại (chủ yếu nhạc nhảy) nên đã thay bằng `_Ir0Mc6Qilo` (`Yes, I Can!`) ở `t22`.
- 6 video dùng phụ đề tiếng Anh tự động (`auto:en`: `DGXuQqJlf_I`, `JMbRCt8MAgQ`, `fHNQPrsMfQA`, `WrmNm_7P8-s`, `Ts21xUQUF6Y`, `vyALYdw_Wqc`) đã được lọc bỏ đoạn ASR nhiễu/nhãn nhạc để giữ lại câu rõ nghĩa; nên soát thêm trên thiết bị thật.

## Đề xuất sửa `docs/06_DATA_SCHEMA.md` (cho Claude)
1. Bổ sung vào §7 (`data/videos.json`) các ràng buộc đã áp dụng ở `validator.ts`:
   - Mỗi segment bắt buộc `start < end`, thời lượng khuyến nghị 1–8 giây, các segment không được chồng lấn (`prev.end <= curr.start`).
   - Khi `youtubeId !== null` (đúng 11 ký tự `[A-Za-z0-9_-]`) thì `embeddable` bắt buộc phải là `true`; các mục `youtubeId: null` bị ẩn ở S30.
2. Ghi rõ thêm: S29 có công tắc `"Hiện nghĩa tiếng Việt"` (mặc định tắt, lưu qua `localStorage`) để bật/tắt hiển thị `segments[].vi` dưới phụ đề tiếng Anh.

## Bằng chứng
- `npm run validate:data` → `PASS: 24 topics, 500 words (500 core), 68 sentence patterns, 41 videos`
- `npm run lint` → exit 0 (0 lỗi)
- `npm run test` → `Test Files 32 passed (32)`, `Tests 188 passed (188)`
- `npm run build` → `validate:data` + `tsc --noEmit` + `vite build` pass (`precache 576 entries (18668.58 KiB)`)
- `npm run e2e` → `40 passed (40)` (36.1s), gồm `tests/e2e/ct07.spec.ts` (S30 → S29 mock player, tắt giọng đọc, công tắc nghĩa tiếng Việt, offline S30) và toàn bộ bộ test hồi quy.
- Ảnh chụp màn hình:
  - `reviews/screens/CT07/S30-library-1280x800.png`
  - `reviews/screens/CT07/S30-library-390x844.png`
  - `reviews/screens/CT07/S29-vi-on-1280x800.png`
  - `reviews/screens/CT07/S29-vi-on-390x844.png`

## Lệch so với yêu cầu / nợ
- Không có. Các thay đổi được giữ ở trạng thái chưa commit theo quy định `AGENTS.md`.

## Câu hỏi cho Owner/Claude
- Có muốn rà lại bản dịch `viSource: "machine"` của 31 video không có phụ đề Việt gốc hay chuyển sang `caption` sau khi duyệt không?
