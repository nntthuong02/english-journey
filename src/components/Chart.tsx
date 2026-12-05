import styles from './Chart.module.css';

export interface ChartDatum {
  label: string;
  value: number;
  max?: number;
  color?: string;
}

export interface ChartProps {
  title?: string;
  data: ChartDatum[];
  unit?: string;
  className?: string;
}

export function Chart({ title, data, unit = '', className }: ChartProps) {
  const globalMax = Math.max(1, ...data.map((d) => d.max ?? d.value));

  return (
    <figure className={`${styles.chart} ${className ?? ''}`.trim()}>
      {title ? <figcaption className={styles.title}>{title}</figcaption> : null}
      <div className={styles.bars} role="list" aria-label={title ?? 'Biểu đồ tiến độ'}>
        {data.map((item) => {
          const itemMax = item.max ?? globalMax;
          const pct = Math.max(0, Math.min(100, Math.round((item.value / itemMax) * 100)));

          return (
            <div key={item.label} className={styles.barCol} role="listitem">
              <span className={styles.valueLabel}>
                {item.value}
                {unit}
              </span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{
                    height: `${pct}%`,
                    backgroundColor: item.color ?? 'var(--color-primary)',
                  }}
                />
              </div>
              <span className={styles.axisLabel}>{item.label}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
