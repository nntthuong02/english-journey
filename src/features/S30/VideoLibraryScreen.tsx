import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildParentGateUrl } from '../../app/parentGate';
import { useProfileStore } from '../../app/profileStore';
import { StarRatingSvg, VideoOfflineSvg, VideoThumbSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, type AudioButtonState } from '../../components';
import { loadTopics, loadVideos } from '../../content';
import { recordingsRepo, sessionsRepo } from '../../db';
import type { RecordingRecord, SessionRecord } from '../../db/types';
import { extractYouTubeId, isOffline } from '../../video';
import { LessonHeader } from '../shared/LessonHeader';
import {
  getTopicAccentColor,
  getTopicViLabel,
  resolveVideos,
  SAMPLE_VIDEO_STARS,
} from '../shared/speakingHelpers';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './VideoLibraryScreen.module.css';

type LibraryPresetState = 'default' | 'filtered' | 'empty' | 'offline';

function parseLibraryState(raw: string | null): LibraryPresetState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'filtered') return 'filtered';
  if (lower === 'empty') return 'empty';
  if (lower === 'offline') return 'offline';
  return 'default';
}

export function VideoLibraryScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const preset = parseLibraryState(searchParams.get('state'));
  const topics = useMemo(() => loadTopics(), []);
  const bundledVideos = useMemo(() => loadVideos(), []);
  const videos = useMemo(
    () => resolveVideos().filter((v) => Boolean(extractYouTubeId(v.youtubeId))),
    [],
  );

  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [navigatorOffline, setNavigatorOffline] = useState(() => isOffline());

  useEffect(() => {
    const handleOnline = () => setNavigatorOffline(false);
    const handleOffline = () => setNavigatorOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) return;
      const [sessList, recList] = await Promise.all([
        sessionsRepo.listByProfile(profile.id),
        recordingsRepo.listByProfile(profile.id),
      ]);
      if (!cancelled) {
        setSessions(sessList);
        setRecordings(recList.filter((r) => r.kind === 'shadow'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  const [selectedTopic, setSelectedTopic] = useState<string>(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam) return topicParam;
    return preset === 'filtered' ? 't05' : 'all';
  });
  const [selectedLevel, setSelectedLevel] = useState<0 | 1 | 2 | 3>(0);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam) {
      setSelectedTopic(topicParam);
    } else if (preset === 'filtered') {
      setSelectedTopic('t05');
    } else if (preset === 'default') {
      setSelectedTopic('all');
    }
  }, [preset, searchParams]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const topicFilters = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: string; label: string }[] = [{ id: 'all', label: 'Tất cả' }];
    for (const v of videos) {
      if (!seen.has(v.topic)) {
        seen.add(v.topic);
        list.push({ id: v.topic, label: getTopicViLabel(topics, v.topic) });
      }
    }
    return list;
  }, [topics, videos]);

  const showOffline = preset === 'offline' || navigatorOffline;

  const visibleVideos = useMemo(() => {
    if (preset === 'empty') return [];
    return videos.filter((item) => {
      if (selectedTopic !== 'all' && item.topic !== selectedTopic) return false;
      if (selectedLevel !== 0 && item.level !== selectedLevel) return false;
      return true;
    });
  }, [preset, selectedLevel, selectedTopic, videos]);

  const starsByVideoId = useMemo(() => {
    const map: Record<string, number> = {};
    if (!activeProfile) {
      for (const v of videos) {
        map[v.id] = SAMPLE_VIDEO_STARS[v.id] ?? 1;
      }
      return map;
    }
    for (const v of videos) {
      map[v.id] = 0;
    }
    for (const rec of recordings) {
      map[rec.refId] = Math.max(map[rec.refId] ?? 0, rec.parentStars || 2);
    }
    for (const sess of sessions) {
      if (sess.type !== 'shadow') continue;
      for (const item of sess.items) {
        if (!item.wordId) continue;
        map[item.wordId] = Math.min(3, Math.max(map[item.wordId] ?? 0, sess.stars || 1));
      }
    }
    return map;
  }, [activeProfile, recordings, sessions, videos]);

  const earnedStarsTotal = useMemo(
    () => videos.reduce((sum, item) => sum + (starsByVideoId[item.id] ?? 0), 0),
    [starsByVideoId, videos],
  );

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Thư viện video"
          subtitle={
            bundledVideos.length === 0
              ? 'Video mẫu sân khấu · Ba mẹ có thể thêm link YouTube'
              : 'Chọn video theo chủ đề để luyện nói Shadowing và Lồng tiếng'
          }
          progressValue={earnedStarsTotal}
          progressMax={Math.max(3, videos.length * 3)}
          progressLabel="Tổng số sao video"
          audioState={guideState}
          onBack={() => navigate('/map')}
          backAriaLabel="Quay lại bản đồ"
          onAudioGuide={() =>
            playGuideVi(
              's30_guide',
              'Đây là thư viện video luyện nói. Bé hãy chọn một chủ đề và chạm vào nút Xem để bắt đầu Shadowing nhé!',
              guideState,
              setGuideState,
            )
          }
        />

        <section className={styles.cardShell}>
          <div className={styles.toolbarRow}>
            <div className={styles.filterPills} role="group" aria-label="Lọc video theo chủ đề">
              {topicFilters.map((item) => {
                const active = selectedTopic === item.id && preset !== 'empty';
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.filterPill} ${active ? styles.filterPillActive : ''}`}
                    onClick={() => setSelectedTopic(item.id)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className={styles.toolbarActions}>
              <div className={styles.levelPills} role="group" aria-label="Lọc video theo mức">
                {([0, 1, 2, 3] as const).map((lvl) => {
                  const active = selectedLevel === lvl;
                  const label = lvl === 0 ? 'Mọi mức' : `Cấp ${lvl}`;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      className={`${styles.levelPill} ${active ? styles.levelPillActive : ''}`}
                      onClick={() => setSelectedLevel(lvl)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <Button
                variant="secondary"
                size="compact"
                onClick={() => navigate(buildParentGateUrl('/parent/videos/new'))}
              >
                + Ba mẹ thêm video
              </Button>
            </div>
          </div>

          {showOffline ? (
            <div className={styles.emptyCard} role="status">
              <VideoOfflineSvg className={styles.emptyThumb} />
              <h2 className={styles.emptyTitle}>Cần mạng để xem video</h2>
              <p className={styles.emptyDesc}>
                Hiện máy đang ngoại tuyến nên chưa tải được video YouTube. Bé có thể quay lại học từ
                vựng, đọc truyện hoặc chơi game không cần mạng nhé!
              </p>
              <div className={styles.emptyActions}>
                <Button variant="primary" onClick={() => navigate('/map')}>
                  Về bản đồ đảo
                </Button>
                <Button variant="secondary" onClick={() => navigate('/stories')}>
                  Đọc truyện offline
                </Button>
              </div>
            </div>
          ) : visibleVideos.length === 0 ? (
            <div className={styles.emptyCard}>
              <VideoThumbSvg accent="#BAE6FD" className={styles.emptyThumb} />
              <h2 className={styles.emptyTitle}>Chưa có video cho chủ đề này</h2>
              <p className={styles.emptyDesc}>
                Ba mẹ có thể dán link YouTube mới và đánh dấu từng câu cho bé, hoặc xem tất cả video
                có sẵn.
              </p>
              <div className={styles.emptyActions}>
                <Button
                  variant="primary"
                  onClick={() => {
                    setSelectedTopic('all');
                    setSelectedLevel(0);
                    navigate('/videos');
                  }}
                >
                  Xem tất cả video
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => navigate(buildParentGateUrl('/parent/videos/new'))}
                >
                  Thêm video mới
                </Button>
              </div>
            </div>
          ) : (
            <ul className={styles.videoGrid}>
              {visibleVideos.map((video) => {
                const accent = getTopicAccentColor(topics, video.topic);
                const topicVi = getTopicViLabel(topics, video.topic);
                return (
                  <li key={video.id} className={styles.videoCard}>
                    <div className={styles.thumbWrap}>
                      <VideoThumbSvg accent={accent} className={styles.thumbSvg} />
                      <div className={styles.thumbMetaRow}>
                        <span className={styles.topicBadge}>{topicVi}</span>
                        <span className={styles.levelBadge}>Cấp {video.level}</span>
                      </div>
                    </div>

                    <div className={styles.cardBody}>
                      <h2 className={styles.videoTitle} lang="en">
                        {video.title}
                      </h2>
                      <p className={styles.videoMeta}>
                        {video.channel} · {video.segments.length} câu
                      </p>
                    </div>

                    <div className={styles.cardFooter}>
                      <div className={styles.starsRow} aria-label={`${starsByVideoId[video.id] ?? 0} trên 3 sao`}>
                        {[1, 2, 3].map((idx) => (
                          <StarRatingSvg
                            key={idx}
                            filled={idx <= (starsByVideoId[video.id] ?? 0)}
                            className={styles.starSvg}
                          />
                        ))}
                      </div>
                      <Button
                        variant="primary"
                        size="compact"
                        onClick={() => navigate(`/video/${video.id}`)}
                      >
                        Xem & Shadow
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
