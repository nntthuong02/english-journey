STATUS: DONE
# DS02 — Foundations, S00–S02 — vòng r1 — 2026-12-05

## Đã làm
- Tiếp tục file Figma hiện có; không tạo lại frame/component. S01 đã sửa bốn lỗi review r2: bỏ dải mờ trên, tăng kích thước đảo, làm rõ viền đảo hiện tại T04, đưa badge T02 sát đảo.
- Hoàn thiện 47 Variables, 7 text styles; bổ sung `word.l`, `sentence`, `ipa` còn thiếu và cập nhật `design/tokens.json`.
- Có component set với đủ variants: Button (9), AudioButton (4), Flashcard (2), LetterTile (6), PictureCard (4), MatchLine (3), ProgressBar (4), FeedbackToast (3), RewardModal (2), TopBarKid (2), IslandNode (4), StationNode (4), Mascot (5), VirtualKeyboard (2), RecordButton (4), ParentCard (2), SubtitleKaraoke (3). Các frame dùng instance.
- S00 có 3 state; S01 có 5 state; S02 có 5 state. Chỉnh 5 frame S02: nâng hàng trạm dưới để nhãn không chạm nút, thêm instance AudioButton 72 px nghe hướng dẫn tiếng Việt, xuất lại PNG.
- Lượt tạo ảnh AI trong DS02: **0**; dùng lại asset đã có.

## File thay đổi / tạo mới
- Figma `KkhlR6CjkTi9HAT4SZOLpQ` — foundations, component, các frame S00–S02.
- `design/tokens.json` — 47 Variables, 7 text styles, vùng chạm tối thiểu 64 px.
- `design/exports/DS02/*.png` — 13 PNG frame và 23 PNG component/tổng quan.
- `reviews/DS02-report.md`, `HANDOFF.md` — báo cáo và bàn giao.

## Bằng chứng

| Frame | Node ID | PNG |
|---|---|---|
| S00/Empty/Tablet | `27:160` | `design/exports/DS02/S00-Empty-Tablet.png` |
| S00/Default/Tablet | `27:171` | `design/exports/DS02/S00-Default-Tablet.png` |
| S00/Create/Tablet | `27:194` | `design/exports/DS02/S00-Create-Tablet.png` |
| S01/Default/Tablet | `3:54` | `design/exports/DS02/S01-Default-Tablet.png` |
| S01/Locked/Tablet | `27:549` | `design/exports/DS02/S01-Locked-Tablet.png` |
| S01/Current/Tablet | `27:570` | `design/exports/DS02/S01-Current-Tablet.png` |
| S01/Done/Tablet | `27:591` | `design/exports/DS02/S01-Done-Tablet.png` |
| S01/ReviewBadge/Tablet | `27:612` | `design/exports/DS02/S01-ReviewBadge-Tablet.png` |
| S02/Default/Tablet | `27:212` | `design/exports/DS02/S02-Default-Tablet.png` |
| S02/Locked/Tablet | `27:267` | `design/exports/DS02/S02-Locked-Tablet.png` |
| S02/Open/Tablet | `27:322` | `design/exports/DS02/S02-Open-Tablet.png` |
| S02/Done/Tablet | `27:377` | `design/exports/DS02/S02-Done-Tablet.png` |
| S02/Today/Tablet | `27:432` | `design/exports/DS02/S02-Today-Tablet.png` |

- Figma readback: đủ 13 frame trên, mỗi frame 1280×800; các component set và variants ở page foundations; 47 Variables và 7 text styles.
- Python 3.13 + Pillow cục bộ: mở/load **36/36 PNG**; kiểm **13/13 screen PNG** đúng 1280×800; JSON `tokens.json` parse thành công. Đã mở xem các state S00/S01/S02 và ảnh component/tổng quan; các PNG S02 sau sửa được mở lại.
- Build/test/lint app: **NOT RUN** — task chỉ sửa Figma, asset và token, không sửa code ứng dụng.

## Lệch so với yêu cầu / nợ
- S01 hiển thị 8 đảo trong viewport tĩnh, chưa mô tả tương tác cuộn tới đủ 24 đảo. Tên ngắn “Hello & Me”, “Classroom” khác tên curriculum; cần Owner/Claude chọn nhãn cuối khi review UI.
- Ảnh nền biển/trời có ranh trời–biển rõ tại khoảng y=460; dải mờ cắt mặt trời phía trên đã được bỏ. Có thể tiếp tục tinh chỉnh nền ở vòng polish.
- Các PNG component được xuất ở kích thước tự nhiên của component, không phải 1280×800. `design/DS02-screens.js` là script dựng ban đầu; các chỉnh sửa QA cuối được thực hiện trực tiếp trên Figma.

## Câu hỏi cho Owner/Claude
- Không có câu hỏi chặn task. Đề nghị review 13 frame và các nhãn rút gọn ở S01.
