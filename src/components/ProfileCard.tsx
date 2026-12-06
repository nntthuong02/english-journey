import { assetUrl } from '../app/assets';
import styles from './ProfileCard.module.css';

export interface ProfileCardProps {
  name: string;
  avatarSrc?: string;
  variant?: 'profile' | 'add';
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ProfileCard({
  name,
  avatarSrc = '/img/ui/avatar_kid.png',
  variant = 'profile',
  selected = false,
  onClick,
  className,
}: ProfileCardProps) {
  const isAdd = variant === 'add';

  return (
    <button
      type="button"
      className={`${styles.card} ${selected ? styles.selected : ''} ${isAdd ? styles.add : ''} ${className ?? ''}`.trim()}
      onClick={onClick}
      aria-pressed={isAdd ? undefined : selected}
      aria-label={isAdd ? name : `Chọn hồ sơ ${name}`}
    >
      <span className={styles.circle}>
        {isAdd ? (
          <span className={styles.plus} aria-hidden="true">
            +
          </span>
        ) : (
          <img src={assetUrl(avatarSrc)} alt="" className={styles.avatar} aria-hidden="true" />
        )}
      </span>
      <span className={styles.name}>{name}</span>
    </button>
  );
}
