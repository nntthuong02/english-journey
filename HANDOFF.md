# HANDOFF

FIGMA WRITER: NONE
REPO WRITER: NONE

> Quy tắc: thêm **một dòng mới ở đầu** nhật ký sau mỗi lần làm/review. Định dạng:
> `YYYY-MM-DD HH:mm | <agent> | <TASK> | <DONE/BLOCKED/STOPPED/REVIEW r<n>: PASS/CHANGES_REQUESTED> | <ghi chú ngắn, link report>`

## Nhật ký (mới nhất ở trên)

- 2026-12-06 20:40 | ANTIGRAVITY | SLOW05 | DONE | Đồng bộ tốc độ đọc chậm về 0.5 (TTS_RATE_SLOW=0.5, resolveHowlerRate non-_slow=0.5, giữ TTS_RATE_NORMAL=0.85 và video shadowing 0.75x); cập nhật S11/S24/S25/S27/S28/S29/S32/S33/IoeQuestionView/storyHelpers + tests; lint/32 files 188 tests/build pass; reviews/SLOW05-report.md

- 2026-12-06 17:06 | ANTIGRAVITY | CT07 | DONE | Tạo data/videos.json với 41 video chính thức phủ đủ t01–t24 (420 câu, kiểm tra oEmbed + playableInEmbed, 10 video caption:vi + 31 machine, có role/dubRole); cập nhật types/schemas/validator (vi, viSource, start<end, không chồng, youtubeId 11 ký tự|null, embeddable=true), thêm công tắc "Hiện nghĩa tiếng Việt" mặc định tắt ở S29 & lọc null youtubeId + trạng thái offline/trống ở S30; validate:data/lint/32 files 188 tests/build/40-40 e2e + 4 ảnh pass; reviews/CT07-report.md

- 2026-12-06 14:48 | ANTIGRAVITY | FB02 | DONE | Màn đăng nhập Google/Khách trước S00 (sessionStorage theo phiên, cảnh báo rõ, offline khoá Google & giữ khách, bypass khi chưa cấu hình), nhắc khách ở S11, badge "Đã lưu lên mạng"/"Chưa đồng bộ" trên thanh trên, tự đồng bộ debounce 2s khi hoàn thành bài/quiz/IOE/nói/sticker/nhiệm vụ & retry khi online; lint/32 files 187 tests/build/39-39 e2e + 6 ảnh 1280 & 390 pass; reviews/FB02-report.md

- 2026-12-06 14:35 | ANTIGRAVITY | FIXPARENT | DONE | Đổi nhãn "Phụ huynh" -> "Cài đặt" ở TopBarKid/MapScreen/ParentHeader/S09 (tab "Tuỳ chỉnh" & "Tiến độ", giữ route cũ); đưa S11 làm trang mặc định sau S09 với thẻ "Đồng bộ đám mây" lên trên cùng, bỏ nút "Mở cài đặt" thừa ở S10; lint/30 files 173 tests/build/36-36 e2e pass + ảnh S10/S11 1280 & 390; reviews/FIXPARENT-report.md

- 2026-12-06 14:02 | ANTIGRAVITY | FB01 | DONE | Cài firebase ^13.4.0 (dynamic import), src/cloud/{firebase,auth,merge,sync}, Dexie v2 migration (updatedAt/deletedAt/pet), UI đồng bộ Google ở S11, firestore.rules, .env.example, cấu hình subpath /english-journey/ (assetUrl, 404.html, Router basename) + .github/workflows/deploy.yml; lint/30 files 173 tests/build & preview /english-journey/ (0 404)/35-35 e2e pass; Emulator & live 2-máy OAuth chưa thử; reviews/FB01-report.md

- 2026-12-06 06:11 | ANTIGRAVITY | UXFLASH | DONE | Thêm công tắc "Gợi ý tiếng Việt" (mặc định bật, nhớ qua localStorage, role="switch"), hiện word.vi trên "Tap the card to flip" và hiện từ tiếng Anh bên dưới khi đã lật (chừa chỗ chống nhảy bố cục) ở 1280x800 & 390px; lint/29 files 165 tests/build/35-35 e2e + 2 ảnh pass; reviews/UXFLASH-report.md

