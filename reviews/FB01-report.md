STATUS: DONE
# FB01 — Đăng nhập Google, đồng bộ Firestore và deploy GitHub Pages — vòng r1 — 2026-12-06

## Đã làm
- Cài đặt thư viện `firebase` (`^13.4.0`, modular SDK) vào `package.json`; chỉ sử dụng `firebase/app`, `firebase/auth`, `firebase/firestore` qua dynamic `import()` (tách chunk riêng, không làm nặng bundle chính; không dùng Analytics, Storage, Messaging).
- Xây dựng lớp đồng bộ đám mây trong `src/cloud/`:
  - `firebase.ts`: đọc 4 biến `VITE_FIREBASE_*` từ `import.meta.env`, thiếu biến nào thì tắt tính năng (`isFirebaseConfigured() === false`) để app chạy cục bộ như cũ.
  - `auth.ts`: `signInWithPopup` với `GoogleAuthProvider`, `signOutCloud`, `subscribeAuthState`, ánh xạ mã lỗi Firebase sang thông báo tiếng Việt dễ hiểu.
  - `merge.ts`: các hàm gộp thuần theo đúng bảng quy tắc `docs/12_FIREBASE.md` §4 (hồ sơ/cài đặt/thú cưng theo `updatedAt` mới hơn + hỗ trợ xoá mềm `deletedAt`; tiến độ từ theo `seen` lớn hơn rồi `due` muộn hơn; phiên học/sticker/IOE gộp union theo id; sổ lỗi theo `count` lớn hơn; nhiệm vụ `true` thắng; video tự thêm theo `updatedAt` + `deletedAt`).
  - `sync.ts` & `syncEvents.ts`: đồng bộ theo cấu trúc Firestore `users/{uid}/profiles/{profileId}/...` (tiến độ từ gộp theo `topicId`, không tải `recordings` hay ảnh bé chụp), giữ nguyên `activeProfileId` và đồng hồ học trong ngày ở máy, sao lưu JSON trước khi gộp lần đầu, hỏi xác nhận khi chuyển tài khoản Google khác, hỗ trợ tuỳ chọn xoá dữ liệu trên đám mây khi xoá toàn bộ dữ liệu; kéo về khi mở app/đăng nhập và đẩy lên sau khi kết thúc phiên học / khi online trở lại.
- Nâng cấp Dexie v1 → v2 (`src/db/dexie.ts`, `src/db/types.ts`, `src/db/backup.ts`, `src/db/repositories/`): bổ sung `updatedAt`, `deletedAt` (soft-delete hồ sơ), `pet`, giữ nguyên toàn bộ dữ liệu cũ và backfill `updatedAt` khi migrate.
- Cập nhật màn hình phụ huynh S11 (`src/features/S11/ParentSettingsScreen.tsx` + `.module.css`): thêm thẻ **Đồng bộ đám mây** (trạng thái chưa bật khi thiếu cấu hình, nút đăng nhập Google, email/tên tài khoản đang dùng, lần đồng bộ cuối, nút "Đồng bộ ngay", nút "Đăng xuất", hộp báo lỗi tiếng Việt, hộp thoại xác nhận đổi tài khoản và tuỳ chọn xoá dữ liệu đám mây trong modal xoá 2 bước). Bố cục 3 cột desktop (1280×800 vừa khít `scrollHeight <= 800`, 2 cột tablet, 1 cột mobile 390px).
- Tạo `firestore.rules` (khớp `docs/12_FIREBASE.md` §5) và `.env.example` (4 tên biến rỗng); xác nhận `.env.local` không bị git theo dõi.
- Cấu hình deploy GitHub Pages subpath `/english-journey/`:
  - `vite.config.ts`: đọc `VITE_BASE` (mặc định `/`), đồng bộ `manifest.start_url`, `manifest.scope`, `manifest.icons[0].src`, `workbox.navigateFallback` theo `base`, và plugin tự sao chép `dist/index.html` → `dist/404.html` sau khi build.
  - `src/app/router.tsx`: chọn **`BrowserRouter` (`createBrowserRouter` với `basename: import.meta.env.BASE_URL`) + `404.html`** thay vì `HashRouter` vì: URL sạch, tương thích tốt với redirect/OAuth và giữ nguyên toàn bộ bộ test E2E hiện có (`/map`, `/parent/settings`...) mà vẫn chạy được khi truy cập trực tiếp deep-link trên GitHub Pages thông qua `404.html`.
  - Tạo helper `assetUrl()` (`src/app/assets.ts`), biến CSS `--sea-sky-bg` (`src/main.tsx`), cập nhật `index.html` (`%BASE_URL%icons/pwa-icon.svg`), `src/audio/player.ts`, `src/app/learningProgress.ts`, `src/features/shared/ioeHelpers.ts`, toàn bộ component và màn hình `src/components/*.tsx`, `src/features/**/*.tsx`, `src/features/**/*.module.css` để không còn đường dẫn gốc cứng `/img/...`, `/audio/...`, `/icons/...`.
  - Tạo `.github/workflows/deploy.yml`: kích hoạt khi push `main`, dùng `VITE_BASE=/english-journey/`, đọc 4 biến `VITE_FIREBASE_*` từ GitHub Actions **Variables** (`vars.*`, không dùng `secrets.*`), quyền `pages: write` + `id-token: write`, deploy bằng `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`.

