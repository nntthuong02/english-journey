import { Link, useLocation, useNavigate } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { ClockBadgeSvg } from '../../assets/placeholder';
import { Button } from '../../components';
import styles from './ParentHeader.module.css';

export interface ParentHeaderProps {
  activeTab: 'overview' | 'settings';
  childName?: string | null;
  avatarSrc?: string;
}

export function ParentHeader({
  activeTab,
  childName = null,
  avatarSrc = '/img/ui/avatar_kid.png',
}: ParentHeaderProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const displayChildLabel =
    childName && childName.trim().length > 0 ? `Bé ${childName}` : 'Chưa có hồ sơ';

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.left}>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => navigate('/map')}
            aria-label="Quay lại bản đồ của bé"
          >
            ← Bản đồ bé
          </Button>
          <div className={styles.titleWrap}>
            <h1 className={styles.title}>Khu vực phụ huynh</h1>
            <div className={styles.childChip}>
              {childName ? (
                <img src={assetUrl(avatarSrc)} alt={childName} className={styles.avatar} />
              ) : null}
              <span className={styles.childName}>{displayChildLabel}</span>
            </div>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Điều hướng phụ huynh">
          <Link
            to="/parent"
            className={`${styles.navTab} ${activeTab === 'overview' ? styles.navTabActive : ''}`}
            aria-current={activeTab === 'overview' ? 'page' : undefined}
          >
            Tổng quan
          </Link>
          <Link
            to="/parent/settings"
            className={`${styles.navTab} ${activeTab === 'settings' ? styles.navTabActive : ''}`}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
          >
            Cài đặt
          </Link>
          <Link to={`${pathname}?overlay=s12`} className={styles.breakLink}>
            <ClockBadgeSvg className={styles.clockIcon} />
            <span>Nhắc nghỉ</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
