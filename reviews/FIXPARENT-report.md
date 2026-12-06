STATUS: DONE
# FIXPARENT — Đổi nhãn "Phụ huynh" thành "Cài đặt", hiện sẵn Đồng bộ đám mây trên cùng — vòng r1 — 2026-12-06

## Kế hoạch & Lý do chọn phương án
- **Phương án chọn:** Giữ nguyên cả hai route cũ (`/parent/settings` cho S11 và `/parent` cho S10), chuyển **S11 (`/parent/settings`) làm trang mặc định** sau khi mở khoá S09 (`resolveSafeParentNext(null)` → `'/parent/settings'`), và chuyển **S10 (`/parent`) thành tab "Tiến độ"** ngay bên cạnh tab **"Tuỳ chỉnh"** trong `ParentHeader`.
- **Lý do (ít sửa nhất, giữ route cũ, đạt UX Owner yêu cầu):**
  - Khi bấm "Cài đặt" ở S01 rồi qua cổng phép tính S09, phụ huynh thấy **ngay lập tức** thẻ **Đồng bộ đám mây** (đăng nhập Google / Đồng bộ ngay / Đăng xuất) ở trên cùng mà không cần bấm thêm nút "Mở cài đặt".
  - Không làm S11 bị vượt chiều cao 1280×800 (`scrollHeight <= 800`) khi thêm S10 vào chung một trang, đồng thời giữ nguyên mọi route cũ (`/parent`, `/parent/settings`, `/parent/gate`, `/parent/videos/new`) và các `?state=` kiểm thử của cả S10 và S11.
  - Không đụng tới `src/cloud/` logic hay `data/`, `docs/`, `design/`, `prompts/`, `tools/`.

## Đã làm
- **Đổi nhãn "Phụ huynh" → "Cài đặt" & giữ cổng người lớn:**
  - `src/components/TopBarKid.tsx`: đổi nhãn dưới icon bánh răng và `aria-label` từ `"Phụ huynh"` / `"Khu phụ huynh"` thành `"Cài đặt"` (giữ nguyên nhãn dưới icon và cỡ chữ `14px`).
  - `src/features/S01/MapScreen.tsx`: đổi mục menu `parent` (`label` & `shortLabel` thành `"Cài đặt"`, `sublabel` `"Đồng bộ, tuỳ chỉnh & tiến độ"`), dùng icon `/img/ui/parent_gear.png` đồng bộ với TopBarKid, giữ link `/parent/gate`.
  - `src/features/shared/ParentHeader.tsx`: đổi tiêu đề `"Khu vực phụ huynh"` thành `"Cài đặt"`; đổi 2 tab thành **"Tuỳ chỉnh"** (`/parent/settings`, đặt đầu tiên) và **"Tiến độ"** (`/parent`), giữ `"Nhắc nghỉ"`.
  - `src/features/S09/ParentGateScreen.tsx` & `src/app/parentGate.ts`: giữ nguyên phép tính người lớn & route `/parent/gate`, cập nhật chữ hiển thị thành `"Mở Cài đặt"` / `"Giải phép tính người lớn để vào Cài đặt"` / `aria-label="Câu hỏi xác nhận mở Cài đặt"`, và mặc định mở khoá sang `/parent/settings` (nếu có `?next=` hợp lệ thì vẫn đi đúng `?next=`).
- **Sắp xếp lại S11 & bỏ nút thừa ở S10:**
  - `src/features/S11/ParentSettingsScreen.tsx` & `ParentSettingsScreen.module.css`: đưa thẻ **"Đồng bộ đám mây"** lên **đầu tiên (trên cùng)**, chiếm toàn bộ bề ngang (`grid-column: 1 / -1`) với bố cục ngang trên desktop/tablet và xếp dọc trên mobile 390px; bên dưới là lưới 2 cột (1 cột trên mobile) gồm *Thời gian học & Giọng đọc*, *Hồ sơ bé*, *Sao lưu JSON*, *Xoá dữ liệu trên máy*. Cỡ chữ đọc rõ (`16px` nội dung, `22px` tiêu đề thẻ).
  - `src/features/S10/ParentOverviewScreen.tsx`: xoá nút `"Mở cài đặt"` thừa trong phần empty state.
