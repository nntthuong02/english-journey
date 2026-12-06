import { assetUrl } from '../app/assets';
import { WordImage } from './WordImage';
import styles from './PictureCard.module.css';

export type PictureCardState = 'default' | 'selected' | 'correct' | 'wrong';

export interface PictureCardProps {
  label: string;
  imageSrc?: string | null;
  state?: PictureCardState;
  showLabel?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function PictureCard({
  label,
  imageSrc,
  state = 'default',
  showLabel = false,
  onClick,
  disabled = false,
  className,
}: PictureCardProps) {
  const classes = [styles.card, styles[state], className ?? ''].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={state === 'selected'}
    >
      <div className={styles.mediaBox}>
        <WordImage src={imageSrc} alt={label} placeholderLabel={showLabel ? '' : label} />
      </div>
      {showLabel ? (
        <span className={styles.caption} lang="en">
          {label}
        </span>
      ) : null}
      {state === 'correct' ? (
        <img src={assetUrl('/img/ui/check.png')} alt="" className={styles.badge} aria-hidden="true" />
      ) : null}
      {state === 'wrong' ? (
        <span className={styles.wrongBadge} aria-hidden="true">
          ✕
        </span>
      ) : null}
    </button>
  );
}