## File thay đổi / tạo mới
- `package.json`, `package-lock.json` — thêm `firebase` (`^13.4.0`).
- `.env.example`, `firestore.rules`, `.github/workflows/deploy.yml` — cấu hình mẫu env, rules bảo mật Firestore, workflow GitHub Pages.
- `vite.config.ts`, `index.html`, `src/main.tsx`, `src/app/assets.ts`, `src/app/router.tsx`, `src/app/Providers.tsx` — cấu hình `VITE_BASE`, `404.html`, `assetUrl`, `--sea-sky-bg`, `basename`, khởi tạo cloud sync.
- `src/cloud/{types.ts,firebase.ts,merge.ts,auth.ts,sync.ts,syncEvents.ts,index.ts,merge.test.ts}` — module Firebase Auth + Firestore sync + hàm gộp thuần + unit test.
- `src/db/{types.ts,dexie.ts,backup.ts,db.test.ts}` & `src/db/repositories/{profiles.ts,progress.ts,sessions.ts,ioeResults.ts,mistakes.ts,missions.ts}` — migration Dexie v2 (`updatedAt`, `deletedAt`, `pet`) + kích hoạt đồng bộ sau phiên học + test migration.
- `src/app/{learningProgress.ts,petState.ts}`, `src/audio/player.ts`, `src/features/shared/{ioeHelpers.ts,speakingHelpers.ts,LessonHeader.tsx,ParentHeader.tsx}` — chuẩn hoá đường dẫn theo `BASE_URL` và đồng bộ thú cưng / video tự thêm.
- `src/features/S11/{ParentSettingsScreen.tsx,ParentSettingsScreen.module.css}`, `src/features/S08/S08toS12.test.tsx` — UI đồng bộ Google trong S11 + unit test các trạng thái S11.
- `src/components/*.tsx`, `src/features/**/*.tsx`, `src/features/**/*.module.css` — chuyển các đường dẫn `/img/...` sang `assetUrl(...)` và `var(--sea-sky-bg, none)`.

## Bằng chứng
- `npm run lint`: PASS (`eslint .` thoát 0, không lỗi/cảnh báo).
- `npm run test`: PASS (**30 files, 173/173 tests**, gồm 6 test trong `src/cloud/merge.test.ts`, 5 test trong `src/db/db.test.ts` gồm migration v1→v2, và 7 test trong `src/features/S08/S08toS12.test.tsx`).
- `npm run build` (mặc định `/` và `VITE_BASE=/english-journey/`): PASS (`validate:data` 24 topics / 500 words / 68 sentence patterns + `tsc --noEmit` + `vite build`, sinh `dist/404.html`, `dist/manifest.webmanifest` với `start_url`/`scope` `/english-journey/`, `dist/sw.js` 576 entries).
- Kiểm tra `vite preview` với `VITE_BASE=/english-journey/` qua Playwright tại `http://127.0.0.1:4175/english-journey/`: PASS — 0 lỗi trang (`pageErrors: []`), 0 request lỗi (`failedRequests: []`), 0 response HTTP ≥ 400 (`badResponses: []`) trên S00 → S01 → S02 → S09 → S10 → S11 và `manifest.webmanifest`; ảnh chụp S11: `reviews/screens/FB01/S11-cloud-1280x800.png` (1280×800 vừa khung, `scrollWidth=1280`, `scrollHeight=800`) và `reviews/screens/FB01/S11-cloud-390x844.png` (`scrollWidth=390`).
- `npm run e2e`: PASS (**35/35** Playwright tests).
- `git ls-files .env.local`: rỗng (`.env.local` không bị git theo dõi).
- Grep `AIza[0-9A-Za-z_-]{20,}` toàn repo (trừ `.env.local`, `node_modules`, `dist`): 0 giá trị `apiKey` thật (chỉ khớp chuỗi base64 PNG trong log cũ `DS03-run1.log`).
- Firestore Rules Emulator: **NOT RUN** (Java 21 có sẵn nhưng máy chưa cài `firebase` CLI / `@firebase/rules-unit-testing`).

## 3 bước Owner cần làm để bật deploy & đăng nhập trên GitHub Pages
1. Vào GitHub repository → **Settings → Pages → Build and deployment → Source**: chọn **GitHub Actions**.
2. Vào GitHub repository → **Settings → Secrets and variables → Actions → tab Variables** (không phải Secrets), thêm 4 biến:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
3. Vào **Firebase Console → Authentication → Settings → Authorized domains** → **Add domain**, thêm `nntthuong02.github.io`.

## Lệch so với yêu cầu / nợ
- Kiểm thử **Firestore Rules bằng Emulator**: chưa chạy do chưa cài `firebase` CLI / bộ `@firebase/rules-unit-testing`.
- Nghiệm thu **đăng nhập Google thật trên 2 máy / 2 profile trình duyệt**: chưa chạy trực tiếp trong phiên tự động vì cần thao tác Google OAuth pop-up thủ công và domain hợp lệ; đã kiểm chứng logic gộp bằng unit test (`merge.test.ts`), migration Dexie (`db.test.ts`), và kiểm tra toàn bộ luồng offline/UI (`vitest` + `playwright`).

## Câu hỏi cho Owner/Claude
- Nhờ Owner thực hiện 3 bước cấu hình GitHub Pages + Firebase Authorized domains ở trên và thử đăng nhập Google giữa 2 trình duyệt/thiết bị sau khi push `main`.
