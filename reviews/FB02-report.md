STATUS: DONE
# FB02 — Tự động đồng bộ khi hoàn thành bài & Màn đăng nhập đầu app trước S00 — vòng r1 — 2026-12-06

## Kế hoạch ngắn (đã thực hiện)
- Phạm vi file: `src/cloud/` (`types.ts`, `firebase.ts`, `loginGate.ts`, `sync.ts`, `index.ts`, `loginGate.test.ts`, `sync.test.ts`), `src/db/repositories/rewards.ts`, `src/features/S15/StoryQuizScreen.tsx`, `src/components/` (`CloudSyncBadge.tsx`, `CloudSyncBadge.module.css`, `TopBarKid.tsx`, `TopBarKid.module.css`, `index.ts`), `src/features/shared/LessonHeader.tsx`, `src/features/S00/` (`AuthGatePanel.tsx`, `AuthGatePanel.module.css`, `ProfileSelectScreen.tsx`, `S00toS02.test.tsx`), `src/features/S11/` (`ParentSettingsScreen.tsx`, `ParentSettingsScreen.module.css`), `src/features/S08/S08toS12.test.tsx`, `src/app/router.test.tsx`, `tests/e2e/` (`fixtures.ts`, `fb02.spec.ts`, `flow.spec.ts`, `ui08.spec.ts`, `unlock.spec.ts`, `wire1.spec.ts`, `wire2.spec.ts`, `wire3.spec.ts`).
- Không thay đổi `data/`, `docs/`, `design/`, `prompts/`, `tools/`.

## Đã làm
1. **Tự động đồng bộ khi hoàn thành bài/phiên (`src/cloud/sync.ts`, `src/db/repositories/rewards.ts`, `src/features/S15/StoryQuizScreen.tsx`):**
   - Đặt `SYNC_DEBOUNCE_MS = 2000` (2 giây) trong `schedulePushSync()` để gom nhiều thay đổi khi hoàn thành phiên học rồi đẩy lên Firestore ngay, không đợi thoát app.
   - Bổ sung `hasPendingChanges` trong `useCloudSyncStore` (đồng bộ với `kiddo_cloud_dirty` ở `localStorage`). Chỉ chạy đồng bộ khi đã cấu hình Firebase, đã đăng nhập và không có `pendingSwitch`; khi mất mạng (`navigator.onLine === false`) thì giữ hàng đợi `hasPendingChanges = true` (`status: 'offline'`) và tự thử lại ngay khi sự kiện `online` kích hoạt.
   - Bổ sung `notifyLocalDataChanged()` khi nhận sticker mới trong `rewardsRepo.grant` (`src/db/repositories/rewards.ts`) và ghi phiên `story-quiz` (`stars: 0`, `topicId: story_quiz_<id>`) khi hoàn thành quiz truyện ở `S15/StoryQuizScreen.tsx` (kích hoạt đặt lịch đồng bộ mà không đánh dấu sớm hoàn thành đảo hay thay đổi số sao).
   - Xác nhận toàn bộ điểm hoàn thành: S03/S04/S05/S06/S13/S18 (`completeStudySession` + `rewardsRepo.grant`), S15 quiz truyện (`story-quiz`), S24/S25/S27/S28 IOE (`sessionsRepo.create` + `ioeResultsRepo.save`), S29/S32 luyện nói (`sessionsRepo.create`), S21 nhiệm vụ (`missionsRepo` + `sessionsRepo.create`), S22 thú cưng (`savePetProgress`). Các thao tác ghi từng câu trả lời (`progressRepo.recordAttempt`, `progressRepo.upsert`, `mistakesRepo.recordWrong`) **không** kích hoạt đồng bộ đám mây (tuân thủ `docs/12_FIREBASE.md` §4).
   - Tạo `CloudSyncBadge` (`src/components/CloudSyncBadge.tsx` + `.module.css`) gắn trên `TopBarKid` và `LessonHeader`: hiển thị nhẹ `"Đã lưu lên mạng"` / `"Đang đồng bộ"` / `"Chưa đồng bộ"` (không chặn bé, không âm thanh, không hiển thị hộp báo lỗi làm phiền bé — lỗi chi tiết chỉ hiện ở S11 Cài đặt). Chỉnh layout `.left` của `TopBarKid` để badge nằm gọn trên hàng đầu ở viewport 390px, không chèn ép nút `Sticker` / `Cài đặt`.

2. **Màn đăng nhập đầu app trước S00 & nhắc chế độ khách ở S11 (`src/cloud/loginGate.ts`, `src/features/S00/AuthGatePanel.tsx`, `src/features/S00/ProfileSelectScreen.tsx`, `src/features/S11/ParentSettingsScreen.tsx`):**
   - Tạo hàm thuần `getLoginGateDecision` và helper `isGuestModeSelected` / `setGuestModeSelected` dùng `sessionStorage` (`kiddo_guest_mode_v1`):
     - Chưa cấu hình Firebase (`configured: false`): bỏ qua màn đăng nhập, vào thẳng S00.
     - Đã đăng nhập (`user !== null`): bỏ qua màn đăng nhập, vào thẳng S00.
     - Đã chọn khách trong phiên (`sessionStorage`): không hỏi lại khi quay về `/` (`Đổi hồ sơ`); mở phiên trình duyệt mới mà chưa đăng nhập sẽ hỏi lại.
     - Offline: vẫn cho bấm `"Vào chế độ khách"`; nút `"Đăng nhập bằng Google"` bị khoá và hiển thị `"Cần mạng để đăng nhập"`.
   - Giao diện `AuthGatePanel` dành cho người lớn, chữ rõ, không gây bấm nhầm, responsive 1440 / 1280 / 768 / 390:
     - Nút lớn `"Đăng nhập bằng Google"` (gọi `signInParentGoogle` → `src/cloud/auth.ts`, kéo & gộp hồ sơ từ Firestore rồi tự vào S00; nếu đăng nhập tài khoản Google khác có dữ liệu cục bộ thì hiện hộp xác nhận gộp/thay thế/huỷ ngay trước S00).
     - Hộp cảnh báo nổi bật ngay trên nút khách: `"Nếu không đăng nhập, tiến trình học chỉ lưu trên máy này và sẽ mất khi xoá dữ liệu trình duyệt hoặc đổi máy."`
     - Nút `"Vào chế độ khách"`.
   - Cập nhật thẻ **Đồng bộ đám mây** trong `S11/ParentSettingsScreen.tsx`: khi đang ở chế độ khách (`cloudConfigured && !cloudUser && isGuestMode`), hiển thị khung nhắc phụ huynh đăng nhập Google để lưu và đồng bộ tiến trình (giữ chiều cao `1280×800` vừa khung).

