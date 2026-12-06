import { assetUrl } from '../app/assets';
import { IslandArtSvg } from '../assets/placeholder';
import { WordImage } from './WordImage';
import styles from './IslandNode.module.css';

export type IslandNodeState = 'open' | 'locked' | 'current' | 'done' | 'review-badge';

export interface IslandNodeProps {
  topicId: string;
  title: string;
  titleVi: string;
  state?: IslandNodeState;
  reviewCount?: number;
  imageSrc?: string | null;
  onClick?: () => void;
  className?: string;
}

const AVAILABLE_ISLANDS = new Set(['t01', 't02', 't03', 't04', 't05', 't06', 't07', 't08']);

export function IslandNode({
  topicId,
  title,
  titleVi,
  state = 'done',
  reviewCount = 0,
  imageSrc,
  onClick,
  className,
}: IslandNodeProps) {
  const normalizedId = topicId.toLowerCase();
  const resolvedSrc =
    imageSrc !== undefined
      ? imageSrc
      : AVAILABLE_ISLANDS.has(normalizedId)
        ? `/img/islands/${normalizedId}.png`
        : null;

  const isLocked = state === 'locked';

  return (
    <button
      type="button"
      className={`${styles.node} ${styles[state]} ${className ?? ''}`.trim()}
      onClick={onClick}
      disabled={isLocked}
      aria-label={`${title} (${titleVi}) — ${state}`}
    >
      <div className={styles.visualWrap}>
        <div className={styles.islandRing}>
          <div className={styles.islandArt}>
            {resolvedSrc ? (
              <WordImage src={resolvedSrc} alt={title} placeholderLabel={topicId.toUpperCase()} />
            ) : (
              <IslandArtSvg topicId={normalizedId} title={title} className={styles.islandSvg} />
            )}
          </div>
        </div>

        {state === 'done' || state === 'review-badge' ? (
          <img
            src={assetUrl('/img/ui/star.png')}
            alt=""
            className={styles.starBadge}
            aria-hidden="true"
          />
        ) : null}

        {state === 'review-badge' && reviewCount > 0 ? (
          <span className={styles.countBadge} aria-label={`${reviewCount} từ cần ôn`}>
            {reviewCount}
          </span>
        ) : null}

        {isLocked ? (
          <img
            src={assetUrl('/img/ui/lock.png')}
            alt=""
            className={styles.lockBadge}
            aria-hidden="true"
          />
        ) : null}
      </div>

      <span className={styles.labelPill}>
        <span className={styles.titleEn} lang="en">
          {title}
        </span>
        <span className={styles.titleVi}>{titleVi}</span>
      </span>
    </button>
  );
}
