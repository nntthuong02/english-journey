import { assetUrl } from '../app/assets';
import styles from './AudioButton.module.css';

export type AudioButtonMode = 'normal' | 'slow';
export type AudioButtonState = 'idle' | 'playing';

export interface AudioButtonProps {
  mode?: AudioButtonMode;
  state?: AudioButtonState;
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  label?: string;
  size?: 'md' | 'lg';
  className?: string;
}

const MODE_META: Record<AudioButtonMode, { src: string; defaultLabel: string }> = {
  normal: {
    src: '/img/ui/speaker.png',
    defaultLabel: 'Nghe phát âm',
  },
  slow: {
    src: '/img/ui/turtle_speed.png',
    defaultLabel: 'Nghe chậm',
  },
};

export function AudioButton({
  mode = 'normal',
  state = 'idle',
  onClick,
  disabled = false,
  ariaLabel,
  label,
  size = 'md',
  className,
}: AudioButtonProps) {
  const meta = MODE_META[mode];
  const isPlaying = state === 'playing';

  const classes = [
    styles.button,
    styles[size],
    label ? styles.withLabel : '',
    isPlaying ? styles.playing : styles.idle,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? meta.defaultLabel}
      aria-pressed={isPlaying}
    >
      <img src={assetUrl(meta.src)} alt="" className={styles.icon} aria-hidden="true" />
      {label ? (
        <span className={styles.label} aria-hidden="true">
          {label}
        </span>
      ) : null}
    </button>
  );
}
