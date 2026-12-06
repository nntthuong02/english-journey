import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { useProfileStore } from '../../app/profileStore';
import { StickerBadgeSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, type AudioButtonState } from '../../components';
import { getTopicById, loadTopics } from '../../content';
import { rewardsRepo } from '../../db';
import { LessonHeader } from '../shared/LessonHeader';
import styles from './SessionDoneScreen.module.css';

function parseTopicId(topicParam: string | null, sessionId: string): string {
  if (topicParam?.trim()) return topicParam.trim();
  const match = sessionId.match(/^(t\d{2})/i);
  return match ? match[1].toLowerCase() : 't05';
}

function parseStarsParam(raw: string | null): number {
  if (!raw) return 1;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(5, n) : 1;
}

export function SessionDoneScreen() {
  const { sessionId = 't05-session' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const topics = useMemo(() => loadTopics(), []);
  const resolvedTopicId = parseTopicId(searchParams.get('topic'), sessionId);
  const topic = useMemo(
    () => getTopicById(resolvedTopicId) ?? topics[0],
    [resolvedTopicId, topics],
  );
  const stateParam = (searchParams.get('state') ?? '').toLowerCase();
  const hasPreviewState = searchParams.has('state');
  const isReviewMode = searchParams.get('mode') === 'review';
  const earnedStars = parseStarsParam(searchParams.get('stars'));
  const showSticker = stateParam !== 'star' && !isReviewMode;

  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hasPreviewState || isReviewMode || !activeProfile || !topic) return;
    if (searchParams.get('sticker') === '1') {
      void rewardsRepo.grant(activeProfile.id, topic.id);
    }
  }, [activeProfile, hasPreviewState, isReviewMode, searchParams, topic]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const handleAudioGuide = () => {
    if (guideState === 'playing') {
      player.stop();
      setGuideState('idle');
      return;
    }
    setGuideState('playing');
    void player
      .play('s06_guide_done', {
        kind: 'vi',
        lang: 'vi-VN',
        text: 'Hoan hô! Bé đã hoàn thành bài học hôm nay và nhận được sao cùng sticker mới.',
        onEnd: () => setGuideState('idle'),
        onError: () => setGuideState('idle'),
      })
      .then((res) => {
        if (!res.ok) setGuideState('idle');
      });
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Lesson complete"
          subtitle="Hoàn thành bài học"
          progressValue={100}
          progressMax={100}
          progressLabel="Hoàn thành 100%"
          audioState={guideState}
          onBack={() => navigate('/map')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại bản đồ phiêu lưu"
        />

        <section className={styles.cardShell} aria-labelledby="s06-heading">
          <div className={styles.headingGroup}>
            <h2 id="s06-heading" className={styles.headingXl} lang="en">
              Great job!
            </h2>
            <p className={styles.subtitle}>Bé đã hoàn thành hôm nay!</p>
          </div>

          <div className={styles.rewardsGrid}>
            <article className={styles.rewardCard} aria-label="Phần thưởng ngôi sao">
              <div className={styles.artworkWrap}>
                <img
                  src={assetUrl('/img/ui/star.png')}
                  alt="Ngôi sao phần thưởng"
                  className={styles.starImg}
                />
              </div>
              <h3 className={styles.cardTitle} lang="en">
                {earnedStars > 1 ? `You earned ${earnedStars} stars!` : 'You earned a star!'}
              </h3>
              <p className={styles.cardNote}>
                {isReviewMode
                  ? `+${earnedStars} sao ôn tập hôm nay`
                  : `+${earnedStars} sao cho đảo ${topic?.titleVi ?? 'hôm nay'}`}
              </p>
            </article>

            {showSticker ? (
              <article className={styles.rewardCard} aria-label="Phần thưởng sticker mới">
                <div className={styles.artworkWrap}>
                  <StickerBadgeSvg
                    topicId={topic?.id ?? resolvedTopicId}
                    accentColor={topic?.color ?? '#77C7F2'}
                    label={`Sticker ${topic?.title ?? resolvedTopicId}`}
                    className={styles.stickerSvg}
                  />
                </div>
                <h3 className={styles.cardTitle} lang="en">
                  A new sticker!
                </h3>
                <p className={styles.cardNote}>Đã lưu vào sổ sticker của bé</p>
              </article>
            ) : null}
          </div>

          <div className={styles.ctaRow}>
            <Button variant="primary" onClick={() => navigate('/map')}>
              Map
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
