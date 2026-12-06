import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { computeMapProgress, getAvailableIslandArtSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { AppMenuIconSvg, type AppMenuIconId } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, IslandNode, Mascot, TopBarKid, type AudioButtonState } from '../../components';
import { loadTopics, loadWords } from '../../content';
import { progressRepo, sessionsRepo } from '../../db';
import type { SessionRecord, WordProgressRecord } from '../../db/types';
import styles from './MapScreen.module.css';

interface AppMenuEntry {
  id: string;
  label: string;
  shortLabel: string;
  sublabel: string;
  to: string;
  icon: AppMenuIconId | 'review' | 'stickers' | 'parent' | 'add_video';
  accent: string;
  group: 'kid' | 'speaking' | 'parent';
}

const APP_MENU_ENTRIES: readonly AppMenuEntry[] = [
  {
    id: 'dialog',
    label: 'Hội thoại',
    shortLabel: 'Hội thoại',
    sublabel: 'Nghe & nhập vai',
    to: '/dialog',
    icon: 'dialog',
    accent: '#80D8FF',
    group: 'kid',
  },
  {
    id: 'story',
    label: 'Đọc truyện',
    shortLabel: 'Đọc truyện',
    sublabel: '30 truyện & map',
    to: '/story',
    icon: 'story',
    accent: '#FFE082',
    group: 'kid',
  },
  {
    id: 'phonics',
    label: 'Phonics',
    shortLabel: 'Phonics',
    sublabel: 'Âm & ghép vần',
    to: '/phonics',
    icon: 'phonics',
    accent: '#FF9E9E',
    group: 'kid',
  },
  {
    id: 'games',
    label: 'Mini game',
    shortLabel: 'Trò chơi',
    sublabel: '5 trò chơi vui',
    to: '/games',
    icon: 'games',
    accent: '#D8B4FE',
    group: 'kid',
  },
  {
    id: 'missions',
    label: 'Quanh em',
    shortLabel: 'Quanh em',
    sublabel: 'Nhiệm vụ ở nhà',
    to: '/missions',
    icon: 'missions',
    accent: '#A7F3D0',
    group: 'kid',
  },
  {
    id: 'pet',
    label: 'Thú cưng',
    shortLabel: 'Thú cưng',
    sublabel: 'Nuôi rùa nhỏ',
    to: '/pet',
    icon: 'pet',
    accent: '#BBF7D0',
    group: 'kid',
  },
  {
    id: 'ioe',
    label: 'IOE Lớp 1',
    shortLabel: 'IOE',
    sublabel: 'Luyện & thi thử',
    to: '/ioe',
    icon: 'ioe',
    accent: '#FDE68A',
    group: 'kid',
  },
  {
    id: 'videos',
    label: 'Video',
    shortLabel: 'Video',
    sublabel: 'Thư viện Shadowing',
    to: '/videos',
    icon: 'videos',
    accent: '#BAE6FD',
    group: 'speaking',
  },
  {
    id: 'showtell',
    label: 'Show & Tell',
    shortLabel: 'Tập nói',
    sublabel: 'Tập thuyết trình',
    to: '/show-and-tell/sat_myself',
    icon: 'showtell',
    accent: '#FBCFE8',
    group: 'speaking',
  },
  {
    id: 'stage',
    label: 'Sân khấu',
    shortLabel: 'Sân khấu',
    sublabel: 'Bản nói của bé',
    to: '/stage',
    icon: 'stage',
    accent: '#FDE68A',
    group: 'speaking',
  },
  {
    id: 'review',
    label: 'Ôn tập SRS',
    shortLabel: 'Ôn tập',
    sublabel: 'Từ cần ôn hôm nay',
    to: '/review',
    icon: 'review',
    accent: '#C7D2FE',
    group: 'kid',
  },
  {
    id: 'stickers',
    label: 'Sổ sticker',
    shortLabel: 'Sticker',
    sublabel: 'Bộ sưu tập đảo',
    to: '/stickers',
    icon: 'stickers',
    accent: '#FED7AA',
    group: 'kid',
  },
  {
    id: 'parent',
    label: 'Cài đặt',
    shortLabel: 'Cài đặt',
    sublabel: 'Đồng bộ, tuỳ chỉnh & tiến độ',
    to: '/parent/gate',
    icon: 'parent',
    accent: '#E2E8F0',
    group: 'parent',
  },
  {
    id: 'add_video',
    label: 'Thêm video',
    shortLabel: 'Thêm video',
    sublabel: 'Dán link YouTube',
    to: '/parent/gate?next=%2Fparent%2Fvideos%2Fnew',
    icon: 'add_video',
    accent: '#DBEAFE',
    group: 'parent',
  },
];

