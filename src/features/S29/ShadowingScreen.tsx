import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  AudioWaveSvg,
  StarRatingSvg,
  VideoBlockedSvg,
  VideoOfflineSvg,
  VideoStageSvg,
} from '../../assets/placeholder';
import { createAudioRecorder, player, type AudioRecorder } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  ProgressBar,
  RecordButton,
  SubtitleKaraoke,
  type AudioButtonState,
  type RecordButtonState,
} from '../../components';
import { loadTopics } from '../../content';
import { recordingsRepo, sessionsRepo } from '../../db';
import {
  buildYouTubeWatchUrl,
  canEmbedVideo,
  computeWaitDurationMs,
  createBrowserClipPlayer,
  createShadowingController,
  createYouTubePlayer,
  getAvailableDubRoles,
  isEmbeddableError,
  isOffline,
  isSegmentDubTarget,
  resolveSubtitleMode,
  type ShadowingController,
  type ShadowingStep,
} from '../../video';
import { LessonHeader } from '../shared/LessonHeader';
import {
  formatTimeSec,
  getTopicViLabel,
  resolveVideoById,
} from '../shared/speakingHelpers';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './ShadowingScreen.module.css';

type ShadowingViewPreset =
  | 'watch'
  | 'repeat'
  | 'speak-along'
  | 'dub'
  | 'embed-blocked'
  | 'offline'
  | 'empty';

function parseShadowingState(raw: string | null): ShadowingViewPreset {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'repeat') return 'repeat';
  if (lower === 'speak-along' || lower === 'speak_along') return 'speak-along';
  if (lower === 'dub') return 'dub';
  if (lower === 'embed-blocked' || lower === 'blocked') return 'embed-blocked';
  if (lower === 'offline') return 'offline';
  if (lower === 'empty') return 'empty';
  return 'watch';
}

const STEP_META: readonly { id: ShadowingStep; num: string; label: string; hintVi: string }[] = [
  { id: 'watch', num: '1', label: 'Xem vui', hintVi: 'Xem cả video và đọc phụ đề đầy đủ.' },
  {
    id: 'repeat',
    num: '2',
    label: 'Nghe & nhắc lại',
    hintVi: 'Tự dừng sau mỗi câu ở tốc độ chậm 0.75x để bé nhắc lại.',
  },
  {
    id: 'speak_along',
    num: '3',
    label: 'Nói cùng',
    hintVi: 'Phụ đề ẩn dần qua 3 lượt: đủ chữ, chỉ từ khoá, rồi ẩn hẳn.',
  },
  {
    id: 'dub',
    num: '4',
    label: 'Lồng tiếng',
    hintVi: 'Tắt tiếng đoạn của vai bé đóng để bé tự lồng tiếng cho phim!',
  },
];

export const SHADOWING_VI_SUBTITLE_STORAGE_KEY = 'kiddo_shadowing_vi_subtitle';