3. **Unit test & E2E (`src/cloud/loginGate.test.ts`, `src/cloud/sync.test.ts`, `tests/e2e/fb02.spec.ts`):**
   - Thêm `src/cloud/loginGate.test.ts` (7 test): mọi nhánh quyết định hiện màn đăng nhập + lưu `sessionStorage`.
   - Thêm `src/cloud/sync.test.ts` (4 test): gom thay đổi theo debounce 2 giây (bài học, sticker, IOE, nhiệm vụ), không đồng bộ sau từng câu trả lời (`progressRepo.recordAttempt`, `mistakesRepo.recordWrong`), không đồng bộ khi chưa đăng nhập, xếp hàng khi offline và tự đồng bộ lại khi `online`, từ chối đăng nhập Google khi offline.
   - Bổ sung test trong `S00toS02.test.tsx`, `S08toS12.test.tsx`, `router.test.tsx`.
   - Thêm `tests/e2e/fb02.spec.ts` (3 test) kiểm tra toàn luồng đăng nhập → chế độ khách → S00 → giữ phiên → nhắc ở S11 trên 1440/1280/768/390, trạng thái offline, và bypass khi tắt Firebase; cập nhật `tests/e2e/fixtures.ts` (`passGuestLoginIfShown`) cho các E2E đi từ `/`.

## File thay đổi / tạo mới
- `src/cloud/loginGate.ts`, `src/cloud/loginGate.test.ts`, `src/cloud/sync.test.ts` — logic quyết định màn đăng nhập, `sessionStorage` khách, unit test quyết định & debounce/offline sync.
- `src/cloud/{types.ts,firebase.ts,sync.ts,index.ts}` — `hasPendingChanges`, `SYNC_DEBOUNCE_MS = 2000`, hàng đợi offline/retry online, kiểm tra offline trước khi bật popup Google, hook mock cấu hình cho E2E.
- `src/db/repositories/rewards.ts`, `src/features/S15/StoryQuizScreen.tsx` — kích hoạt `notifyLocalDataChanged` khi nhận sticker và hoàn thành quiz truyện.
- `src/components/{CloudSyncBadge.tsx,CloudSyncBadge.module.css,TopBarKid.tsx,TopBarKid.module.css,index.ts}`, `src/features/shared/LessonHeader.tsx` — badge trạng thái đồng bộ nhẹ trên thanh trên.
- `src/features/S00/{AuthGatePanel.tsx,AuthGatePanel.module.css,ProfileSelectScreen.tsx,S00toS02.test.tsx}` — màn đăng nhập Google / chế độ khách trước S00 + unit test.
- `src/features/S11/{ParentSettingsScreen.tsx,ParentSettingsScreen.module.css}`, `src/features/S08/S08toS12.test.tsx`, `src/app/router.test.tsx` — nhắc đăng nhập khi ở chế độ khách ở S11 + unit test.
- `tests/e2e/{fb02.spec.ts,fixtures.ts,flow.spec.ts,ui08.spec.ts,unlock.spec.ts,wire1.spec.ts,wire2.spec.ts,wire3.spec.ts}` — E2E màn đăng nhập / khách / offline / bypass + chụp màn hình.

## Bằng chứng
- `npm run lint`: PASS (`eslint .`, exit 0).
- `npm run test`: PASS (**32 files, 187/187 tests**).
- `npm run build`: PASS (`validate:data`: 24 topics, 500 words, 68 sentence patterns; `tsc --noEmit`; `vite build` 576 precache entries).
- `npm run e2e`: PASS (**39/39** Playwright tests).
- Ảnh chụp màn hình kiểm tra trực quan (không tràn ngang, chữ rõ, badge S01 390px gọn 2 hàng):
  - `reviews/screens/FB02/S00-login-1280x800.png`
  - `reviews/screens/FB02/S00-login-390x844.png`
  - `reviews/screens/FB02/S11-guest-1280x800.png`
  - `reviews/screens/FB02/S11-guest-390x844.png`
  - `reviews/screens/FB02/S01-map-1280x800.png`
  - `reviews/screens/FB02/S01-map-390x844.png`

## Lệch so với yêu cầu / nợ
- Luồng đăng nhập Google OAuth pop-up thật với Firestore live 2 máy chưa thực hiện tự động trong Playwright/Vitest (đã kiểm thử logic kéo/gộp ở `merge.test.ts` và luồng `signInParentGoogle` + kéo dữ liệu qua mock/unit test; phần OAuth pop-up thật cần Owner bấm tay trên trình duyệt).

## Câu hỏi cho Owner/Claude
- Không có; sẵn sàng review.
