import type { ReactNode } from 'react';
import styles from './ParentCard.module.css';

export type ParentCardVariant = 'default' | 'highlight';

export interface ParentCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: ParentCardVariant;
  children?: ReactNode;
  className?: string;
}

export function ParentCard({
  title,
  value,
  subtitle,
  variant = 'default',
  children,
  className,
}: ParentCardProps) {
  return (
    <section className={`${styles.card} ${styles[variant]} ${className ?? ''}`.trim()}>
      <h3 className={styles.title}>{title}</h3>
      <div className={styles.value}>{value}</div>
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      {children ? <div className={styles.extra}>{children}</div> : null}
    </section>
  );
}
