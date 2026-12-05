# 12 — Firebase: đăng nhập Google và lưu dữ liệu học

Trạng thái: **tài liệu, chưa code**. Quyết định D-020.

## 1. Mục tiêu và nguyên tắc
- Giữ tiến độ học khi đổi máy, xoá trình duyệt; dùng chung nhiều thiết bị.
- **Phụ huynh** đăng nhập Google, đặt sau cổng phụ huynh. Bé không đăng nhập.
- **Không bắt buộc đăng nhập.** Chưa đăng nhập hoặc mất mạng thì app chạy như hiện tại.
- Dexie (IndexedDB) vẫn là nguồn chính trên máy; Firestore là bản đồng bộ.
- **Không đưa lên mạng:** bản ghi âm, ảnh bé chụp. (Cloud Storage còn yêu cầu gói trả phí Blaze.)

## 2. Owner làm trên Firebase Console (một lần)
1. https://console.firebase.google.com → **Add project** (không cần Google Analytics).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, chọn email hỗ trợ.
3. **Authentication → Settings → Authorized domains:** có sẵn `localhost`; thêm tên miền web khi phát hành.
4. **Build → Firestore Database → Create database**, chế độ **Production**, vùng `asia-southeast1` (không đổi được sau này).
5. **Firestore → Rules:** dán nội dung mục 5 → **Publish**.
6. **Project settings → Your apps → Web (`</>`)** → đăng ký app, chép khối `firebaseConfig`.
7. Tạo file `.env.local` ở thư mục dự án:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Cấu hình web này không phải mật khẩu; dữ liệu được bảo vệ bằng Rules. **Không bao giờ** đưa file service account (khoá admin) vào dự án.
Gói miễn phí Spark đủ cho gia đình; kiểm hạn mức hiện hành trên trang giá của Firebase.

## 3. Cấu trúc Firestore
```
users/{uid}                              { createdAt, schemaVersion }
users/{uid}/profiles/{profileId}         { name, avatar, createdAt, settings, pet, updatedAt, deletedAt? }
  .../progress/{topicId}                 { words: { <wordId>: {box,due,seen,correct,wrong,lastLevel,letterErrors} }, updatedAt }
  .../sessions/{sessionId}               SessionRecord
  .../rewards/{stickerId}                { earnedAt }
  .../ioeResults/{id}                    IoeResultRecord
  .../mistakes/{questionKey}             MistakeRecord
  .../missions/{date_missionId}          MissionRecord
users/{uid}/videos/{id}                  video phụ huynh tự thêm
```
Tiến độ từ gộp theo chủ đề để giảm số lượt ghi.

## 4. Quy tắc đồng bộ
| Dữ liệu | Khi hai bên khác nhau |
|---|---|
| Hồ sơ, cài đặt, thú cưng | bản có `updatedAt` mới hơn |
| Tiến độ từng từ | bản có `seen` lớn hơn; bằng nhau thì `due` muộn hơn |
| Phiên học, sticker, kết quả IOE | gộp cả hai theo id |
| Sổ lỗi | `count` lớn hơn |
| Nhiệm vụ | cờ đã làm / đã xác nhận: `true` thắng |

- Đẩy lên **cuối mỗi phiên học** và khi app trở lại online; không ghi sau từng câu trả lời.
- Kéo về khi đăng nhập và khi mở app.
- Lần đăng nhập đầu trên máy đã có dữ liệu: **gộp**, không ghi đè; xuất bản sao JSON trước.
- Đăng xuất: giữ dữ liệu trên máy, ngừng đồng bộ. Đăng nhập tài khoản khác: hỏi trước khi gộp.
- "Xoá dữ liệu": hỏi riêng việc xoá cả bản trên mạng, rồi xoá thật các document.
- Các mục đang ở `localStorage` cần đồng bộ: thú cưng, video tự thêm. Hồ sơ đang chọn và đồng hồ học trong ngày giữ tại máy.

## 5. Firestore Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## 6. Việc code (task FB01, Antigravity)
- Thư viện `firebase` (modular), **nạp động** để không làm nặng lần mở đầu.
- `src/cloud/`: `firebase.ts` (thiếu biến môi trường thì tắt tính năng), `auth.ts` (`signInWithPopup` Google), `sync.ts`, `merge.ts` (hàm thuần).
- Thêm `updatedAt` vào bản ghi cần so sánh; nâng phiên bản Dexie có migration, không mất dữ liệu cũ.
- UI trong S11: nút đăng nhập, tài khoản đang dùng, lần đồng bộ cuối, "Đồng bộ ngay", đăng xuất, báo lỗi dễ hiểu.
- `.env.local` nằm trong `.gitignore`; thêm `.env.example`. File `firestore.rules` đúng mục 5.
- Test: unit cho `merge.ts`; Rules thử bằng Emulator (cần Java) hoặc ghi rõ là chưa thử.
- Nghiệm thu: học trên máy A → đăng nhập máy B thấy đúng sao và tiến độ; tắt mạng vẫn học được; tài khoản khác không đọc được dữ liệu.

## 7. Riêng tư
Dữ liệu của trẻ em: chỉ lưu thứ cần cho việc học; khuyên dùng **tên gọi ở nhà**, không dùng họ tên đầy đủ. Nếu phát hành cho người ngoài gia đình, cần trang chính sách riêng tư, sự đồng ý của phụ huynh và rà quy định bảo vệ dữ liệu cá nhân hiện hành.