- 2026-12-06 06:06 | ANTIGRAVITY | FIXOFFLINE | DONE | Precache 571 entries (17798.97 KiB) gồm toàn bộ public/img & font trong sw.js, sửa WordImage không kẹt placeholder khi quay lại thẻ/online, sửa race test wire1.spec.ts srs-review (lỗi do test); lint/29 files 164 tests/build/e2e x2 (34/34) pass; reviews/FIXOFFLINE-report.md

- 2026-12-06 05:57 | ANTIGRAVITY | FIXCHECK | DONE | Chấm ngay khi chọn đáp án / điền đủ ô ở S04/S05/S16/S24/S27 (giữ nguyên S25 thi thử & cổng phụ huynh), chặn cộng điểm/sao lặp; lint/28 files 162 tests/build/34-34 e2e pass; reviews/FIXCHECK-report.md



- 2026-12-06 05:40 | CODEX | IMG11 | DONE | 5 PNG mới 1536×1024; 3 PNG có sẵn 1264×848 được bỏ qua; reviews/IMG11-report.md

- 2026-12-06 05:35 | CODEX | IMG10 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG10-report.md

- 2026-12-06 05:29 | CODEX | IMG09 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG09-report.md

- 2026-12-06 05:12 | CODEX | IMG07 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG07-report.md

- 2026-12-06 05:07 | CODEX | IMG06 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG06-report.md

- 2026-12-06 05:02 | CODEX | IMG05 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG05-report.md

- 2026-12-06 05:00 | ANTIGRAVITY | FIXQUIZ | DONE | Sửa test S15 trong S13toS18.test.tsx + e2e ui13.spec.ts/wire2.spec.ts trả lời đủ 3 câu quiz (st_t05_lost_pencil), xác nhận progress S15 1/3->2/3->3/3; vitest 28 files 161/161 pass, build pass; reviews/FIXQUIZ-report.md

- 2026-12-06 04:56 | CODEX | IMG04 | DONE | 8 PNG 1536×1024, đã xem từng sheet; reviews/IMG04-report.md

- 2026-12-06 04:57 | ANTIGRAVITY | FIXROLLUP | BLOCKED | Đã thay rollup@4.70.0 bằng npm:@rollup/wasm-node@4.70.0 qua overrides + npm install; lint/build/dev (HTTP 200) pass; vitest chạy 28 files 160/161 pass, 1 fail cũ ở S13toS18.test.tsx:136 do CT08 thêm đủ 3 quiz cho truyện; reviews/FIXROLLUP-report.md

- 2026-12-06 04:50 | CODEX | IMG03 | BLOCKED | 8 PNG 1536×1024; nhiều hình vượt giới hạn 75% ô, v_t06_c lấn ô nhẹ; reviews/IMG03-report.md

- 2026-12-06 04:40 | CODEX | CT08 | DONE | 20 Show & Tell; 30 truyện đủ 3 quiz, bỏ BOM; sửa mojibake IOE và trộn q9/q11; reviews/CT08-report.md
- 2026-12-05 tối | Claude | ALL | STOPPED | Owner: mai làm tiếp; xem docs/11_TRANG_THAI.md
- 2026-12-05 22:52 | Claude | UI29–FIXE2E | DONE | e2e 34/34; còn ảnh, CT08, FB01 (docs/11)
- 2026-12-05 22:51 | ANTIGRAVITY | FIXE2E | DONE | Sửa S05 MatchScreen.module.css vừa khung 1280x800 (giữ chữ & vùng chạm >= 64px), xoá CSS khoá IOE S23 & cập nhật tests/e2e/ui23.spec.ts theo D-021; lint/28 files 161 tests/build/34-34 e2e pass; reviews/FIXE2E-report.md

