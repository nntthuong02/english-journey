import { assetUrl } from '../app/assets';
import styles from './StationNode.module.css';

export type StationNodeState = 'locked' | 'open' | 'done' | 'today';

export interface StationNodeProps {
  label: string;
  state?: StationNodeState;
  statusLabel?: string;
  iconSrc?: string;
  onClick?: () => void;
  className?: string;
}

const STATE_DEFAULTS: Record<StationNodeState, { statusVi: string; icon: string }> = {
  locked: { statusVi: 'Đang khóa', icon: '/img/ui/lock.png' },
  open: { statusVi: 'Đang mở', icon: '/img/ui/play_today.png' },
  done: { statusVi: 'Đã xong', icon: '/img/ui/star.png' },
  today: { statusVi: 'Bài hôm nay', icon: '/img/ui/play_today.png' },
};

export function StationNode({
  label,
  state = 'open',
  statusLabel,
  iconSrc,
  onClick,
  className,
}: StationNodeProps) {
  const defaults = STATE_DEFAULTS[state];
  const resolvedStatus = statusLabel ?? defaults.statusVi;
  const resolvedIcon = iconSrc ?? defaults.icon;
  const isLocked = state === 'locked';

  return (
    <button
      type="button"
      className={`${styles.station} ${styles[state]} ${className ?? ''}`.trim()}
      onClick={onClick}
      disabled={isLocked}
      aria-label={`${label} — ${resolvedStatus}`}
    >
      <span className={styles.circleRing}>
        <span className={styles.circle}>
          <img src={assetUrl(resolvedIcon)} alt="" className={styles.icon} aria-hidden="true" />
        </span>
      </span>
      <span className={styles.namePill} lang="en">
        {label}
      </span>
    </button>
  );
}
