import { getFirebaseClient, isFirebaseConfigured } from './firebase';
import type { CloudUser } from './types';

function toCloudUser(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): CloudUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

export function formatFirebaseErrorVi(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Ba mẹ đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.';
    case 'auth/cancelled-popup-request':
      return 'Yêu cầu đăng nhập trước đó đã bị huỷ. Vui lòng thử lại.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đang chặn cửa sổ đăng nhập Google. Hãy cho phép bật pop-up rồi thử lại.';
    case 'auth/network-request-failed':
      return 'Không có kết nối mạng. Bé vẫn học bình thường, dữ liệu sẽ đồng bộ khi có mạng.';
    case 'auth/unauthorized-domain':
      return 'Tên miền web hiện tại chưa được thêm vào Authorized domains trên Firebase.';
    case 'auth/operation-not-allowed':
      return 'Đăng nhập Google chưa được bật trong Firebase Authentication.';
    case 'permission-denied':
      return 'Không có quyền truy cập dữ liệu đám mây cho tài khoản này.';
    case 'unavailable':
      return 'Máy chủ đồng bộ tạm thời không kết nối được. Dữ liệu vẫn được lưu an toàn trên máy.';
    default: {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return 'Thiết bị đang ngoại tuyến. Dữ liệu vẫn lưu trên máy và sẽ đồng bộ khi có mạng.';
      }
      const message = error instanceof Error ? error.message : '';
      return message
        ? `Không thể đồng bộ lúc này (${code || 'lỗi kết nối'}). Vui lòng thử lại sau.`
        : 'Không thể đồng bộ lúc này. Vui lòng thử lại sau.';
    }
  }
}

export async function signInWithGoogle(): Promise<CloudUser> {
  const client = await getFirebaseClient();
  if (!client) {
    throw new Error('Tính năng đồng bộ đám mây chưa được cấu hình Firebase.');
  }
  const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(client.auth, provider);
  return toCloudUser(credential.user);
}

export async function signOutCloud(): Promise<void> {
  const client = await getFirebaseClient();
  if (!client) {
    return;
  }
  const { signOut } = await import('firebase/auth');
  await signOut(client.auth);
}

export async function subscribeAuthState(
  onChange: (user: CloudUser | null) => void,
): Promise<() => void> {
  if (!isFirebaseConfigured()) {
    onChange(null);
    return () => {};
  }
  const client = await getFirebaseClient();
  if (!client) {
    onChange(null);
    return () => {};
  }
  const { onAuthStateChanged } = await import('firebase/auth');
  return onAuthStateChanged(client.auth, (firebaseUser) => {
    onChange(firebaseUser ? toCloudUser(firebaseUser) : null);
  });
}
