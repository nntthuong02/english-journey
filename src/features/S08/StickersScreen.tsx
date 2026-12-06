import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { StickerBadgeSvg } from '../../assets/placeholder';
import { useProfileStore } from '../../app/profileStore';
import { player } from '../../audio';
import {
  Button,
  FeedbackToast,
  Mascot,
  ProgressBar,
  TopBarKid,
  type AudioButtonState,
} from '../../components';
import { loadTopics } from '../../content';
import { rewardsRepo, sessionsRepo } from '../../db';
import type { RewardRecord, SessionRecord } from '../../db/types';
import styles from './StickersScreen.module.css';

type StickerPreviewState = 'empty' | 'partial' | 'full';
type StickerFilter = 'all' | 'earned' | 'locked';

function parsePreviewState(raw: string | null): StickerPreviewState | null {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'empty' || lower === 'partial' || lower === 'full') {
    return lower;
  }
  return null;
}

const SAMPLE_EARNED_TOPICS = new Set(['t01', 't02', 't03', 't04', 't05']);

export function StickersScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hydrate = useProfileStore((s) => s.hydrate);

  const previewState = parsePreviewState(searchParams.get('state'));
  const topics = useMemo(
    () =>
      loadTopics()
        .slice()
        .sort((a, b) => a.order - b.order),
    [],
  );

  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [filter, setFilter] = useState<StickerFilter>('all');
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) {
        if (!cancelled) {
          setRewards([]);
          setSessions([]);
        }
        return;
      }
      const [rewardList, sessionList] = await Promise.all([
        rewardsRepo.listByProfile(profile.id),
        sessionsRepo.listByProfile(profile.id),
      ]);
      if (!cancelled) {
        setRewards(rewardList);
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

  const totalStars = useMemo(() => {
    if (previewState === 'full') return 72;
    if (previewState === 'partial') return 15;
    if (previewState === 'empty') return 0;
    return sessions.reduce((sum, s) => sum + s.stars, 0);
  }, [previewState, sessions]);

  const earnedSet = useMemo(() => {
    if (previewState === 'full') {
      return new Set(topics.map((t) => t.id));
    }
    if (previewState === 'empty') {
      return new Set<string>();
    }
    if (previewState === 'partial') {
      return new Set(SAMPLE_EARNED_TOPICS);
    }

    const set = new Set<string>();
    for (const reward of rewards) {
      const normalized = reward.stickerId.replace(/^sticker_/, '').toLowerCase();
      set.add(normalized);
    }
    for (const session of sessions) {
      if (session.endedAt !== null && session.type === 'match' && session.topicId) {
        set.add(session.topicId.toLowerCase());
      }
    }
    return set;
  }, [previewState, rewards, sessions, topics]);

  const earnedCount = earnedSet.size;

  const filteredTopics = useMemo(() => {
    if (filter === 'earned') {
      return topics.filter((t) => earnedSet.has(t.id.toLowerCase()));
    }
    if (filter === 'locked') {
      return topics.filter((t) => !earnedSet.has(t.id.toLowerCase()));
    }
    return topics;
  }, [topics, filter, earnedSet]);

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    const text =
      earnedCount === 0
        ? 'Đây là sổ sticker của bé. Hãy hoàn thành các hòn đảo trên bản đồ để mở khoá thật nhiều sticker nhé.'
        : `Bé đã sưu tầm được ${earnedCount} trên ${topics.length} sticker đảo rồi. Chạm vào sticker đã mở để nghe tên chủ đề nhé.`;

    setAudioState('playing');
    void player
      .play('s08_guide', {
        kind: 'vi',
        lang: 'vi-VN',
        text,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setAudioState('idle');
      });
  };

  const handleStickerClick = (
    topicId: string,
    title: string,
    titleVi: string,
    isEarned: boolean,
  ) => {
    if (isEarned) {
      setSelectedNotice(`Sticker đảo ${titleVi} (${title}) đã được mở khoá!`);
      void player.play(`sticker_${topicId}`, {
        kind: 'word',
        lang: 'en-US',
        rate: 0.85,
        text: title,
      });
    } else {
      setSelectedNotice(`Hoàn thành bài học trên đảo ${titleVi} để mở sticker này nhé!`);
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <TopBarKid
          variant="subpage"
          backLabel="← Bản đồ"
          title="Sticker Album"
          stars={totalStars}
          audioState={audioState}
          onBack={() => navigate('/map')}
          onAudio={handleAudioGuide}
        />

        <section className={styles.summaryCard} aria-labelledby="s08-heading">
          <div className={styles.summaryTop}>
            <div className={styles.summaryTitles}>
              <h1 id="s08-heading" className={styles.title}>
                Bộ sưu tập sticker đảo
              </h1>
              <p className={styles.subtitle}>
                Đã mở {earnedCount} / {topics.length} sticker chủ đề
              </p>
            </div>

            <div className={styles.progressBox}>
              <ProgressBar
                value={earnedCount}
                max={topics.length}
                label={`Đã mở ${earnedCount} trên ${topics.length} sticker`}
              />
            </div>
          </div>

          <div className={styles.filterRow} role="tablist" aria-label="Lọc sticker theo trạng thái">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`${styles.filterTab} ${filter === 'all' ? styles.filterTabActive : ''}`}
              onClick={() => setFilter('all')}
            >
              Tất cả ({topics.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'earned'}
              className={`${styles.filterTab} ${filter === 'earned' ? styles.filterTabActive : ''}`}
              onClick={() => setFilter('earned')}
            >
              Đã nhận ({earnedCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'locked'}
              className={`${styles.filterTab} ${filter === 'locked' ? styles.filterTabActive : ''}`}
              onClick={() => setFilter('locked')}
            >
              Chưa mở ({topics.length - earnedCount})
            </button>
          </div>

          {selectedNotice ? (
            <div className={styles.noticeRow}>
              <FeedbackToast variant="hint" message={selectedNotice} />
            </div>
          ) : null}
        </section>

        {earnedCount === 0 && filter === 'all' ? (
          <section className={styles.emptyBanner} aria-label="Chưa có sticker">
            <Mascot pose="hello" size="sm" />
            <div className={styles.emptyBannerText}>
              <h2 className={styles.emptyBannerTitle}>Chưa có sticker nào</h2>
              <p className={styles.emptyBannerDesc}>
                Hoàn thành đảo đầu tiên trên bản đồ để nhận chiếc sticker lấp lánh đầu tiên nhé!
              </p>
            </div>
            <Button variant="primary" size="compact" onClick={() => navigate('/map')}>
              Về bản đồ
            </Button>
          </section>
        ) : null}

        {filteredTopics.length === 0 ? (
          <section className={styles.emptyFilterCard}>
            <Mascot pose="hint" size="md" />
            <p className={styles.emptyBannerDesc}>
              {filter === 'earned'
                ? 'Bé chưa mở sticker nào trong mục này. Hãy khám phá thêm các hòn đảo nhé!'
                : 'Hoan hô! Bé đã mở khoá đủ tất cả 24 sticker rồi!'}
            </p>
            <Button variant="primary" onClick={() => setFilter('all')}>
              Xem tất cả 24 sticker
            </Button>
          </section>
        ) : (
          <section aria-label="Danh sách 24 sticker theo đảo">
            <ul className={styles.stickerGrid}>
              {filteredTopics.map((topic) => {
                const isEarned = earnedSet.has(topic.id.toLowerCase());
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className={`${styles.stickerCard} ${isEarned ? styles.earnedCard : styles.lockedCard}`}
                      onClick={() =>
                        handleStickerClick(topic.id, topic.title, topic.titleVi, isEarned)
                      }
                      aria-label={`Sticker ${topic.title} (${topic.titleVi}) — ${isEarned ? 'Đã mở' : 'Chưa mở'}`}
                    >
                      <div className={styles.badgeWrap}>
                        <div className={isEarned ? styles.earnedArt : styles.lockedArt}>
                          <StickerBadgeSvg
                            topicId={topic.id}
                            accentColor={topic.color}
                            label={`Sticker ${topic.title}`}
                            className={styles.badgeSvg}
                          />
                        </div>
                        {!isEarned ? (
                          <img
                            src={assetUrl('/img/ui/lock.png')}
                            alt=""
                            className={styles.lockIcon}
                            aria-hidden="true"
                          />
                        ) : (
                          <img
                            src={assetUrl('/img/ui/star.png')}
                            alt=""
                            className={styles.earnedStarIcon}
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className={styles.cardMeta}>
                        <span className={styles.topicEn} lang="en">
                          {topic.title}
                        </span>
                        <span className={styles.topicVi}>{topic.titleVi}</span>
                      </div>

                      <span
                        className={`${styles.statusPill} ${isEarned ? styles.statusEarned : styles.statusLocked}`}
                      >
                        {isEarned ? 'Đã sưu tầm' : `Đảo ${topic.order} · Chưa mở`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
