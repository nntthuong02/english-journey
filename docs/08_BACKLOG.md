# 08 — Backlog

Trạng thái: `TODO` · `IN_PROGRESS` · `IN_REVIEW` · `CHANGES_REQUESTED` · `BLOCKED` · `DONE` (Claude PASS) · `APPROVED` (Owner duyệt, chỉ với cổng).
Người làm: **CX** = Codex · **AG** = Antigravity · **CL** = Claude · **OW** = Owner.
Prompt từng task ở `prompts/batches/<TASK>.md` (Claude viết trước khi giao).

## Cổng duyệt

| Cổng | Điều kiện | Ai duyệt |
|---|---|---|
| G-PLAN | Docs + DECISIONS được duyệt | OW |
| G-STYLE | Chọn 1 style board, token khởi điểm, đoạn IMAGE_STYLE | OW |
| G-ASSET-PILOT | Sheet thử T05 cắt đẹp, style ảnh đạt | OW |
| G-UI-MVP | Figma S00–S12 + component đạt, Claude PASS | OW |
| G-MVP | App MVP chạy trên tablet thật, QA đạt | OW |
| G-UI-2…5 | Figma từng giai đoạn sau | OW |

## Giai đoạn 0 — Chuẩn bị

| ID | Task | Người | Phụ thuộc | Tiêu chí đạt (AC) | Trạng thái |
|---|---|---|---|---|---|
| P00 | Bộ docs, prompts, tools | CL | — | Đủ file trong README; tools chạy thử OK | IN_REVIEW (chờ G-PLAN) |
| P01 | Kiểm tra công cụ: Codex CLI đăng nhập, Figma MCP đọc/ghi được file Owner cấp, tạo ảnh được; Antigravity CLI `chat` mở được workspace | CL + OW | G-PLAN | Ghi kết quả vào HANDOFF; thiếu quyền → BLOCKED | TODO |

## Giai đoạn 1 — MVP (flashcard + điền/nối + SRS + phụ huynh cơ bản)

