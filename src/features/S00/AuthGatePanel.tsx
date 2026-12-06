import {
  resolveAccountSwitch,
  signInParentGoogle,
  useCloudSyncStore,
} from '../../cloud';
import { Button } from '../../components';
import styles from './AuthGatePanel.module.css';

export interface AuthGatePanelProps {
  offline: boolean;
  onEnterGuest: () => void;
}

export function AuthGatePanel({ offline, onEnterGuest }: AuthGatePanelProps) {
  const cloudStatus = useCloudSyncStore((s) => s.status);
  const cloudError = useCloudSyncStore((s) => s.error);
  const pendingSwitch = useCloudSyncStore((s) => s.pendingSwitch);

  const isSyncing = cloudStatus === 'syncing';
  const googleDisabled = offline || isSyncing;

  if (pendingSwitch) {
    return (
      <div className={styles.gateWrap}>
        <span className={styles.parentBadge}>Dành cho ba mẹ · Đổi tài khoản đồng bộ</span>
        <h1 id="s00-heading" className={styles.title}>
          Đổi tài khoản Google đồng bộ?
        </h1>
        <p className={styles.subtitle}>
          Thiết bị đang có dữ liệu học tập từ{' '}
          <strong>{pendingSwitch.previousEmail ?? 'tài khoản trước'}</strong>. Ba mẹ muốn xử lý
          thế nào khi chuyển sang{' '}
          <strong>{pendingSwitch.nextUser.email ?? 'tài khoản mới'}</strong>?
        </p>

        <div className={styles.switchActions}>
          <Button
            variant="primary"
            disabled={isSyncing}
            onClick={() => void resolveAccountSwitch('merge')}
          >
            {isSyncing ? 'Đang đồng bộ...' : 'Gộp dữ liệu vào tài khoản mới'}
          </Button>
          <Button
            variant="secondary"
            disabled={isSyncing}
            onClick={() => void resolveAccountSwitch('replace-local')}
          >
            Chỉ dùng dữ liệu của tài khoản mới
          </Button>
          <button
            type="button"
            className={styles.cancelSwitchBtn}
            disabled={isSyncing}
            onClick={() => void resolveAccountSwitch('cancel')}
          >
            Huỷ đăng nhập
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gateWrap}>
      <span className={styles.parentBadge}>Dành cho ba mẹ · Kiddo English</span>
      <h1 id="s00-heading" className={styles.title}>
        Đăng nhập để lưu tiến trình học của bé
      </h1>
      <p className={styles.subtitle}>
        Lưu số sao, từ đã học và sticker qua tài khoản Google để dùng trên nhiều máy (không tải
        ghi âm hay ảnh của bé).
      </p>

      <div className={styles.googleBlock}>
        <button
          type="button"
          className={styles.googleBtn}
          disabled={googleDisabled}
          onClick={() => void signInParentGoogle()}
          aria-label={
            offline
              ? 'Đăng nhập bằng Google — Cần mạng để đăng nhập'
              : 'Đăng nhập bằng Google'
          }
        >
          <svg className={styles.googleIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.4 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.3 2.6 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"
            />
          </svg>
          <span className={styles.googleTextStack}>
            <span className={styles.googleMainLabel}>
              {isSyncing ? 'Đang đăng nhập và đồng bộ...' : 'Đăng nhập bằng Google'}
            </span>
            {offline ? (
              <span className={styles.googleOfflineLabel}>Cần mạng để đăng nhập</span>
            ) : null}
          </span>
        </button>

        {cloudError && !offline ? (
          <p className={styles.errorBox} role="alert">
            {cloudError}
          </p>
        ) : null}
      </div>

      <div className={styles.divider} aria-hidden="true">
        <span className={styles.dividerLine} />
        <span className={styles.dividerText}>hoặc</span>
        <span className={styles.dividerLine} />
      </div>

      <div className={styles.guestSection}>
        <div className={styles.warningBox} role="note" aria-label="Lưu ý khi vào chế độ khách">
          <svg className={styles.warningIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5 2.8 19.5a1.2 1.2 0 0 0 1.04 1.8h16.32a1.2 1.2 0 0 0 1.04-1.8L12 3.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M12 9.5v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="17.2" r="1.2" fill="currentColor" />
          </svg>
          <p className={styles.warningText}>
            Nếu không đăng nhập, tiến trình học chỉ lưu trên máy này và sẽ mất khi xoá dữ liệu
            trình duyệt hoặc đổi máy.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          className={styles.guestBtn}
          onClick={onEnterGuest}
        >
          Vào chế độ khách
        </Button>
      </div>
    </div>
  );
}
