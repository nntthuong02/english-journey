import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { AudioWaveSvg, StageCurtainSvg, StarRatingSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, FeedbackToast, type AudioButtonState } from '../../components';
import { getStoryById, loadShowAndTellTopics, loadTopics } from '../../content';
import { recordingsRepo } from '../../db';
import type { RecordingRecord } from '../../db/types';
import { LessonHeader } from '../shared/LessonHeader';
import {
  formatTimeSec,
  getStageKindLabel,
  getTopicViLabel,
  resolveVideoById,
  SAMPLE_STAGE_PERFORMANCES,
  type StagePerformanceItem,
} from '../shared/speakingHelpers';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './StageScreen.module.css';

type StagePreset = 'default' | 'playback' | 'download' | 'empty';

function parseStageState(raw: string | null): StagePreset {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'playback') return 'playback';
  if (lower === 'download') return 'download';
  if (lower === 'empty') return 'empty';
  return 'default';
}

function formatDateVi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function StageScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const preset = parseStageState(searchParams.get('state'));
  const topics = useMemo(() => loadTopics(), []);
  const showTellTopics = useMemo(() => loadShowAndTellTopics(), []);
  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.6 : 0.85;

  const [dbRecordings, setDbRecordings] = useState<RecordingRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_STAGE_PERFORMANCES[0].id);
  const [isPlaying, setIsPlaying] = useState(preset === 'playback');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(
    preset === 'download' ? 'Đã chuẩn bị tệp bài nói của bé để gửi cho gia đình!' : null,
  );
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  const audioElemRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) return;
      const list = await recordingsRepo.listByProfile(profile.id);
      if (!cancelled) {
        const filtered = list.filter(
          (r) => r.kind === 'showtell' || r.kind === 'retell' || r.kind === 'shadow',
        );
        setDbRecordings(filtered);
        if (filtered.length > 0) {
          setSelectedId(filtered[0].id);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  useEffect(() => {
    setIsPlaying(preset === 'playback');
    setDownloadNotice(
      preset === 'download' ? 'Đã chuẩn bị tệp bài nói của bé để gửi cho gia đình!' : null,
    );
  }, [preset]);

  useEffect(() => {
    return () => {
      player.stop();
      if (audioElemRef.current) {
        audioElemRef.current.pause();
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  const performances: StagePerformanceItem[] = useMemo(() => {
    if (preset === 'empty') return [];

    const mappedDb: StagePerformanceItem[] = dbRecordings.map((rec) => {
      const sat = rec.kind === 'showtell' ? showTellTopics.find((t) => t.id === rec.refId) : undefined;
      const vid = rec.kind === 'shadow' ? resolveVideoById(rec.refId) : null;
      const story = rec.kind === 'retell' ? getStoryById(rec.refId) : undefined;
      const topicId = sat?.topic ?? vid?.topic ?? story?.topic ?? 't01';
      const title = sat
        ? `Show & Tell: ${sat.title}`
        : vid
          ? `Lồng tiếng: ${vid.title}`
          : story
            ? `Kể chuyện: ${story.title}`
            : `${getStageKindLabel(rec.kind)} · ${rec.refId}`;
      const scriptText = sat
        ? `${sat.frame.open.replace('{name}', activeProfile?.name ?? 'Bin')} ${sat.frame.intro} ${sat.frame.close}`
        : vid
          ? vid.segments.map((s) => s.text).join(' ')
          : story
            ? story.pages.map((p) => p.text).join(' ')
            : 'Great English speaking practice!';
      return {
        id: rec.id,
        title,
        topicId,
        topicTitleVi: getTopicViLabel(topics, topicId),
        kind: rec.kind,
        createdAt: rec.createdAt,
        durationSec: 30,
        stars: rec.parentStars || 3,
        scriptText,
        blob: rec.blob,
        isSample: false,
      };
    });

    if (activeProfile && preset === 'default') {
      return mappedDb;
    }
    return mappedDb.length > 0 ? [...mappedDb, ...SAMPLE_STAGE_PERFORMANCES] : [...SAMPLE_STAGE_PERFORMANCES];
  }, [activeProfile, dbRecordings, preset, showTellTopics, topics]);

  const activeItem = useMemo(
    () => performances.find((p) => p.id === selectedId) ?? performances[0] ?? null,
    [performances, selectedId],
  );

  const handleTogglePlayback = () => {
    if (!activeItem) return;

    if (isPlaying) {
      player.stop();
      if (audioElemRef.current) {
        audioElemRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    if (activeItem.blob && activeItem.blob.size > 0 && activeItem.blob.type.startsWith('audio/')) {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
      const url = URL.createObjectURL(activeItem.blob);
      blobUrlRef.current = url;
      const audio = new Audio(url);
      audioElemRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => setIsPlaying(false);
      void audio.play().catch(() => setIsPlaying(false));
      return;
    }

    void player
      .play(activeItem.id, {
        kind: 'sentence',
        lang: 'en-US',
        rate: voiceRate,
        text: activeItem.scriptText,
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      })
      .then((res) => {
        if (!res.ok) setIsPlaying(false);
      });
  };

  const handleDeleteRecording = async () => {
    if (!activeItem || activeItem.isSample) return;
    await recordingsRepo.remove(activeItem.id);
    setDbRecordings((prev) => prev.filter((r) => r.id !== activeItem.id));
    setIsPlaying(false);
    setDownloadNotice(null);
  };

  const handleDownload = () => {
    if (!activeItem) return;
    const blob =
      activeItem.blob ??
      new Blob([`${activeItem.title}\n\n${activeItem.scriptText}`], {
        type: 'text/plain;charset=utf-8',
      });
    const ext = activeItem.blob && activeItem.blob.type.includes('webm') ? 'webm' : 'txt';
    const fileName = `${activeItem.id}.${ext}`;
    try {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // safe fallback in non-DOM test environments
    }
    setDownloadNotice(`Đã chuẩn bị tệp "${fileName}" để gửi cho ông bà và ba mẹ!`);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Sân khấu của bé"
          subtitle="Nghe lại các bản Show & Tell, kể chuyện và tải về gửi gia đình"
          progressValue={performances.length}
          progressMax={Math.max(4, performances.length)}
          progressLabel="Số bản nói trên sân khấu"
          audioState={guideState}
          onBack={() => navigate('/map')}
          backAriaLabel="Quay lại bản đồ"
          onAudioGuide={() =>
            playGuideVi(
              's33_guide',
              'Chào mừng đến Sân khấu của bé! Chọn một bài nói để xem lại hoặc bấm Tải về gửi gia đình nhé.',
              guideState,
              setGuideState,
            )
          }
        />

        <section className={styles.cardShell}>
          {performances.length === 0 || !activeItem ? (
            <div className={styles.emptyStage}>
              <StageCurtainSvg className={styles.emptyCurtainSvg} />
              <h2 className={styles.emptyTitle}>Sân khấu đang chờ bé toả sáng!</h2>
              <p className={styles.emptyDesc}>
                Bé hãy vào mục Show &amp; Tell hoặc Lồng tiếng video để ghi âm bài nói đầu tiên của
                mình nhé.
              </p>
              <div className={styles.emptyActions}>
                <Button variant="primary" onClick={() => navigate('/show-and-tell/sat_myself')}>
                  Lên sân khấu Show &amp; Tell
                </Button>
                <Button variant="secondary" onClick={() => navigate('/videos')}>
                  Mở Thư viện video
                </Button>
              </div>
            </div>
          ) : (
            <div className={styles.stageGrid}>
              <div className={styles.spotlightCol}>
                <div className={styles.spotlightCard}>
                  <StageCurtainSvg className={styles.curtainSvg} />

                  <div className={styles.spotlightMeta}>
                    <div className={styles.badgesRow}>
                      <span className={styles.kindBadge}>{getStageKindLabel(activeItem.kind)}</span>
                      <span className={styles.topicBadge}>{activeItem.topicTitleVi}</span>
                      <span className={styles.dateText}>{formatDateVi(activeItem.createdAt)}</span>
                    </div>

                    <h2 className={styles.spotlightTitle} lang="en">
                      {activeItem.title}
                    </h2>

                    <div className={styles.starsRow} aria-label={`${activeItem.stars} trên 3 sao`}>
                      {[1, 2, 3].map((star) => (
                        <StarRatingSvg
                          key={star}
                          filled={star <= activeItem.stars}
                          className={styles.starSvg}
                        />
                      ))}
                      <span className={styles.durationText}>
                        Thời lượng: {formatTimeSec(activeItem.durationSec)}
                      </span>
                    </div>
                  </div>

                  <div className={styles.scriptBox}>
                    <p className={styles.scriptText} lang="en">
                      {activeItem.scriptText}
                    </p>
                    <AudioWaveSvg active={isPlaying} className={styles.waveSvg} />
                  </div>

                  {downloadNotice ? (
                    <FeedbackToast variant="correct" message={downloadNotice} />
                  ) : null}

                  <div className={styles.spotlightActions}>
                    <Button variant="primary" onClick={handleTogglePlayback}>
                      {isPlaying ? 'Dừng phát' : 'Xem lại bài nói'}
                    </Button>
                    <Button variant="secondary" onClick={handleDownload}>
                      Tải về gửi gia đình
                    </Button>
                    {!activeItem.isSample ? (
                      <Button variant="secondary" onClick={() => void handleDeleteRecording()}>
                        Xoá bản này
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className={styles.listCol}>
                <div className={styles.listHeaderRow}>
                  <h3 className={styles.listTitle}>Danh sách bản nói ({performances.length})</h3>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => navigate('/show-and-tell/sat_myself')}
                  >
                    + Quay bài mới
                  </Button>
                </div>

                <ul className={styles.perfList}>
                  {performances.map((perf) => {
                    const selected = perf.id === activeItem.id;
                    return (
                      <li key={perf.id}>
                        <button
                          type="button"
                          className={`${styles.perfItemBtn} ${selected ? styles.perfItemActive : ''}`}
                          onClick={() => {
                            setSelectedId(perf.id);
                            setIsPlaying(false);
                            setDownloadNotice(null);
                          }}
                        >
                          <div className={styles.perfItemTop}>
                            <span className={styles.perfKind}>{getStageKindLabel(perf.kind)}</span>
                            <span className={styles.perfDate}>{formatDateVi(perf.createdAt)}</span>
                          </div>
                          <div className={styles.perfItemTitle} lang="en">
                            {perf.title}
                          </div>
                          <div className={styles.perfItemBottom}>
                            <div className={styles.miniStars}>
                              {[1, 2, 3].map((s) => (
                                <StarRatingSvg
                                  key={s}
                                  filled={s <= perf.stars}
                                  className={styles.miniStarSvg}
                                />
                              ))}
                            </div>
                            <span className={styles.viewLabel}>Xem lại →</span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
