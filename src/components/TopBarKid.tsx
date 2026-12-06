import { assetUrl } from '../app/assets';
import { AudioButton, type AudioButtonState } from './AudioButton';
import { Button } from './Button';
import { CloudSyncBadge } from './CloudSyncBadge';
import styles from './TopBarKid.module.css';

export type TopBarKidVariant = 'home' | 'subpage';

export interface TopBarKidProps {
  variant?: TopBarKidVariant;
  childName?: string;
  avatarSrc?: string;
  title?: string;
  stars?: number;
  audioState?: AudioButtonState;
  onBack?: () => void;
  onAudio?: () => void;
  onStickers?: () => void;
  onParent?: () => void;
  backLabel?: string;
  className?: string;
}

export function TopBarKid({
  variant = 'home',
  childName = 'Bin',
  avatarSrc = '/img/ui/avatar_kid.png',
  title = 'Flashcards',
  stars = 0,
  audioState = 'idle',
  onBack,
  onAudio,
  onStickers,
  onParent,
  backLabel = 'Back',
  className,
}: TopBarKidProps) {
  return (
    <header className={`${styles.bar} ${className ?? ''}`.trim()}>
      <div className={styles.left}>
        {variant === 'home' ? (
          <div className={styles.profileBadge}>
            <img src={assetUrl(avatarSrc)} alt={childName} className={styles.avatar} />
            <span className={styles.childName}>{childName}</span>
          </div>
        ) : (
          <div className={styles.subpageLeft}>
            <Button
              variant="primary"
              size="compact"
              onClick={onBack}
              aria-label={`Quay lại từ ${title}`}
              className={styles.backBtn}
            >
              {backLabel}
            </Button>
            <span className={styles.title}>{title}</span>
          </div>
        )}
        <CloudSyncBadge className={styles.syncBadge} />
      </div>

      <div className={styles.right}>
        <div className={styles.stars} aria-label={`${stars} ngôi sao`}>
          <img
            src={assetUrl('/img/ui/star.png')}
            alt=""
            className={styles.starIcon}
            aria-hidden="true"
          />
          <span className={styles.starCount}>{stars}</span>
        </div>

        <AudioButton
          mode="normal"
          state={audioState}
          onClick={onAudio}
          ariaLabel="Nghe hướng dẫn"
          label="Hướng dẫn"
        />

        {variant === 'home' ? (
          <>
            <button
              type="button"
              className={styles.navIconBtn}
              onClick={onStickers}
              aria-label="Sổ sticker"
            >
              <img
                src={assetUrl('/img/ui/sticker_album.png')}
                alt=""
                className={styles.navIcon}
                aria-hidden="true"
              />
              <span className={styles.navIconLabel} aria-hidden="true">
                Sticker
              </span>
            </button>
            <button
              type="button"
              className={styles.navIconBtn}
              onClick={onParent}
              aria-label="Cài đặt"
            >
              <img
                src={assetUrl('/img/ui/parent_gear.png')}
                alt=""
                className={styles.navIcon}
                aria-hidden="true"
              />
              <span className={styles.navIconLabel} aria-hidden="true">
                Cài đặt
              </span>
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
}
