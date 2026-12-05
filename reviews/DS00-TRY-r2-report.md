STATUS: DONE
# DS00-TRY — Sunny Island S01 — vòng r2 — 2026-12-05

## Đã làm
- Tạo ảnh bằng built-in imagegen **6 lượt**: icon và đảo mỗi loại 2 lượt (tạo lại để hết tràn ô), mascot 1 lượt, nền biển trời 1 lượt. Không dùng SVG thay icon.
- Lưu nguyên văn phong cách vào `docs/style/IMAGE_STYLE.txt`; lưu prompt nguồn, 2 sheet alpha, 12 icon PNG, 8 đảo PNG, mascot alpha và nền biển trời.
- Cập nhật Figma frame S01 `3:54`: nền ảnh full frame; đảo so le trên biển, đường nét đứt; nhãn pill trắng Anh 24 px/Việt 18 px; sao done, badge 3 ở T02, T04 có glow và mascot bên cạnh, đảo khóa nhạt màu có khóa; top bar có 3 nút tròn tối thiểu 64 px và 2 nút hành động dùng icon mới.
- Tạo component r2 `Icon` (12 variants), `IslandNode` (4 states), `AudioButton` (2 speeds), `Button` (2 kinds), `TopBarKid`; màn dùng 26 instance. Xóa component r1 trùng tên và node upload tạm.

## File thay đổi / tạo mới
- `docs/style/IMAGE_STYLE.txt` — phong cách ảnh nguyên văn theo prompt.
- `assets-src/sheets/ui_icons.png`, `ui_islands.png`; `assets-src/manifests/ui_icons.json`, `ui_islands.json`; `assets-src/slice-report.json` — nguồn và kết quả cắt.
- `assets-src/preview/ui.png`, `islands.png`; `assets-src/prompts/*.txt`; `assets-src/LICENSES.md`; `assets-src/figma-upload-results.json` — preview, prompt và nguồn gốc.
- `public/img/ui/*.png` (12), `public/img/islands/*.png` (8), `public/img/mascot/turtle_hat.png`, `public/img/sea_sky.png` — asset cho app.
- `design/DS00-TRY-r2-foundations.js`, `design/DS00-TRY-r2-home.js` — script dựng Figma r2; các chỉnh sửa QA sau đó được thực hiện trực tiếp qua Figma MCP.
- `design/exports/DS00-TRY/S01-Default-Tablet-r2.png`, `foundations-r2.png` — PNG đã mở kiểm tra.
- `reviews/DS00-TRY-r2-report.md`, `HANDOFF.md` — báo cáo và bàn giao.

## Bằng chứng
- Chạy `tools/sprite_slicer.py batch --sheets assets-src/sheets --manifests assets-src/manifests --report assets-src/slice-report.json --overwrite`: **20/20 PNG**, 0 ô trống, 0 cảnh báo chạm mép sau khi tạo lại. Chạy cả hai lệnh `preview` theo yêu cầu; đã mở cả sheet và preview.
- Python launcher `py` không có trên máy; dùng function PowerShell tên `py` gọi Python 3.13 đi kèm Blender với Pillow cài cục bộ ở `assets-src/.vendor`. Lệnh chạy qua launcher đó với `-I`; không sửa `tools/sprite_slicer.py`.
- Slicer còn **1 cảnh báo số học** cho icon: canvas bắt buộc 1536×1024 không chia hết cho lưới 4×3 (1024/3). Tool đã làm tròn ô; preview xác nhận không mất hoặc lẫn hình. Sheet đảo 0 cảnh báo.
- Kiểm tra PNG bằng Pillow: icon 256×256 RGBA, đảo 512×512 RGBA, mascot RGBA, nền 1536×1024 RGB; S01 xuất 1280×800 và foundations 1500×900. PNG S01 cuối đã qua `Image.verify()` sau khi xuất lại bản render ổn định.
- Audit Figma S01: 26 instance, 24 image fill, 8 nhãn Anh 24 px và 8 nhãn Việt 18 px, không còn text `T0x`; font Baloo 2 và Nunito đúng nguồn. Đã mở 2 PNG, sửa nhãn nút, khoảng cách hàng đảo, nền và độ tương phản tiêu đề rồi mở lại PNG cuối.
- [S01/Default/Tablet](https://www.figma.com/design/KkhlR6CjkTi9HAT4SZOLpQ?node-id=3-54) · [Foundations/Overview r2](https://www.figma.com/design/KkhlR6CjkTi9HAT4SZOLpQ?node-id=11-139).
- Build/test app: **NOT RUN** — task chỉ có asset và Figma; workspace hiện không có Git repository hoặc mã app để build.

## Lệch so với yêu cầu / nợ
- Cảnh báo duy nhất của slicer không thể xóa khi đồng thời giữ đúng canvas 1536×1024 và lưới 4×3; ảnh cắt và preview đạt yêu cầu thị giác.
- `assets-src/.vendor` giữ bản Pillow cục bộ để có thể chạy slicer trên máy thiếu Python chuẩn.

## Câu hỏi cho Owner/Claude
- Không có quyết định sản phẩm mới. Nhờ Claude review PNG và Figma r2.