const QUICK_MENU_IDS = new Set([
  'dialog',
  'story',
  'phonics',
  'games',
  'missions',
  'pet',
  'ioe',
  'videos',
  'showtell',
  'stage',
]);

function renderMenuIcon(icon: AppMenuEntry['icon'], className?: string) {
  if (icon === 'review') {
    return (
      <img
        src={assetUrl('/img/ui/review_cards.png')}
        alt=""
        className={className}
        aria-hidden="true"
      />
    );
  }
  if (icon === 'stickers') {
    return (
      <img
        src={assetUrl('/img/ui/sticker_album.png')}
        alt=""
        className={className}
        aria-hidden="true"
      />
    );
  }
  if (icon === 'parent') {
    return (
      <img
        src={assetUrl('/img/ui/parent_gear.png')}
        alt=""
        className={className}
        aria-hidden="true"
      />
    );
  }
  if (icon === 'add_video') {
    return <AppMenuIconSvg kind="videos" className={className} />;
  }
  return <AppMenuIconSvg kind={icon} className={className} />;
}

export function MapScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const [wordProgress, setWordProgress] = useState<WordProgressRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');
  const [menuOpen, setMenuOpen] = useState(() => searchParams.get('state') === 'menu');

  const topics = useMemo(() => loadTopics(), []);
  const words = useMemo(() => loadWords(), []);

  useEffect(() => {
    setMenuOpen(searchParams.get('state') === 'menu');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) {
        if (!cancelled) {
          setWordProgress([]);
          setSessions([]);
        }
        return;
      }
      const [progressList, sessionList] = await Promise.all([
        progressRepo.listByProfile(profile.id),
        sessionsRepo.listByProfile(profile.id),
      ]);
      if (!cancelled) {
        setWordProgress(progressList);
        setSessions(sessionList);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const mapSummary = useMemo(
    () => computeMapProgress(topics, words, wordProgress, sessions),
    [topics, words, wordProgress, sessions],
  );

  const currentTopic = mapSummary.currentIsland?.topic ?? topics[0];

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    const topicHint = currentTopic
      ? `Hôm nay mình đến đảo ${currentTopic.titleVi} nhé! Chạm vào đảo sáng hoặc bấm Bài hôm nay để bắt đầu.`
      : 'Chạm vào một hòn đảo trên bản đồ để bắt đầu học nhé.';

    setAudioState('playing');
    void player
      .play('s01_guide', {
        kind: 'vi',
        lang: 'vi-VN',
        text: topicHint,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) {
          setAudioState('idle');
        }
      });
  };

  const handleGoToday = () => {
    if (!currentTopic) return;
    navigate(`/topic/${currentTopic.id}`);
  };

  const quickEntries = useMemo(
    () => APP_MENU_ENTRIES.filter((entry) => QUICK_MENU_IDS.has(entry.id)),
    [],
  );

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <TopBarKid
          variant="home"
          childName={activeProfile?.name ?? 'Khách'}
          avatarSrc={activeProfile?.avatar ?? '/img/ui/avatar_kid.png'}
          stars={mapSummary.totalStars}
          audioState={audioState}
          onAudio={handleAudioGuide}
          onStickers={() => navigate('/stickers')}
          onParent={() => navigate('/parent/gate')}
        />

        <section className={styles.bannerRow} aria-labelledby="s01-heading">
          <div className={styles.titlePill}>
            <div className={styles.titleTextWrap}>
              <h1 id="s01-heading" className={styles.title}>
                Bản đồ phiêu lưu
              </h1>
              <p className={styles.subtitle}>
                {currentTopic
                  ? `Hôm nay mình đến đảo ${currentTopic.titleVi} nhé!`
                  : 'Khám phá 24 hòn đảo tiếng Anh!'}
              </p>
            </div>
            <div className={styles.titleActions}>
              <Link to="/" className={styles.switchProfileLink}>
                Đổi hồ sơ
              </Link>
            </div>
          </div>

          <nav className={styles.quickMenuPill} aria-label="Menu khu học tập">
            <div className={styles.quickIconsRow}>
              {quickEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={styles.quickIconBtn}
                  onClick={() => navigate(entry.to)}
                  aria-label={`${entry.shortLabel}: ${entry.sublabel}`}
                  title={`${entry.shortLabel} — ${entry.sublabel}`}
                >
                  {renderMenuIcon(entry.icon, styles.quickIconSvg)}
                  <span className={styles.quickIconLabel}>{entry.shortLabel}</span>
                </button>
              ))}
              <button
                type="button"
                className={`${styles.quickIconBtn} ${styles.allMenuBtn}`}
                onClick={() => setMenuOpen(true)}
                aria-label="Mở menu tất cả khu học tập"
                title="Tất cả khu học tập"
              >
                <AppMenuIconSvg kind="all" className={styles.quickIconSvg} />
                <span className={styles.quickIconLabel}>Tất cả</span>
              </button>
            </div>
          </nav>
        </section>

        <section className={styles.mapSection} aria-label="Danh sách 24 đảo chủ đề">
          <ol className={styles.islandGrid}>
            {mapSummary.islands.map((item, idx) => {
              const isCurrent = item.state === 'current';
              const hasConnector = idx < mapSummary.islands.length - 1;
              const curvePath = idx % 2 === 0 ? 'M 4 14 Q 60 34 116 28' : 'M 4 28 Q 60 32 116 14';
              return (
                <li
                  key={item.topic.id}
                  className={`${styles.islandCell} ${idx % 2 === 1 ? styles.staggerCell : ''}`}
                >
                  {hasConnector ? (
                    <svg
                      className={styles.pathConnector}
                      viewBox="0 0 120 40"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      focusable="false"
                      data-testid="island-connector"
                    >
                      <path
                        d={curvePath}
                        fill="none"
                        stroke="rgba(19, 86, 128, 0.42)"
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray="0.1 18"
                      />
                      <path
                        d={curvePath}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray="0.1 18"
                      />
                    </svg>
                  ) : null}
                  <div className={styles.islandNodeWrap}>
                    <IslandNode
                      topicId={item.topic.id}
                      title={item.topic.title}
                      titleVi={item.topic.titleVi}
                      state={item.state}
                      reviewCount={item.reviewCount}
                      imageSrc={getAvailableIslandArtSrc(item.topic.id)}
                      onClick={() => navigate(`/topic/${item.topic.id}`)}
                    />
                  </div>
                  {isCurrent ? (
                    <div className={styles.islandMascot} aria-hidden="true">
                      <Mascot pose="hello" size="sm" />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        <div className={styles.bottomActionsWrap}>
          <nav className={styles.bottomActions} aria-label="Hành động nhanh">
            <Button
              variant="primary"
              iconSrc="/img/ui/play_today.png"
              onClick={handleGoToday}
              disabled={!currentTopic}
            >
              Bài hôm nay
            </Button>
            <Button
              variant="secondary"
              iconSrc="/img/ui/review_cards.png"
              onClick={() => navigate('/review')}
            >
              {mapSummary.totalDueReviews > 0 ? `Ôn tập (${mapSummary.totalDueReviews})` : 'Ôn tập'}
            </Button>
          </nav>
        </div>

        {menuOpen ? (
          <div
            className={styles.menuOverlay}
            role="dialog"
            aria-modal="true"
            aria-labelledby="s01-menu-title"
          >
            <div className={styles.menuModal}>
              <div className={styles.menuHeader}>
                <div>
                  <h2 id="s01-menu-title" className={styles.menuTitle}>
                    Khám phá mọi khu học tập
                  </h2>
                  <p className={styles.menuSubtitle}>
                    Chọn khu bé muốn vào học, nghe nói, chơi game hoặc vào cài đặt
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Đóng menu khu học tập"
                >
                  Đóng
                </Button>
              </div>

              <div className={styles.menuGrid}>
                {APP_MENU_ENTRIES.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={styles.menuCard}
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(entry.to);
                    }}
                  >
                    <span
                      className={styles.menuCardIconWrap}
                      style={{ backgroundColor: entry.accent }}
                    >
                      {renderMenuIcon(entry.icon, styles.menuCardIcon)}
                    </span>
                    <span className={styles.menuCardBody}>
                      <span className={styles.menuCardLabel}>{entry.label}</span>
                      <span className={styles.menuCardSub}>{entry.sublabel}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
