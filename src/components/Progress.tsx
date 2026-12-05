import styles from './Progress.module.css';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}

export function ProgressBar({ value, max = 100, label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div
      className={`${styles.track} ${className ?? ''}`.trim()}
      role="progressbar"
      aria-label={label ?? 'Tiến độ'}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}

export interface ProgressDotsProps {
  total: number;
  current: number;
  completedCount?: number;
  label?: string;
  className?: string;
}

export function ProgressDots({
  total,
  current,
  completedCount,
  label = 'Tiến độ câu hỏi',
  className,
}: ProgressDotsProps) {
  const safeTotal = Math.max(1, total);
  const doneUntil = completedCount ?? current;

  return (
    <ol className={`${styles.dots} ${className ?? ''}`.trim()} aria-label={label}>
      {Array.from({ length: safeTotal }, (_, idx) => {
        const isCurrent = idx === current;
        const isDone = idx < doneUntil && !isCurrent;
        const dotClass = isCurrent ? styles.dotCurrent : isDone ? styles.dotDone : styles.dotTodo;

        return (
          <li
            key={idx}
            className={`${styles.dot} ${dotClass}`}
            aria-current={isCurrent ? 'step' : undefined}
          />
        );
      })}
    </ol>
  );
}
