import styles from './MatchLine.module.css';

export type MatchLineState = 'dragging' | 'correct' | 'wrong';

export interface MatchLineProps {
  state?: MatchLineState;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  width?: number;
  height?: number;
  ariaLabel?: string;
  className?: string;
}

export function MatchLine({
  state = 'dragging',
  x1 = 24,
  y1 = 24,
  x2 = 176,
  y2 = 24,
  width = 200,
  height = 48,
  ariaLabel,
  className,
}: MatchLineProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const radius = 14;
  const offsetX = (dx / len) * radius;
  const offsetY = (dy / len) * radius;

  const lineX1 = len > radius * 2 ? x1 + offsetX : x1;
  const lineY1 = len > radius * 2 ? y1 + offsetY : y1;
  const lineX2 = len > radius * 2 ? x2 - offsetX : x2;
  const lineY2 = len > radius * 2 ? y2 - offsetY : y2;

  return (
    <svg
      className={`${styles.svg} ${styles[state]} ${className ?? ''}`.trim()}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel ?? `Đường nối trạng thái ${state}`}
    >
      <line
        x1={lineX1}
        y1={lineY1}
        x2={lineX2}
        y2={lineY2}
        className={styles.connector}
        strokeDasharray={state === 'dragging' ? '10 6' : undefined}
      />
      <circle cx={x1} cy={y1} r={radius} className={styles.endpoint} />
      <circle cx={x2} cy={y2} r={radius} className={styles.endpoint} />
    </svg>
  );
}