- 2026-12-05 22:48 | ANTIGRAVITY | UNLOCK | DONE | Bỏ khoá toàn bộ đảo S01 & trạm S02, mở thanh chọn dạng bài L1–L7 tiếng Việt ở S04/S05, bỏ khoá 70% IOE S23 (giữ cổng phụ huynh), tắt tiếng Web Speech & --mute-audio trong Playwright; lint/28 files 161 tests/build/unlock.spec.ts + 2 ảnh S01-S02 pass; reviews/UNLOCK-report.md

- 2026-12-05 22:42 | ANTIGRAVITY | WIRE3 | DONE | Thêm nhãn S01/top bar (>=14px, không cắt/tràn 1440/1280/390), bọc Parent Gate cho mọi /parent/* & bỏ link mẫu S31 (UI29 P1), sửa S24 Q5 xếp từ & Q9 hình theo từ (UI23), sửa mojibake + xáo trộn đáp án + nối full IOE S23–S28 & Speaking S29–S33 (xử lý rỗng), sửa race PracticeScreen/MissionsScreen; lint/28 files 161 tests/build/33-33 e2e pass; reviews/WIRE3-report.md

- 2026-12-05 22:34 | CODEX | IMG01 | BLOCKED | 8 PNG 1536x1024; nền gần trắng, v_t01_c còn tay cắt mép; reviews/IMG01-report.md

- 2026-12-05 22:17 | ANTIGRAVITY | WIRE2 | DONE | Chịu UTF-8 BOM trong loaders/validate/backup (test 40 dialogs + 30 stories), nối S02->S13/S14–S18 (recordingsRepo, parentStars, karaoke timings, session/sticker), nối S19–S22 (phonics từ thật, game +2 sao, missionsRepo theo ngày, pet wallet/growth bền vững); lint/28 files 158 tests/build/30-30 e2e pass; reviews/WIRE2-report.md

- 2026-12-05 22:06 | ANTIGRAVITY | WIRE1 | DONE | Sửa P1 UI07 (nền trời biển S03–S07, phóng to flashcard/ảnh/phím/nút, ẩn thanh chuyển cấp) & UI08 (đồng bộ tên hồ sơ header S10/S11), nối full logic MVP S00–S12 (SRS Leitner, ghi âm Dexie, sao/sticker, cổng phụ huynh ngẫu nhiên, cài đặt tốc độ/giới hạn thời gian S12 tự động, xuất/nhập JSON); lint/28 files 153 tests/build/29-29 e2e pass; reviews/WIRE1-report.md

- 2026-12-05 21:47 | ANTIGRAVITY | UI29 | DONE | Dựng UI S29–S33 (Shadowing 4 bước + blocked/offline, Thư viện video + 3 sao, Công cụ thêm video phụ huynh, Show & Tell 3 cấp + máy nhắc chữ + tự chấm sao, Sân khấu của bé) & thêm menu icon điều hướng toàn app trên S01; lint/26 files 146 tests/build/28-28 e2e + 42 ảnh viewport UI29 pass (1440/1280/768/390); reviews/UI29-report.md
- 2026-12-05 21:29 | Claude | UI29, WIRE1–3 | DISPATCHED | Owner bảo cho Antigravity làm tiếp (runs/agy_queue.sh)
- 2026-12-05 16:40 | Claude | ALL | STOPPED | Owner yêu cầu dừng khi đang UI29; trạng thái: docs/11_TRANG_THAI.md
- 2026-12-05 16:35 | ANTIGRAVITY | UI23 | DONE | Dựng UI S23–S28 (IOE Hub khoá/mở/tiến độ, Luyện 11 dạng Q1–Q11, Thi thử 3 cấp + hết giờ, Báo cáo biểu đồ & 5 kỹ năng, Sổ lỗi sai 1/3 ngày, Luyện chuột kéo thả/QWERTY/loa) + SVG IOE & helper sửa mojibake hiển thị; lint/25 files 140 tests/build/25-25 e2e + 46 ảnh viewport UI23 pass (1440/1280/768/390); reviews/UI23-report.md
- 2026-12-05 16:25 | ANTIGRAVITY | UI19 | DONE | Dựng UI S19–S22 (Phonics 4 phần, Game Hub + 5 mini game, Tiếng Anh quanh em + nhãn dán PDF, Thú cưng ảo 3 cấp & cho ăn bằng sao) + bộ SVG minh hoạ trong src/assets/placeholder/; lint/24 files 134 tests/build/22-22 e2e + 34 ảnh viewport UI19 pass (1440/1280/768/390); reviews/UI19-report.md
- 2026-12-05 16:15 | ANTIGRAVITY | UI13 | DONE | Dựng UI S13–S18 (hội thoại, đọc truyện + popup từ, câu hỏi, picture map, mind map, kể lại 3 cấp) & SVG cảnh truyện/hội thoại trong src/assets/placeholder/; lint/23 files 130 tests/build/19-19 e2e + 40 ảnh viewport UI13 pass (kiểm tra cả 1440/1280/768/390); reviews/UI13-report.md
- 2026-12-05 15:30 | ANTIGRAVITY | UI08 | DONE | Dựng UI S08–S12 (album sticker, cổng phụ huynh, tổng quan, cài đặt + xuất/nhập JSON + xoá 2 bước, nhắc nghỉ) & vẽ SVG đảo t09–t24 trên S01; lint/124-124 unit tests/build/15-15 e2e + 22 ảnh viewport UI08 pass; reviews/UI08-report.md
- 2026-12-05 15:22 | ANTIGRAVITY | UI07 | DONE | Dựng UI S03–S07 (flashcard, L1–L4/L7, nối L5/L6, kết thúc phiên + sticker SVG placeholder, ôn tập) đủ ?state= & responsive 1280/390; lint/119-119 unit tests/build/11-11 e2e + 28 ảnh viewport UI07 pass; reviews/UI07-report.md
- 2026-12-05 12:17 | ANTIGRAVITY | FE06R2 | DONE | Sửa S01 (ảnh đảo 154x140/114x110, đường chấm SVG, thanh CTA cố định đáy không che nhãn hàng đầu/cuối) & S02 (gộp 1 header, icon trạm 64/56px); lint/build/8-8 e2e + 13 ảnh viewport 1440/1280/390 pass, vitest 113/114 (1 fail cũ ở src/ioe/exam.test.ts do CT05 thêm data/ioe/exam-config.json); reviews/FE06R2-report.md
- 2026-12-05 12:10 | Claude | UI07–UI29, WIRE1–3 | DISPATCHED | D-019: agy làm nốt app; Codex DS dừng
- 2026-12-05 12:04 | CODEX | CT05 | DONE | 300 từ IOE, 300 câu Q5/Q6/Q9/Q10/Q11, cấu hình 3 cấp; PowerShell kiểm tra, Node/Python NOT RUN; reviews/CT05-report.md
- 2026-12-05 12:00 | ANTIGRAVITY | FE06 | DONE | Dựng S00–S02 dùng component FE05 + Dexie thật (24 đảo cuộn được, S02 1 nhãn căn giữa bỏ Done/Locked/Today + nút quay lại), 114/114 unit tests + 8/8 e2e + 11 ảnh 1440/1280/390 pass; reviews/FE06-report.md
- 2026-12-05 11:43 | ANTIGRAVITY | FE05 | DONE | npm run tokens từ design/tokens.json, font tự host Andika/Baloo 2/Nunito, đủ 18 component lõi + /dev/components responsive, 108/108 unit tests + 5/5 e2e + 3 ảnh 1440/1280/390 pass; reviews/FE05-report.md
- 2026-12-05 11:36 | CODEX | CT04 | DONE | 30 truyện, 120 trang, 24 chủ đề; kiểm PowerShell, Node/Python NOT RUN; reviews/CT04-report.md
- 2026-12-05 11:35 | Claude | FE05, FE06 | DISPATCHED | FE02/03/18/21A qua lint/test/build (chưa đọc code); DS02 PASS sửa nhỏ
- 2026-12-05 11:34 | ANTIGRAVITY | FE21A | DONE | src/video/ (youtube.ts nocookie/rel=0 + shadowing.ts 4 bước & lồng tiếng), 18/18 video tests (97/97 repo), coverage 82.6% stmts/86.56% lines, lint/build/e2e pass; reviews/FE21A-report.md
- 2026-12-05 11:29 | CODEX | CT03 | DONE | 40 hội thoại, 123 lượt, 20 bối cảnh ngoài lớp; kiểm PowerShell; reviews/CT03-report.md
- 2026-12-05 11:29 | CODEX | DS02 | DONE | Đủ 13 frame S00–S02, component variants, 47 Variables/7 text styles, 36 PNG kiểm tra; reviews/DS02-report.md
- 2026-12-05 11:28 | ANTIGRAVITY | FE18 | DONE | src/ioe/ (generators Q1-Q4/Q7/Q8, adaptive 20-window 6+3+1 & 8/10, exam config + default fallback, mistake notebook 1/3d), 79/79 tests (coverage 88.93% stmts), lint/build/e2e pass; reviews/FE18-report.md
- 2026-12-05 11:25 | CODEX | CT02 | DONE | 68 mẫu, 188 dòng; kiểm PowerShell, chờ Claude xác nhận cách tính 90%; reviews/CT02-report.md
- 2026-12-05 11:24 | ANTIGRAVITY | FE03 | DONE | src/srs/leitner.ts + src/practice/ (random, hiding, generators L1-L7, session), 59/59 tests (coverage 98.77% stmts / 98.66% lines), lint/build/e2e pass; reviews/FE03-report.md
- 2026-12-05 11:23 | Claude | DS02 | RESUME | Lần 1 dừng vì tài khoản cũ hết credit; chạy tiếp bằng tài khoản mới
- 2026-12-05 11:19 | CODEX | CT01R2 | DONE | 500 câu ví dụ và image hint đã sửa, rà IPA/phonics; reviews/CT01R2-report.md
- 2026-12-05 11:17 | ANTIGRAVITY | FE02 | DONE | src/content/ (types, zod schemas, loaders, validate:data 24 topics/500 words) + src/db/ (Dexie 8 bảng, repos, export/import JSON), 31/31 tests, lint/build/e2e pass; reviews/FE02-report.md
- 2026-12-05 11:09 | CODEX | CT01 | BLOCKED | 24 chủ đề, 500 từ và validator đã soạn; py chưa chạy, IPA cần soát; reviews/CT01-report.md

- 2026-12-05 11:04 | ANTIGRAVITY | FE04 | DONE | src/audio/{player.ts,recorder.ts} + unit test mock (18/18), lint/build/e2e pass; reviews/FE04-report.md
- 2026-12-05 11:00 | Claude | FE01 | REVIEW r1: PASS với nợ | reviews/FE01-claude-review-r1.md
- 2026-12-05 10:58 | ANTIGRAVITY | FE01 | DONE | Scaffold Vite+React18+TS strict, S00–S12, tokens, PWA, lint/test/build/e2e pass; reviews/FE01-report.md
- 2026-12-05 | Claude | DS02–DS08, FE01 | DISPATCHED | Owner duyệt style; hàng đợi UI (runs/ui_queue.sh) + agy FE01
- 2026-12-05 | Claude | DS00-TRY | REVIEW r2: PASS với sửa nhỏ | reviews/DS00-TRY-claude-review-r2.md; chờ Owner xem
- 2026-12-05 10:44 | CODEX | DS00-TRY | DONE r2 | 6 lượt tạo ảnh, 20 PNG cắt, S01 + foundations; reviews/DS00-TRY-r2-report.md

- 2026-12-05 | Claude | DS00-TRY | REVIEW r1: CHANGES_REQUESTED | reviews/DS00-TRY-claude-review-r1.md; chờ Owner xem
- 2026-12-05 09:34 | CODEX | DS00-TRY | DONE | Figma S01 + foundations, PNG đã xem; reviews/DS00-TRY-report.md

- 2026-12-04 | Claude | G-PLAN | DRAFT | Tạo bộ docs, prompts, tools (sprite_slicer, make_sheet_jobs). Chờ Owner duyệt DECISIONS.





