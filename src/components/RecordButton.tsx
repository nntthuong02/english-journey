import styles from './RecordButton.module.css';

export type RecordButtonState = 'idle' | 'recording' | 'has-recording' | 'playing';

export interface RecordButtonProps {
  state?: RecordButtonState;
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_LABELS: Record<RecordButtonState, string> = {
  idle: 'Ghi âm giọng nói',
  recording: 'Đang ghi âm, chạm để dừng',
  'has-recording': 'Đã có bản ghi, chạm để ghi lại',
  playing: 'Đang phát lại bản ghi',
};

export function RecordButton({
  state = 'idle',
  onClick,
  disabled = false,
  ariaLabel,
  className,
}: RecordButtonProps) {
  const classes = [styles.button, styles[state], className ?? ''].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? DEFAULT_LABELS[state]}
      aria-pressed={state === 'recording' || state === 'playing'}
    >
      <svg className={styles.micIcon} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect x="11" y="4" width="10" height="15" rx="5" fill="currentColor" />
        <path d="M16 19v6M11 25h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {state === 'has-recording' ? <span className={styles.readyBadge} aria-hidden="true" /> : null}
    </button>
  );
}
