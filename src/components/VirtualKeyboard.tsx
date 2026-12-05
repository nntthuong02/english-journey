import styles from './VirtualKeyboard.module.css';

export type VirtualKeyboardVariant = 'subset' | 'qwerty';

export interface VirtualKeyboardProps {
  variant?: VirtualKeyboardVariant;
  letters?: string[];
  selectedLetters?: string[];
  disabledLetters?: string[];
  onKeyPress?: (letter: string) => void;
  className?: string;
}

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const DEFAULT_SUBSET = ['A', 'B', 'C', 'E', 'I', 'O', 'T'];

export function VirtualKeyboard({
  variant = 'subset',
  letters = DEFAULT_SUBSET,
  selectedLetters = [],
  disabledLetters = [],
  onKeyPress,
  className,
}: VirtualKeyboardProps) {
  const selectedSet = new Set(selectedLetters.map((l) => l.toUpperCase()));
  const disabledSet = new Set(disabledLetters.map((l) => l.toUpperCase()));

  const rows = variant === 'qwerty' ? QWERTY_ROWS : [letters.map((l) => l.toUpperCase())];

  return (
    <div
      className={`${styles.keyboard} ${styles[variant]} ${className ?? ''}`.trim()}
      role="group"
      aria-label={variant === 'qwerty' ? 'Bàn phím QWERTY' : 'Bàn phím chữ gợi ý'}
    >
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className={styles.row}>
          {row.map((keyChar) => {
            const isSelected = selectedSet.has(keyChar);
            const isDisabled = disabledSet.has(keyChar);
            return (
              <button
                key={keyChar}
                type="button"
                className={`${styles.key} ${isSelected ? styles.selected : ''}`.trim()}
                disabled={isDisabled}
                aria-pressed={isSelected}
                aria-label={`Chữ ${keyChar}`}
                onClick={() => onKeyPress?.(keyChar)}
                lang="en"
              >
                {keyChar}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