function readShadowingViSetting(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const raw = window.localStorage.getItem(SHADOWING_VI_SUBTITLE_STORAGE_KEY);
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

function writeShadowingViSetting(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(SHADOWING_VI_SUBTITLE_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function ShadowingScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const preset = parseShadowingState(searchParams.get('state'));
  const video = useMemo(
    () => (preset === 'empty' ? null : resolveVideoById(id)),
    [id, preset],
  );
  const topics = useMemo(() => loadTopics(), []);
  const topicVi = useMemo(
    () => (video ? getTopicViLabel(topics, video.topic) : 'Luyện nói'),
    [topics, video],
  );

  const profileVoiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.65 : 0.9;

  const initialStep: ShadowingStep =
    preset === 'repeat'
      ? 'repeat'
      : preset === 'speak-along'
        ? 'speak_along'
        : preset === 'dub'
          ? 'dub'
          : 'watch';

  const [step, setStep] = useState<ShadowingStep>(initialStep);
  const [speakAlongPass, setSpeakAlongPass] = useState<1 | 2 | 3>(
    preset === 'speak-along' ? 2 : 1,
  );
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(preset === 'watch');
  const [isWaitingRepeat, setIsWaitingRepeat] = useState(preset === 'repeat');
  const [speedRate, setSpeedRate] = useState<0.75 | 1>(preset === 'repeat' ? 0.75 : 1);
  const [waitRemainingMs, setWaitRemainingMs] = useState(4800);
  const [dubRole, setDubRole] = useState<string>(
    video ? video.dubRole ?? getAvailableDubRoles(video.segments)[0] ?? 'Lily' : 'Lily',
  );
  const [isDubReplay, setIsDubReplay] = useState(false);
  const [recordState, setRecordState] = useState<RecordButtonState>(
    preset === 'dub' ? 'has-recording' : 'idle',
  );
  const [recordedMap, setRecordedMap] = useState<Record<string, string>>({});
  const [micNote, setMicNote] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [forcePreviewStage, setForcePreviewStage] = useState(false);
  const [ytEmbedBlocked, setYtEmbedBlocked] = useState(false);
  const [navigatorOffline, setNavigatorOffline] = useState(() => isOffline());
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [lineAudioState, setLineAudioState] = useState<AudioButtonState>('idle');
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [showViSubtitle, setShowViSubtitle] = useState<boolean>(() => readShadowingViSetting());

  const recorderRef = useRef<AudioRecorder | null>(null);
  const recordedBlobsRef = useRef<Record<string, Blob>>({});
  const clipPlayerRef = useRef(createBrowserClipPlayer());
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const shadowingControllerRef = useRef<ShadowingController | null>(null);
  const sessionAwardedRef = useRef<boolean>(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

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

  const segments = useMemo(() => video?.segments ?? [], [video]);
  const activeSegment = segments[activeSegmentIdx] ?? segments[0];
  const dubRoles = useMemo(() => {
    const found = getAvailableDubRoles(segments);
    return found.length > 0 ? found : ['Lily', 'Minh'];
  }, [segments]);

  useEffect(() => {
    setStep(initialStep);
    setSpeakAlongPass(preset === 'speak-along' ? 2 : 1);
    setIsPlaying(preset === 'watch');
    setIsWaitingRepeat(preset === 'repeat');
    setSpeedRate(preset === 'repeat' ? 0.75 : 1);
    setActiveSegmentIdx(preset === 'dub' && segments.length > 1 ? 1 : 0);
    setDubRole(
      video ? video.dubRole ?? getAvailableDubRoles(video.segments)[0] ?? 'Lily' : 'Lily',
    );
    setRecordState(preset === 'dub' ? 'has-recording' : 'idle');
    setForcePreviewStage(false);
    setYtEmbedBlocked(false);
    setMicNote(null);
    setSavedNote(null);
    sessionAwardedRef.current = false;
  }, [initialStep, preset, segments.length, video]);

  useEffect(() => {
    const clipPlayer = clipPlayerRef.current;
    return () => {
      player.stop();
      clipPlayer.dispose?.();
    };
  }, []);

  const showOffline = preset === 'offline' || navigatorOffline;
  const showBlocked = (preset === 'embed-blocked' || ytEmbedBlocked) && !forcePreviewStage;
  const canUseYoutube = Boolean(
    video && canEmbedVideo(video) && !showOffline && !showBlocked && !forcePreviewStage,
  );

  // Wire YouTube IFrame API + ShadowingController when a real YouTube video is embeddable
  useEffect(() => {
    if (!canUseYoutube || !video || !video.youtubeId || !ytContainerRef.current) {
      shadowingControllerRef.current = null;
      return;
    }

    const ytAdapter = createYouTubePlayer(ytContainerRef.current, {
      videoId: video.youtubeId,
      playbackRate: speedRate,
      onError: (err) => {
        if (isEmbeddableError(err)) {
          setYtEmbedBlocked(true);
        } else {
          setForcePreviewStage(true);
        }
      },
    });

    const controller = createShadowingController({
      video,
      player: ytAdapter,
      options: {
        initialStep: step,
        dubRole,
      },
    });
    shadowingControllerRef.current = controller;

    const unsub = controller.subscribe((snap) => {
      if (snap.activeSegmentIndex >= 0) {
        setActiveSegmentIdx(snap.activeSegmentIndex);
      }
      setIsWaitingRepeat(snap.phase === 'waiting');
      if (snap.phase === 'waiting') {
        setWaitRemainingMs(snap.waitRemainingMs);
      }
      if (snap.lastPlayerError && isEmbeddableError(snap.lastPlayerError)) {
        setYtEmbedBlocked(true);
      }
    });

    return () => {
      unsub();
      controller.destroy();
      ytAdapter.destroy();
      shadowingControllerRef.current = null;
    };
    // Mount per video / embed mode toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canUseYoutube, video?.id, video?.youtubeId]);

  const waitTotalMs = useMemo(() => {
    if (!activeSegment) return 4500;
    return Math.max(3000, computeWaitDurationMs(activeSegment, 1.5, 3000));
  }, [activeSegment]);

  useEffect(() => {
    setWaitRemainingMs(waitTotalMs);
  }, [waitTotalMs, activeSegmentIdx]);

  // Simulate karaoke word progression when playing sample stage
  useEffect(() => {
    if (!isPlaying || !activeSegment) return;
    const wordCount = Math.max(1, activeSegment.text.trim().split(/\s+/).length);
    const interval = window.setInterval(() => {
      setActiveWordIdx((prev) => {
        if (prev + 1 >= wordCount) {
          if (step === 'repeat') {
            setIsPlaying(false);
            setIsWaitingRepeat(true);
            return 0;
          }
          setActiveSegmentIdx((segIdx) => (segIdx + 1) % Math.max(1, segments.length));
          return 0;
        }
        return prev + 1;
      });
    }, speedRate === 0.75 ? 520 : 380);
    return () => window.clearInterval(interval);
  }, [activeSegment, isPlaying, segments.length, speedRate, step]);

  // Repeat countdown bar
  useEffect(() => {
    if (step !== 'repeat' || !isWaitingRepeat || recordState === 'recording') return;
    const timer = window.setInterval(() => {
      setWaitRemainingMs((prev) => Math.max(0, prev - 250));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isWaitingRepeat, recordState, step]);

  if (!video) {
    return (
      <main className={styles.screen}>
        <div className={styles.container}>
          <LessonHeader
            title="Shadowing"
            subtitle="Luyện nói theo video"
            progressValue={0}
            progressMax={1}
            progressLabel="Chưa có video"
            audioState={guideState}
            onBack={() => navigate('/videos')}
            backAriaLabel="Quay lại Thư viện video"
            onAudioGuide={() =>
              playGuideVi(
                's29_empty',
                'Hiện chưa có video nào để luyện nói. Ba mẹ có thể thêm link YouTube trong phần Thư viện video nhé.',
                guideState,
                setGuideState,
              )
            }
          />
          <section className={styles.cardShell}>
            <div className={styles.fallbackCard}>
              <VideoOfflineSvg className={styles.fallbackSvg} />
              <div className={styles.fallbackText}>
                <h2 className={styles.fallbackTitle}>Chưa có video luyện nói</h2>
                <p className={styles.fallbackDesc}>
                  Bé hãy mở Thư viện video để chọn bài hoặc nhờ ba mẹ thêm video mới nhé!
                </p>
                <div className={styles.fallbackActions}>
                  <Button variant="primary" onClick={() => navigate('/videos')}>
                    Mở Thư viện video
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/map')}>
                    Về bản đồ đảo
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const subtitleMode = resolveSubtitleMode(step, speakAlongPass);
  const isDubTarget = step === 'dub' && isSegmentDubTarget(activeSegment, dubRole);
  const watchUrl = video.youtubeId
    ? buildYouTubeWatchUrl(video.youtubeId)
    : 'https://www.youtube.com/results?search_query=kids+english+song';

  const handleSelectStep = (nextStep: ShadowingStep) => {
    setStep(nextStep);
    setIsDubReplay(false);
    setIsWaitingRepeat(nextStep === 'repeat');
    setSpeedRate(nextStep === 'repeat' ? 0.75 : 1);
    setIsPlaying(nextStep === 'watch');
    setActiveWordIdx(0);
    setMicNote(null);
    shadowingControllerRef.current?.setStep(nextStep);
  };

  const handlePlayLineAudio = () => {
    if (!activeSegment) return;
    if (lineAudioState === 'playing') {
      player.stop();
      setLineAudioState('idle');
      return;
    }
    setLineAudioState('playing');
    void player
      .play(`${video.id}_${activeSegment.id}`, {
        kind: 'sentence',
        lang: 'en-US',
        rate: speedRate === 0.75 ? 0.65 : profileVoiceRate,
        text: activeSegment.text,
        onEnd: () => setLineAudioState('idle'),
        onError: () => setLineAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setLineAudioState('idle');
      });
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      shadowingControllerRef.current?.pause();
      return;
    }
    setIsWaitingRepeat(false);
    setIsPlaying(true);
    if (shadowingControllerRef.current) {
      shadowingControllerRef.current.start();
    } else {
      handlePlayLineAudio();
    }
  };

  const handleToggleRecord = async () => {
    if (!activeSegment) return;
    if (recordState === 'recording') {
      const rec = recorderRef.current;
      let stoppedBlob: Blob | null = null;
      if (rec) {
        try {
          const result = await rec.stop();
          stoppedBlob = result.blob;
          recordedBlobsRef.current[activeSegment.id] = result.blob;
          const url = URL.createObjectURL(result.blob);
          setRecordedMap((prev) => ({ ...prev, [activeSegment.id]: url }));
        } catch {
          // ignore mock/browser stop edge cases
        }
      }
      setRecordState('has-recording');
      setRecordedMap((prev) => ({
        ...prev,
        [activeSegment.id]: prev[activeSegment.id] ?? 'sample-recorded',
      }));

      if (activeProfile) {
        const nowIso = new Date().toISOString();
        const blobToSave =
          stoppedBlob ?? new Blob([activeSegment.text], { type: 'text/plain' });
        try {
          await recordingsRepo.save({
            id: `rec_shadow_${Date.now()}`,
            profileId: activeProfile.id,
            kind: 'shadow',
            refId: video.id,
            blob: blobToSave,
            createdAt: nowIso,
            parentStars: 3,
          });
          if (!sessionAwardedRef.current) {
            sessionAwardedRef.current = true;
            await sessionsRepo.create({
              profileId: activeProfile.id,
              type: 'shadow',
              topicId: video.topic,
              startedAt: nowIso,
              endedAt: nowIso,
              stars: 2,
              items: [{ wordId: video.id, correct: true }],
            });
          }
          setSavedNote('Đã lưu bản ghi Shadowing lên Sân khấu & cộng 2 sao!');
        } catch {
          // ignore Dexie errors in stateless test runs
        }
      }
      return;
    }

    setMicNote(null);
    setSavedNote(null);
    const recorder = createAudioRecorder();
    recorderRef.current = recorder;
    const startRes = await recorder.start({ kind: 'shadow', mode: 'standard' });
    if (!startRes.ok) {
      setMicNote(
        startRes.error.messageVi ||
          'Chưa bật được micro. Bé vẫn có thể luyện đọc theo chữ trên màn hình nhé!',
      );
      return;
    }
    setRecordState('recording');
  };

  const handleComparePlayback = () => {
    if (!activeSegment) return;
    setRecordState('playing');
    const recordedBlob = recordedBlobsRef.current[activeSegment.id];

    const playChildClip = () => {
      if (recordedBlob && recordedBlob.size > 0 && recordedBlob.type.startsWith('audio/')) {
        void clipPlayerRef.current.playBlob(recordedBlob, {
          onEnd: () => setRecordState('has-recording'),
          onError: () => setRecordState('has-recording'),
        });
      } else {
        setRecordState('has-recording');
      }
    };

    void player
      .play(`compare_${activeSegment.id}`, {
        kind: 'sentence',
        lang: 'en-US',
        rate: profileVoiceRate,
        text: activeSegment.text,
        onEnd: playChildClip,
        onError: playChildClip,
      })
      .then((res) => {
        if (!res.ok) playChildClip();
      });
  };

  const handleNextSegment = () => {
    setActiveWordIdx(0);
    setIsWaitingRepeat(step === 'repeat');
    setActiveSegmentIdx((prev) => (prev + 1) % Math.max(1, segments.length));
    shadowingControllerRef.current?.skipToNext();
  };

  const handleToggleViSubtitle = () => {
    setShowViSubtitle((prev) => {
      const next = !prev;
      writeShadowingViSetting(next);
      return next;
    });
  };

  const activeMeta = STEP_META.find((item) => item.id === step) ?? STEP_META[0];
  const hasAnyRecording =
    recordState === 'has-recording' ||
    recordState === 'playing' ||
    Boolean(activeSegment && recordedMap[activeSegment.id]);

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={video.title}
          subtitle={`${topicVi} · ${video.channel} · Cấp ${video.level}`}
          progressValue={activeSegmentIdx + 1}
          progressMax={Math.max(1, segments.length)}
          progressLabel={`Câu ${activeSegmentIdx + 1}/${Math.max(1, segments.length)}`}
          audioState={guideState}
          onBack={() => navigate('/videos')}
          backAriaLabel="Quay lại Thư viện video"
          onAudioGuide={() =>
            playGuideVi(
              's29_guide',
              `Bài luyện nói Shadowing: ${activeMeta.label}. ${activeMeta.hintVi}`,
              guideState,
              setGuideState,
            )
          }
        />

        <section className={styles.cardShell}>
          <div className={styles.stepTabsRow} role="tablist" aria-label="4 bước Shadowing">
            {STEP_META.map((item) => {
              const active = item.id === step;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`${styles.stepTab} ${active ? styles.stepTabActive : ''}`}
                  onClick={() => handleSelectStep(item.id)}
                >
                  <span className={styles.stepNum}>{item.num}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {showOffline ? (
            <div className={styles.fallbackCard}>
              <VideoOfflineSvg className={styles.fallbackSvg} />
              <div className={styles.fallbackText}>
                <h2 className={styles.fallbackTitle}>Cần mạng để xem video</h2>
                <p className={styles.fallbackDesc}>
                  Hiện máy đang ngoại tuyến nên chưa tải được video YouTube. Bé có thể quay lại học từ
                  vựng, đọc truyện hoặc chơi game không cần mạng nhé!
                </p>
                <div className={styles.fallbackActions}>
                  <Button variant="primary" onClick={() => navigate('/videos')}>
                    Quay lại Thư viện
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/map')}>
                    Về bản đồ đảo
                  </Button>
                </div>
              </div>
            </div>
          ) : showBlocked ? (
            <div className={styles.fallbackCard}>
              <VideoBlockedSvg className={styles.fallbackSvg} />
              <div className={styles.fallbackText}>
                <h2 className={styles.fallbackTitle}>Video này chưa cho phép nhúng</h2>
                <p className={styles.fallbackDesc}>
                  Kênh gốc đang tắt chế độ phát nhúng trên ứng dụng khác. Ba mẹ có thể mở trực tiếp
                  trên YouTube hoặc cho bé tập bằng sân khấu mẫu bên dưới.
                </p>
                <div className={styles.fallbackActions}>
                  <a
                    href={watchUrl ?? '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.externalLinkBtn}
                  >
                    Mở trên YouTube
                  </a>
                  <Button variant="secondary" onClick={() => setForcePreviewStage(true)}>
                    Tập trên sân khấu mẫu
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.workspaceGrid}>
              <div className={styles.stageCol}>
                <div className={styles.videoFrame}>
                  {canUseYoutube ? (
                    <div ref={ytContainerRef} className={styles.youtubeIframe} />
                  ) : (
                    <VideoStageSvg
                      title={video.title}
                      speakerLabel={activeSegment?.role}
                      isPlaying={isPlaying || isDubReplay}
                      isMuted={isDubTarget && !isDubReplay}
                      isRecording={recordState === 'recording'}
                      className={styles.stageSvg}
                    />
                  )}
                  <div className={styles.stageBadges}>
                    <span className={styles.speedChip}>{speedRate === 0.75 ? 'Tốc độ 0.75x' : 'Tốc độ 1.0x'}</span>
                    {step === 'dub' && activeSegment?.role ? (
                      <span
                        className={`${styles.roleChip} ${isDubTarget ? styles.roleChipActive : ''}`}
                      >
                        {isDubTarget ? `Tắt tiếng · Vai ${dubRole}` : `Vai ${activeSegment.role}`}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className={styles.subtitleGroup}>
                  <div className={styles.subtitleToolbar}>
                    <span className={styles.subtitleLabel}>Phụ đề câu</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showViSubtitle}
                      className={`${styles.viSwitch} ${showViSubtitle ? styles.viSwitchOn : ''}`.trim()}
                      onClick={handleToggleViSubtitle}
                    >
                      <span className={styles.viSwitchLabel}>Hiện nghĩa tiếng Việt</span>
                      <span className={styles.viSwitchTrack} aria-hidden="true">
                        <span className={styles.viSwitchThumb} />
                      </span>
                    </button>
                  </div>

                  <SubtitleKaraoke
                    mode={subtitleMode}
                    text={activeSegment?.text ?? 'Hello everyone!'}
                    keywords={video.keywords}
                    activeWordIndex={isPlaying ? activeWordIdx : -1}
                    className={styles.karaokeBox}
                  />

                  {showViSubtitle ? (
                    <p
                      className={styles.viSubtitle}
                      lang="vi"
                      data-testid="shadowing-vi-subtitle"
                    >
                      {activeSegment?.vi ?? 'Chưa có nghĩa tiếng Việt cho câu này.'}
                    </p>
                  ) : null}
                </div>

                <div className={styles.transportRow}>
                  <Button variant="primary" size="compact" onClick={handleTogglePlay}>
                    {isPlaying ? 'Tạm dừng' : 'Phát câu này'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      setActiveWordIdx(0);
                      setIsWaitingRepeat(false);
                      setIsPlaying(true);
                      handlePlayLineAudio();
                    }}
                  >
                    Lặp câu
                  </Button>
                  <Button variant="secondary" size="compact" onClick={handleNextSegment}>
                    Câu tiếp
                  </Button>
                  <button
                    type="button"
                    className={`${styles.speedToggleBtn} ${speedRate === 0.75 ? styles.speedToggleActive : ''}`}
                    onClick={() => setSpeedRate((prev) => (prev === 0.75 ? 1 : 0.75))}
                  >
                    {speedRate === 0.75 ? '0.75x Chậm' : '1.0x Chuẩn'}
                  </button>
                </div>
              </div>

              <div className={styles.controlCol}>
                <div className={styles.stepDetailCard}>
                  <div className={styles.stepHeaderRow}>
                    <h2 className={styles.stepCardTitle}>
                      Bước {activeMeta.num}: {activeMeta.label}
                    </h2>
                    <AudioButton
                      mode={speedRate === 0.75 ? 'slow' : 'normal'}
                      state={lineAudioState}
                      onClick={handlePlayLineAudio}
                      ariaLabel="Nghe câu mẫu"
                      label="Nghe mẫu"
                    />
                  </div>
                  <p className={styles.stepHint}>{activeMeta.hintVi}</p>

                  {step === 'repeat' ? (
                    <div className={styles.waitBox}>
                      <div className={styles.waitHeader}>
                        <span>
                          {isWaitingRepeat
                            ? 'Đang dừng chờ bé nhắc lại (1.5x độ dài câu)'
                            : 'Đang phát câu mẫu 0.75x'}
                        </span>
                        <strong>{Math.ceil(waitRemainingMs / 1000)}s</strong>
                      </div>
                      <ProgressBar
                        value={Math.max(0, waitTotalMs - waitRemainingMs)}
                        max={waitTotalMs}
                        label="Thời gian chờ bé nhắc lại"
                      />
                    </div>
                  ) : null}

                  {step === 'speak_along' ? (
                    <div className={styles.passRow} role="group" aria-label="3 lượt ẩn phụ đề">
                      {([1, 2, 3] as const).map((pass) => {
                        const labels = {
                          1: 'Lượt 1: Đủ chữ',
                          2: 'Lượt 2: Từ khoá',
                          3: 'Lượt 3: Ẩn chữ',
                        };
                        return (
                          <button
                            key={pass}
                            type="button"
                            className={`${styles.passBtn} ${speakAlongPass === pass ? styles.passBtnActive : ''}`}
                            onClick={() => setSpeakAlongPass(pass)}
                          >
                            {labels[pass]}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {step === 'dub' ? (
                    <div className={styles.dubBox}>
                      <div className={styles.dubRoleRow}>
                        <span className={styles.dubLabel}>Vai bé đóng:</span>
                        {dubRoles.map((role) => (
                          <button
                            key={role}
                            type="button"
                            className={`${styles.dubRoleBtn} ${dubRole === role ? styles.dubRoleBtnActive : ''}`}
                            onClick={() => setDubRole(role)}
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                      <Button
                        variant="secondary"
                        size="compact"
                        onClick={() => {
                          setIsDubReplay((prev) => !prev);
                          setIsPlaying((prev) => !prev);
                        }}
                      >
                        {isDubReplay ? 'Dừng phim lồng tiếng' : 'Phát phim lồng tiếng'}
                      </Button>
                    </div>
                  ) : null}

                  <div className={styles.recordRow}>
                    <RecordButton state={recordState} onClick={() => void handleToggleRecord()} />
                    <div className={styles.recordInfo}>
                      <span className={styles.recordStatus}>
                        {recordState === 'recording'
                          ? 'Đang ghi giọng nói của bé...'
                          : hasAnyRecording
                            ? 'Đã có bản ghi câu này!'
                            : 'Chạm micro để ghi âm câu vừa nghe'}
                      </span>
                      <AudioWaveSvg
                        active={recordState === 'recording' || recordState === 'playing'}
                        className={styles.waveSvg}
                      />
                    </div>
                    {hasAnyRecording ? (
                      <Button variant="secondary" size="compact" onClick={handleComparePlayback}>
                        So sánh
                      </Button>
                    ) : null}
                  </div>

                  {micNote ? <FeedbackToast variant="hint" message={micNote} /> : null}
                  {savedNote ? <FeedbackToast variant="correct" message={savedNote} /> : null}
                </div>

                <div className={styles.segmentsPanel}>
                  <div className={styles.segmentsHeader}>
                    <h3 className={styles.segmentsTitle}>Danh sách câu ({segments.length})</h3>
                    <div className={styles.miniStars} aria-label="Tiến độ sao">
                      {[1, 2, 3].map((idx) => (
                        <StarRatingSvg
                          key={idx}
                          filled={idx <= (hasAnyRecording ? 3 : 2)}
                          className={styles.miniStarSvg}
                        />
                      ))}
                    </div>
                  </div>
                  <ol className={styles.segmentList}>
                    {segments.map((seg, idx) => {
                      const active = idx === activeSegmentIdx;
                      const isRole = step === 'dub' && seg.role === dubRole;
                      return (
                        <li key={seg.id}>
                          <button
                            type="button"
                            className={`${styles.segmentBtn} ${active ? styles.segmentBtnActive : ''}`}
                            onClick={() => {
                              setActiveSegmentIdx(idx);
                              setActiveWordIdx(0);
                              setIsWaitingRepeat(step === 'repeat');
                            }}
                          >
                            <span className={styles.segTime}>{formatTimeSec(seg.start)}</span>
                            <span className={styles.segText} lang="en">
                              {seg.role ? `${seg.role}: ` : ''}
                              {seg.text}
                            </span>
                            {isRole ? <span className={styles.segRoleTag}>Vai bé</span> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
