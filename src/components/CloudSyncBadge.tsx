import { useCloudSyncStore } from '../cloud';
import styles from './CloudSyncBadge.module.css';

export interface CloudSyncBadgeProps {
  compact?: boolean;
  className?: string;
}

export function CloudSyncBadge({ compact = false, className }: CloudSyncBadgeProps) {
  const configured = useCloudSyncStore((s) => s.configured);
  const user = useCloudSyncStore((s) => s.user);
  const status = useCloudSyncStore((s) => s.status);
  const hasPendingChanges = useCloudSyncStore((s) => s.hasPendingChanges);

  if (!configured || status === 'disabled') {
    return null;
  }

  let variant: 'synced' | 'syncing' | 'unsynced' = 'unsynced';
  let label = 'Chưa đồng bộ';
  let title = user
    ? 'Chưa đồng bộ — dữ liệu đang lưu trên máy và sẽ tự đồng bộ khi có mạng'
    : 'Chưa đồng bộ — chế độ khách chỉ lưu trên máy';

  if (user && status === 'syncing') {
    variant = 'syncing';
    label = 'Đang đồng bộ';
    title = 'Đang đồng bộ dữ liệu lên mạng';
  } else if (user && status === 'idle' && !hasPendingChanges) {
    variant = 'synced';
    label = 'Đã lưu lên mạng';
    title = 'Đã lưu lên mạng';
  }

  return (
    <span
      className={`${styles.badge} ${styles[variant]} ${compact ? styles.compact : ''} ${className ?? ''}`.trim()}
      title={title}
      aria-label={title}
    >
      {variant === 'synced' ? (
        <svg className={styles.icon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M6.2 15.5h8.2a3.3 3.3 0 0 0 .4-6.58A4.7 4.7 0 0 0 5.7 7.6a3.7 3.7 0 0 0 .5 7.9Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="m7.7 11.4 1.7 1.7 3.3-3.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : variant === 'syncing' ? (
        <svg className={styles.icon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M6.2 15.5h8.2a3.3 3.3 0 0 0 .4-6.58A4.7 4.7 0 0 0 5.7 7.6a3.7 3.7 0 0 0 .5 7.9Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M10 9.1v3.8m0-3.8-1.4 1.4M10 9.1l1.4 1.4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg className={styles.icon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M6.2 15.5h8.2a3.3 3.3 0 0 0 .4-6.58A4.7 4.7 0 0 0 5.7 7.6a3.7 3.7 0 0 0 .5 7.9Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="10.2" cy="11.5" r="1.2" fill="currentColor" />
        </svg>
      )}
      <span className={styles.label}>{label}</span>
    </span>
  );
}