- **Cập nhật unit test & E2E:**
  - Cập nhật `src/features/S08/S08toS12.test.tsx`, `src/features/S29/S29toS33.test.tsx`, `tests/e2e/ui08.spec.ts`, `tests/e2e/ui29.spec.ts`, `tests/e2e/wire1.spec.ts`, `tests/e2e/wire2.spec.ts`, `tests/e2e/wire3.spec.ts`.
  - Tạo `tests/e2e/fixparent.spec.ts` kiểm tra luồng S01 → S09 → S11 (thẻ Đồng bộ đám mây nằm trên cùng) → S10 tab Tiến độ (không có nút Mở cài đặt) trên đủ 4 viewport `1440×900`, `1280×800`, `768×1024`, `390×844` và chụp ảnh S01/S09/S10/S11 ở `1280×800` và `390×844`.

## File thay đổi / tạo mới
- `src/components/TopBarKid.tsx` — đổi `aria-label` và nhãn dưới icon bánh răng thành `"Cài đặt"`.
- `src/features/S01/MapScreen.tsx` — cập nhật mục menu `"Cài đặt"`, `shortLabel`, `sublabel`, icon `parent_gear.png`.
- `src/features/shared/ParentHeader.tsx` — tiêu đề `"Cài đặt"`, tab `"Tuỳ chỉnh"` và `"Tiến độ"`.
- `src/features/S09/ParentGateScreen.tsx` — cập nhật chữ hiển thị cổng S09 sang `"Mở Cài đặt"`.
- `src/app/parentGate.ts` — đổi đích mặc định sau mở khoá sang `/parent/settings` (giữ nguyên `?next=` khi có).
- `src/features/S10/ParentOverviewScreen.tsx` — xoá nút `"Mở cài đặt"` thừa ở empty state.
- `src/features/S11/ParentSettingsScreen.tsx` & `src/features/S11/ParentSettingsScreen.module.css` — đưa thẻ "Đồng bộ đám mây" lên trên cùng, bố cục 2 cột bên dưới, responsive 1440/1280/768/390.
- `src/features/S08/S08toS12.test.tsx`, `src/features/S29/S29toS33.test.tsx` — cập nhật assertion theo nhãn & luồng mặc định mới.
- `tests/e2e/ui08.spec.ts`, `tests/e2e/ui29.spec.ts`, `tests/e2e/wire1.spec.ts`, `tests/e2e/wire2.spec.ts`, `tests/e2e/wire3.spec.ts` — cập nhật theo nhãn & luồng mặc định mới.
- `tests/e2e/fixparent.spec.ts` — bài E2E kiểm tra FIXPARENT ở 1440/1280/768/390 và chụp ảnh màn hình.

## Bằng chứng
- `npm run lint`: PASS (`eslint .`, 0 lỗi/cảnh báo).
- `npm run test`: PASS (**30 files, 173/173 tests**).
- `npm run build`: PASS (`validate:data`: 24 topics, 500 words / 500 core, 68 sentence patterns; `tsc --noEmit`; `vite build`: 576 precache entries).
- `npm run e2e`: PASS (**36/36** Playwright tests).
- Ảnh chụp màn hình mới (đã mở kiểm tra trực tiếp):
  - `reviews/screens/FIXPARENT/S11-settings-1280x800.png` (vừa khung 1280×800, "Đồng bộ đám mây" ở trên cùng)
  - `reviews/screens/FIXPARENT/S11-settings-390x844.png` (xếp 1 cột gọn gàng ở 390px, không tràn ngang)
  - `reviews/screens/FIXPARENT/S10-empty-1280x800.png` & `reviews/screens/FIXPARENT/S10-empty-390x844.png` (không còn nút "Mở cài đặt" thừa)
  - `reviews/screens/FIXPARENT/S10-populated-1280x800.png` & `reviews/screens/FIXPARENT/S10-populated-390x844.png`
  - `reviews/screens/FIXPARENT/S01-map-1280x800.png`, `reviews/screens/FIXPARENT/S01-map-390x844.png`, `reviews/screens/FIXPARENT/S09-gate-1280x800.png`, `reviews/screens/FIXPARENT/S09-gate-390x844.png`

## Lệch so với yêu cầu / nợ
- Không có.

## Câu hỏi cho Owner/Claude
- Không có.