| ID | Task | Người | Phụ thuộc | Tiêu chí đạt (AC) | Trạng thái |
|---|---|---|---|---|---|
| DS01 | 3 style board (ST-A/B/C): mỗi board có màn Bản đồ + Flashcard + bài điền chữ + 12 ảnh từ vựng mẫu + mascot | CX | P01 | 3 PNG 1280×800 + `design/style-boards/README.md`; ảnh từ vựng không có chữ; không nhân vật có bản quyền | TODO |
| DS02 | Figma foundations: Variables (màu, space, radius), text styles, component lõi `docs/04` §3 với đủ variants | CX | G-STYLE | Mọi component là component set có variants; bind Variables; export `design/tokens.json`; PNG các component | TODO |
| CT01 | `data/topics.json` + `data/words.json` 500 từ (IPA Mỹ, syllables, phonicsFocus, vi, example, image.kind/hint, confusables) | CX | G-PLAN | Đúng 500 mục khớp `docs/02` §1; không trùng id; validate bằng script `tools/check_words.py` (CX viết) | TODO |
| CT02 | `data/sentences.json` (60 mẫu câu, ví dụ) | CX | CT01 | Mỗi mẫu ở `docs/02` §2 có ≥ 1 câu; từ trong câu ≥ 90% thuộc 500 từ | TODO |
| AS01 | Pilot ảnh: viết `docs/style/IMAGE_STYLE.txt`, chạy `make_sheet_jobs.py` cho T05, tạo 3 sheet, cắt, preview | CX | G-STYLE, CT01 | 25 ảnh webp 384×384; preview có nhãn; 0 cảnh báo chưa xử lý; jobs.md cập nhật | TODO |
| AS02 | Ảnh toàn bộ từ O/S còn lại (~445) theo lô 5 sheet/lượt | CX | G-ASSET-PILOT | Như AS01; mỗi lượt có preview riêng | TODO |
| AS03 | Mascot 5 tư thế + 24×6 sticker (alpha) + 24 ảnh đảo | CX | G-ASSET-PILOT | Sheet có alpha thật; slicer không báo lỗi alpha | TODO |
| AU01 | `tools/gen_audio.py` + audio 500 từ (2 tốc độ) + câu ví dụ + hướng dẫn tiếng Việt | CX | OW chọn TTS, CT01 | File đủ theo danh sách; chuẩn âm lượng; báo cáo số file | TODO |
| DS03 | Figma S00–S02 (hồ sơ, bản đồ, đảo) đủ state | CX | DS02 | Dùng instance component; render 1280×800; link node từng frame | TODO |
| DS04 | Figma S03–S07 (flashcard, L1–L7, nối, kết thúc, ôn) | CX | DS02 | Mỗi cấp L1–L7 một frame; state đúng/sai/gợi ý | TODO |
| DS05 | Figma S08–S12 (sticker, phụ huynh tablet/desktop/mobile, cài đặt, nhắc nghỉ) | CX | DS02 | Như trên | TODO |
| FE01 | Scaffold Vite+React+TS, ESLint/Prettier, Vitest, Playwright, PWA cơ bản, router với trang trống S00–S12 | AG | G-PLAN | `npm run build/test/lint/e2e` chạy được (ghi output); không UI tự chế ngoài khung trống | DONE |
| FE02 | Content layer: `types.ts`, zod schemas, loaders, `validate:data`; Dexie schema + repositories | AG | FE01, CT01 | Validate pass với words.json thật; unit test repositories | TODO |
| FE03 | SRS + generators L1–L7 + hiding + session builder (thuần logic) | AG | FE02 | Unit test phủ `docs/07` §3.1–3.3; coverage logic ≥ 80% | TODO |
| FE04 | Audio player (Howler + fallback) + recorder | AG | FE01 | Test thủ công ghi rõ trình duyệt; mở khoá audio iOS | TODO |
| FE05 | Tokens + component lõi theo Figma DS02 | AG | DS02 (Claude PASS), FE01 | `npm run tokens`; Storybook **không bắt buộc**, thay bằng trang `/dev/components`; ảnh chụp so với Figma | TODO |
| FE06 | Màn S00–S02 | AG | G-UI-MVP, FE05, FE02, AS03 | Ảnh chụp 1280×800 cạnh frame Figma; E2E chọn bé → bản đồ → đảo | TODO |
| FE07 | Màn S03–S07 | AG | G-UI-MVP, FE03, FE04, FE05, AS01 | E2E 1 phiên học T05 trọn vẹn; SRS cập nhật đúng | TODO |
| FE08 | Màn S08–S12 + xuất/nhập tiến độ | AG | G-UI-MVP, FE05 | E2E cổng phụ huynh; xoá dữ liệu có xác nhận | TODO |
| QA01 | QA MVP trên tablet thật + Lighthouse | CL (+OW thao tác máy) | FE06–FE08 | Checklist `docs/09` §3 đạt; báo cáo lỗi | TODO |

## Giai đoạn 2 — Hội thoại, truyện, map, kể lại

CT03 (40 hội thoại), CT04 (30 truyện + quiz + map + retell), AS04 (tranh truyện, 1 ảnh/trang, làm theo lô 5 truyện), AU02 (audio hội thoại/truyện + word timings), DS06 (Figma S13–S18), FE09 (dialog player), FE10 (story reader + karaoke), FE11 (picture map, mind map, in PDF), FE12 (retell 3 cấp). AC chi tiết viết khi bắt đầu giai đoạn.

## Giai đoạn 3 — Phonics, game, nhiệm vụ, thú cưng, PWA offline

DS07, FE13 (phonics), FE14 (5 mini game), FE15 (missions + nhãn in), FE16 (pet), FE17 (offline đầy đủ).

## Giai đoạn 4 — IOE Challenge

CT05 (300 từ IOE), AS05 (ảnh IOE), CT06 (~800 câu viết tay Q5/Q6/Q9–Q11), DS08 (S23–S28), FE18 (generators Q1–Q4/Q7/Q8 + adaptive), FE19 (thi thử + báo cáo + sổ lỗi), FE20 (luyện chuột/bàn phím).

## Giai đoạn 5 — Luyện nói

CT07 (40–60 video thật, kiểm tra nhúng được, mốc câu), CT08 (20 Show & Tell), DS09 (S29–S33), FE21 (YouTube wrapper + shadowing 4 bước), FE22 (lồng tiếng), FE23 (công cụ thêm video), FE24 (Show & Tell + sân khấu).
