import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { IslandArtSvg } from '../../assets/placeholder';
import { computeTopicStations, getAvailableIslandArtSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  ProgressBar,
  StationNode,
  TopBarKid,
  WordImage,
  type AudioButtonState,
} from '../../components';
import { getDialogsByTopic, getStoriesByTopic, getTopicById, getWordsByTopic } from '../../content';
import { progressRepo, sessionsRepo } from '../../db';
import type { SessionRecord, WordProgressRecord } from '../../db/types';
import styles from './TopicScreen.module.css';

export function TopicScreen() {
  const { topicId = 't05' } = useParams();
  const navigate = useNavigate();
  const hydrate = useProfileStore((s) => s.hydrate);

  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [wordProgress, setWordProgress] = useState<WordProgressRecord[]>([]);
  const [audioState, setAudioState] = useState<AudioButtonState>('idle');
  const [storyNotice, setStoryNotice] = useState(false);

  const topic = useMemo(() => getTopicById(topicId), [topicId]);
  const topicWords = useMemo(() => (topic ? getWordsByTopic(topic.id) : []), [topic]);
  const topicStories = useMemo(() => (topic ? getStoriesByTopic(topic.id) : []), [topic]);
  const topicDialogs = useMemo(() => (topic ? getDialogsByTopic(topic.id) : []), [topic]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) {
        if (!cancelled) {
          setSessions([]);
          setWordProgress([]);
        }
        return;
      }
      const [sessionList, progressList] = await Promise.all([
        sessionsRepo.listByProfile(profile.id),
        progressRepo.listByProfile(profile.id),
      ]);
      if (!cancelled) {
        setSessions(sessionList);
        setWordProgress(progressList);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate, topicId]);

  useEffect(() => {
    setStoryNotice(false);
    return () => {
      player.stop();
    };
  }, [topicId]);

  const totalStars = useMemo(
    () => sessions.reduce((sum, session) => sum + session.stars, 0),
    [sessions],
  );

  const stationsSummary = useMemo(
    () =>
      computeTopicStations(topicId, sessions, wordProgress, topicWords, {
        storyId: topicStories[0]?.id ?? null,
      }),
    [topicId, sessions, wordProgress, topicWords, topicStories],
  );

  if (!topic) {
    return (
      <main className={styles.screen}>
        <div className={styles.container}>
          <TopBarKid
            variant="subpage"
            backLabel="← Bản đồ"
            title="Không tìm thấy đảo"
            stars={totalStars}
            onBack={() => navigate('/map')}
          />
          <section className={styles.notFoundCard}>
            <h1>Không tìm thấy đảo {topicId}</h1>
            <p>Hãy quay lại bản đồ để chọn một hòn đảo khác nhé.</p>
            <Button variant="primary" onClick={() => navigate('/map')}>
              Quay lại bản đồ
            </Button>
          </section>
        </div>
      </main>
    );
  }

  const islandArtSrc = getAvailableIslandArtSrc(topic.id);

  const handleAudioGuide = () => {
    if (audioState === 'playing') {
      player.stop();
      setAudioState('idle');
      return;
    }

    const guideText = `Đảo ${topic.titleVi} có ${stationsSummary.stations.length} trạm và ${topicWords.length} từ vựng. Bấm Bắt đầu bài hôm nay để học trạm tiếp theo nhé.`;
    setAudioState('playing');
    void player
      .play(`s02_${topic.id}`, {
        kind: 'vi',
        lang: 'vi-VN',
        text: guideText,
        onEnd: () => setAudioState('idle'),
        onError: () => setAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) {
          setAudioState('idle');
        }
      });
  };

  const handleOpenStation = (to: string | null) => {
    if (!to) {
      setStoryNotice(true);
      return;
    }
    setStoryNotice(false);
    navigate(to);
  };

  const handleStartToday = () => {
    handleOpenStation(stationsSummary.todayStation.to);
  };

  const allCompleted = stationsSummary.completedCount === stationsSummary.stations.length;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <header className={styles.topicHeader} aria-labelledby="s02-heading">
          <Button
            variant="primary"
            size="compact"
            onClick={() => navigate('/map')}
            aria-label={`Quay lại từ ${topic.title}`}
            className={styles.backBtn}
          >
            ← Bản đồ
          </Button>

          <div className={styles.topicIdentity}>
            <div className={styles.islandThumb}>
              {islandArtSrc ? (
                <WordImage
                  src={islandArtSrc}
                  alt={topic.title}
                  placeholderLabel={topic.id.toUpperCase()}
                />
              ) : (
                <IslandArtSvg topicId={topic.id} title={topic.title} />
              )}
            </div>
            <div className={styles.topicMeta}>
              <h1 id="s02-heading" className={styles.topicTitle} lang="en">
                {topic.title}
              </h1>
              <p className={styles.topicSubtitle}>
                {topic.titleVi} · {stationsSummary.stations.length} trạm · {topicWords.length} từ
              </p>
            </div>
          </div>

          <div className={styles.progressWrap}>
            <span className={styles.progressText}>
              {stationsSummary.completedCount}/{stationsSummary.stations.length} trạm
            </span>
            <ProgressBar
              value={stationsSummary.completedCount}
              max={stationsSummary.stations.length}
              label={`Tiến độ đảo ${topic.title}`}
            />
          </div>

          <div className={styles.headerControls}>
            <div className={styles.stars} aria-label={`${totalStars} ngôi sao`}>
              <img
                src={assetUrl('/img/ui/star.png')}
                alt=""
                className={styles.starIcon}
                aria-hidden="true"
              />
              <span className={styles.starCount}>{totalStars}</span>
            </div>

            <AudioButton
              mode="normal"
              state={audioState}
              onClick={handleAudioGuide}
              ariaLabel="Nghe hướng dẫn"
              label="Hướng dẫn"
            />
          </div>
        </header>

        <section className={styles.routeSection} aria-label="Lộ trình 6 trạm của đảo">
          <ol className={styles.stationGrid}>
            {stationsSummary.stations.map((station, index) => (
              <li
                key={station.id}
                className={`${styles.stationCell} ${index < 3 ? styles.topRow : styles.bottomRow}`}
              >
                <StationNode
                  label={station.label}
                  state={station.state}
                  iconSrc={station.iconSrc}
                  onClick={() => handleOpenStation(station.to)}
                />
              </li>
            ))}
          </ol>

          {storyNotice ? (
            <div className={styles.noticeWrap}>
              <FeedbackToast
                variant="hint"
                message="Chủ đề này chưa có truyện riêng. Bé hãy chọn các trạm khác hoặc bấm Quay lại bản đồ nhé!"
              />
            </div>
          ) : null}
        </section>

        <div className={styles.ctaRow}>
          <Button variant="primary" onClick={handleStartToday}>
            {allCompleted ? 'Ôn lại đảo này' : 'Bắt đầu bài hôm nay'}
          </Button>
          {topicDialogs[0] ? (
            <Button
              variant="secondary"
              onClick={() => navigate(`/dialog/${topicDialogs[0].id}`)}
            >
              Hội thoại
            </Button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
