import { assetUrl } from '../app/assets';
import styles from './FeedbackToast.module.css';

export type FeedbackToastVariant = 'correct' | 'try-again' | 'hint';

export interface FeedbackToastProps {
  variant: FeedbackToastVariant;
  message?: string;
  className?: string;
}

const DEFAULT_CONFIG: Record<
  FeedbackToastVariant,
  { message: string; iconSrc: string; role: 'status' | 'alert' }
> = {
  correct: {
    message: 'Great job!',
    iconSrc: '/img/ui/check.png',
    role: 'status',
  },
  'try-again': {
    message: 'Try again!',
    iconSrc: '/img/mascot/sad_soft.png',
    role: 'status',
  },
  hint: {
    message: 'Here is a hint',
    iconSrc: '/img/mascot/hint.png',
    role: 'status',
  },
};

export function FeedbackToast({ variant, message, className }: FeedbackToastProps) {
  const cfg = DEFAULT_CONFIG[variant];

  return (
    <div
      className={`${styles.toast} ${styles[variant]} ${className ?? ''}`.trim()}
      role={cfg.role}
      aria-live="polite"
    >
      <img src={assetUrl(cfg.iconSrc)} alt="" className={styles.icon} aria-hidden="true" />
      <span className={styles.text}>{message ?? cfg.message}</span>
    </div>
  );
}
