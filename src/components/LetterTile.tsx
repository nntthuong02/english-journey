import styles from './LetterTile.module.css';

export type LetterTileState =
  'default' | 'selected' | 'correct' | 'wrong' | 'hidden-slot' | 'disabled';

export interface LetterTileProps {
  letter?: string;
  state?: LetterTileState;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

export function LetterTile({
  letter = '',
  state = 'default',
  onClick,
  ariaLabel,
  className,
}: LetterTileProps) {
  const isDisabled = state === 'disabled';
  const isHiddenSlot = state === 'hidden-slot';
  const displayChar = isHiddenSlot ? '_' : letter;

  const classes = [styles.tile, styles[state], className ?? ''].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel ?? (isHiddenSlot ? 'Ô chữ trống' : `Chữ ${letter}`)}
      aria-pressed={state === 'selected'}
    >
      <span className={styles.char} lang="en">
        {displayChar}
      </span>
      {state === 'correct' ? (
        <span className={styles.statusIcon} aria-hidden="true">
          ✓
        </span>
      ) : null}
      {state === 'wrong' ? (
        <span className={styles.statusIcon} aria-hidden="true">
          ✕
        </span>
      ) : null}
    </button>
  );
}
