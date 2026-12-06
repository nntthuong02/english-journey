import { useEffect } from 'react';
import { assetUrl } from '../app/assets';
import { Button } from './Button';
import styles from './RewardModal.module.css';

export type RewardModalVariant = 'star' | 'sticker';

export interface RewardModalProps {
  variant: RewardModalVariant;
  open?: boolean;
  inline?: boolean;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  stickerSrc?: string;
  onContinue?: () => void;
  className?: string;
}

const DEFAULT_META: Record<RewardModalVariant, { title: string; imageSrc: string; alt: string }> = {
  star: {
    title: 'You earned a star!',
    imageSrc: '/img/ui/star.png',
    alt: 'Ngôi sao phần thưởng',
  },
  sticker: {
    title: 'A new sticker!',
    imageSrc: '/img/mascot/turtle_hat.png',
    alt: 'Sticker mới',
  },
};

export function RewardModal({
  variant,
  open = true,
  inline = false,
  title,
  subtitle,
  buttonLabel = 'Continue',
  stickerSrc,
  onContinue,
  className,
}: RewardModalProps) {
  useEffect(() => {
    if (!open || inline || !onContinue) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, inline, onContinue]);

  if (!open && !inline) {
    return null;
  }

  const meta = DEFAULT_META[variant];
  const imgSrc = variant === 'sticker' && stickerSrc ? stickerSrc : meta.imageSrc;
  const headingText = title ?? meta.title;

  const card = (
    <div
      className={`${styles.card} ${className ?? ''}`.trim()}
      role={inline ? 'region' : 'dialog'}
      aria-modal={inline ? undefined : true}
      aria-label={headingText}
    >
      <img src={assetUrl(imgSrc)} alt={meta.alt} className={styles.artwork} />
      <h3 className={styles.title}>{headingText}</h3>
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      <Button variant="primary" onClick={onContinue}>
        {buttonLabel}
      </Button>
    </div>
  );

  if (inline) {
    return card;
  }

  return <div className={styles.backdrop}>{card}</div>;
}
