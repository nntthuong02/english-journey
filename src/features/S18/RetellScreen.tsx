import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { useProfileStore } from '../../app/profileStore';
import { completeStudySession, resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { StorySceneSvg } from '../../assets/placeholder';
import { createAudioRecorder, player, type AudioRecorder } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Mascot,
  RecordButton,
  type AudioButtonState,
  type RecordButtonState,
} from '../../components';
import { getTopicById } from '../../content';
import { recordingsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi, resolveStory } from '../shared/storyHelpers';
import styles from './RetellScreen.module.css';

type RetellLevel = 'level1' | 'level2' | 'level3';

function parseRetellParams(raw: string | null): {
  level: RetellLevel;
  recordingPreset: boolean;
  praisePreset: boolean;
} {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'level2' || lower === 'l2') {
    return { level: 'level2', recordingPreset: false, praisePreset: false };
  }
  if (lower === 'level3' || lower === 'l3') {
    return { level: 'level3', recordingPreset: false, praisePreset: false };
  }
  if (lower === 'recording') {
    return { level: 'level1', recordingPreset: true, praisePreset: false };
  }
  if (lower === 'praise' || lower === 'parent-praise') {
    return { level: 'level2', recordingPreset: false, praisePreset: true };
  }
  return { level: 'level1', recordingPreset: false, praisePreset: false };
}

export function RetellScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const story = useMemo(() => resolveStory(id), [id]);
  const topic = useMemo(() => getTopicById(story.topic), [story.topic]);
  const hasPreviewState = searchParams.has('state');
  const preset = parseRetellParams(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const [level, setLevel] = useState<RetellLevel>(preset.level);
  const [recordState, setRecordState] = useState<RecordButtonState>(
    preset.recordingPreset ? 'recording' : preset.praisePreset ? 'has-recording' : 'idle',
  );
  const [showPraise, setShowPraise] = useState(preset.praisePreset);
  const [parentStars, setParentStars] = useState(preset.praisePreset ? 3 : 0);
  const [filledWords, setFilledWords] = useState<Record<number, string>>({});
  const [activeBlankIdx, setActiveBlankIdx] = useState<number>(0);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [savedRecordingId, setSavedRecordingId] = useState<string | null>(null);
  const [savingDone, setSavingDone] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const playbackTimerRef = useRef<number | null>(null);
  const sessionStartRef = useRef<string>(nowIso());

  useEffect(() => {
    setLevel(preset.level);
    setRecordState(
      preset.recordingPreset ? 'recording' : preset.praisePreset ? 'has-recording' : 'idle',
    );
    setShowPraise(preset.praisePreset);
    setParentStars(preset.praisePreset ? 3 : 0);
    setFilledWords({});
    setActiveBlankIdx(0);
    setMicMessage(null);
    setSavedRecordingId(null);
    sessionStartRef.current = nowIso();
  }, [preset.level, preset.praisePreset, preset.recordingPreset, story.id]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile || hasPreviewState) return;
      const existing = await recordingsRepo.listByRef(profile.id, 'retell', story.id);
      if (cancelled) return;
      if (existing[0]) {
        const nextUrl = URL.createObjectURL(existing[0].blob);
        setRecordedBlobUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setSavedRecordingId(existing[0].id);
        setRecordState('has-recording');
        if (existing[0].parentStars > 0) {
          setParentStars(existing[0].parentStars);
          setShowPraise(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hasPreviewState, hydrate, story.id]);

  useEffect(() => {
    return () => {
      player.stop();
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
      if (recordedBlobUrl) {
        URL.revokeObjectURL(recordedBlobUrl);
      }
    };
  }, [recordedBlobUrl]);

  const persistRetellRecording = async (blob: Blob, initialStars: number) => {
    const url = URL.createObjectURL(blob);
    setRecordedBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    if (activeProfile && !hasPreviewState) {
      const saved = await recordingsRepo.save({
        profileId: activeProfile.id,
        kind: 'retell',
        refId: story.id,
        blob,
        parentStars: initialStars,
      });
      setSavedRecordingId(saved.id);
    }
  };

  const handleRecordToggle = async () => {
    if (recordState === 'recording') {
      const starsToSave = parentStars === 0 ? 3 : parentStars;
      if (recorderRef.current) {
        try {
          const res = await recorderRef.current.stop();
          if (res.blob) {
            await persistRetellRecording(res.blob, starsToSave);
          }
        } catch {
          // Graceful fallback if recorder was in preview preset state
        }
      }
      setRecordState('has-recording');
      setShowPraise(true);
      if (parentStars === 0) setParentStars(3);
      setMicMessage('Đã lưu bản kể lại! Bé có thể nghe lại hoặc nhờ bố mẹ chấm sao khen nhé.');
      return;
    }

    if (recordState === 'has-recording') {
      setRecordState('playing');
      if (recordedBlobUrl) {
        const audio = new Audio(recordedBlobUrl);
        audio.onended = () => setRecordState('has-recording');
        audio.onerror = () => setRecordState('has-recording');
        void audio.play().catch(() => setRecordState('has-recording'));
      } else {
        playbackTimerRef.current = window.setTimeout(() => {
          setRecordState('has-recording');
        }, 900);
      }
      return;
    }

    if (recordState === 'playing') {
      setRecordState('has-recording');
      return;
    }

    const controller = createAudioRecorder();
    recorderRef.current = controller;
    const started = await controller.start({
      kind: 'retell',
      onAutoStop: (res) => {
        const starsToSave = parentStars === 0 ? 3 : parentStars;
        void persistRetellRecording(res.blob, starsToSave);
        setRecordState('has-recording');
        setShowPraise(true);
        if (parentStars === 0) setParentStars(3);
        setMicMessage('Đã lưu bản kể lại đủ 30 giây! Bố mẹ hãy chấm sao khen bé nhé.');
      },
    });
    if (!started.ok) {
      setMicMessage(
        'Chưa bật được micro trên thiết bị này. Bé vẫn có thể kể to thành tiếng và bấm Chấm sao nhé!',
      );
      setShowPraise(true);
      return;
    }
    setMicMessage(null);
    setRecordState('recording');
  };

  const handleSpeakText = (key: string, text: string) => {
    void player.play(key, {
      kind: 'sentence',
      lang: 'en-US',
      rate: preferredVoiceRate,
      text,
    });
  };

  const handleSelectParentStars = (starNum: number) => {
    setParentStars(starNum);
    if (savedRecordingId && !hasPreviewState) {
      void recordingsRepo.setParentStars(savedRecordingId, starNum);
    }
  };

  const handleCompleteStory = async () => {
    if (savingDone) return;
    setSavingDone(true);
    try {
      const earnedStars = Math.max(1, parentStars || 2);
      if (activeProfile && !hasPreviewState) {
        const result = await completeStudySession({
          profileId: activeProfile.id,
          type: 'story',
          topicId: story.topic,
          startedAt: sessionStartRef.current,
          items: [{ correct: true, attempts: 1 }],
          starsOverride: earnedStars,
          grantSticker: true,
        });
        navigate(
          `/practice/${story.id}/done?topic=${encodeURIComponent(story.topic)}&stars=${result.stars}${
            result.isNewSticker ? '&sticker=1' : '&state=star'
          }`,
        );
        return;
      }
      navigate(
        `/practice/${story.id}/done?topic=${encodeURIComponent(story.topic)}&stars=${earnedStars}`,
      );
    } finally {
      setSavingDone(false);
    }
  };

  const levelProgress = level === 'level1' ? 1 : level === 'level2' ? 2 : 3;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={story.title}
          subtitle={`Kể lại truyện · ${topic?.titleVi ?? story.topic.toUpperCase()}`}
          progressValue={levelProgress}
          progressMax={3}
          progressLabel="Cấp độ kể lại"
          audioState={guideState}
          onBack={() => navigate(`/story/${story.id}/mind-map`)}
          onAudioGuide={() =>
            playGuideVi(
              `s18_${story.id}`,
              'Bé nhìn 4 tranh theo thứ tự, chọn cấp độ gợi ý rồi chạm nút micro để kể lại câu chuyện bằng tiếng Anh nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại Mind Map ${story.title}`}
        />

        <section className={styles.cardShell} aria-label="Kể lại câu chuyện">
          <div className={styles.topBar}>
            <div className={styles.levelTabs} role="tablist" aria-label="Cấp độ kể lại">
              {(
                [
                  ['level1', 'Cấp 1 · Câu gợi ý'],
                  ['level2', 'Cấp 2 · Từ khoá'],
                  ['level3', 'Cấp 3 · Chỉ tranh'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={level === key}
                  className={`${styles.levelTab} ${level === key ? styles.levelTabActive : ''}`}
                  onClick={() => setLevel(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.praiseToggleBtn}
              onClick={() => {
                setShowPraise((prev) => !prev);
                if (parentStars === 0) setParentStars(3);
              }}
            >
              {showPraise ? 'Ẩn thẻ khen' : 'Phụ huynh khen'}
            </button>
          </div>

          {/* 4-scene visual strip */}
          <div className={styles.sceneStrip} aria-label="4 tranh gợi ý thứ tự truyện">
            {story.pages.map((page) => (
              <div key={page.n} className={styles.sceneCard}>
                <span className={styles.sceneNum}>{page.n}</span>
                <StorySceneSvg
                  storyId={story.id}
                  topicId={story.topic}
                  pageNumber={page.n}
                  pageText={page.text}
                  title={story.title}
                  className={styles.sceneSvg}
                />
              </div>
            ))}
          </div>

          <div className={styles.workGrid}>
            <div className={styles.promptColumn}>
              {level === 'level1' ? (
                <div className={styles.promptCard}>
                  <h2 className={styles.sectionLabel}>Điền từ gợi ý vào câu để kể:</h2>
                  <ol className={styles.sentenceList}>
                    {story.retell.level1.map((tpl, idx) => {
                      const chosen = filledWords[idx];
                      const rendered = chosen ? tpl.replace('___', chosen) : tpl;
                      return (
                        <li key={tpl} className={styles.sentenceItem}>
                          <button
                            type="button"
                            className={`${styles.sentenceBtn} ${activeBlankIdx === idx ? styles.sentenceActive : ''}`}
                            onClick={() => {
                              setActiveBlankIdx(idx);
                              handleSpeakText(`retell_l1_${idx}`, rendered.replace('___', ''));
                            }}
                          >
                            <span className={styles.sentenceText} lang="en">
                              {tpl.split('___').map((part, pIdx, arr) => (
                                <span key={pIdx}>
                                  {part}
                                  {pIdx < arr.length - 1 ? (
                                    <span className={styles.blankPill}>{chosen ?? '___'}</span>
                                  ) : null}
                                </span>
                              ))}
                            </span>
                          </button>
                          <AudioButton
                            mode="normal"
                            state="idle"
                            onClick={() =>
                              handleSpeakText(`retell_l1_btn_${idx}`, rendered.replace('___', ''))
                            }
                            ariaLabel={`Nghe câu mẫu ${idx + 1}`}
                          />
                        </li>
                      );
                    })}
                  </ol>
                  <div className={styles.keywordTray} aria-label="Từ khoá điền vào chỗ trống">
                    {story.retell.level2.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        className={styles.keywordChip}
                        onClick={() => {
                          setFilledWords((prev) => ({ ...prev, [activeBlankIdx]: kw }));
                          handleSpeakText(`retell_kw_${kw}`, kw);
                        }}
                        lang="en"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {level === 'level2' ? (
                <div className={styles.promptCard}>
                  <h2 className={styles.sectionLabel}>Nhìn tranh & dùng các từ khoá sau để kể:</h2>
                  <div className={styles.level2Grid}>
                    {story.retell.level2.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        className={styles.level2WordCard}
                        onClick={() => handleSpeakText(`retell_l2_${kw}`, kw)}
                        lang="en"
                      >
                        <span>{kw}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {level === 'level3' ? (
                <div className={`${styles.promptCard} ${styles.level3Card}`}>
                  <Mascot pose="hint" size="sm" />
                  <div>
                    <h2 className={styles.level3Title} lang="en">
                      Tell the story in your own words!
                    </h2>
                    <p className={styles.level3Sub}>
                      Cấp 3 chỉ xem 4 bức tranh ở trên — bé hãy tự tin kể lại bằng tiếng Anh nhé!
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className={styles.recordColumn}>
              <div className={styles.recordBox}>
                <RecordButton state={recordState} onClick={() => void handleRecordToggle()} />
                <div className={styles.recordInfo}>
                  <strong className={styles.recordTitle}>
                    {recordState === 'recording'
                      ? 'Đang ghi âm giọng kể...'
                      : recordState === 'has-recording'
                        ? 'Đã ghi xong! Chạm để nghe lại'
                        : recordState === 'playing'
                          ? 'Đang phát lại bản kể của bé'
                          : 'Chạm micro để bắt đầu kể'}
                  </strong>
                  <span className={styles.recordHint}>
                    {recordState === 'recording'
                      ? 'Nói chậm rãi từng tranh một, xong chạm lại để dừng.'
                      : 'Bé có thể ghi lại nhiều lần nếu muốn.'}
                  </span>
                </div>
              </div>

              {micMessage ? <FeedbackToast variant="hint" message={micMessage} /> : null}

              {showPraise ? (
                <div className={styles.praiseCard} role="region" aria-label="Phụ huynh khen ngợi">
                  <Mascot pose="cheer" size="sm" />
                  <div className={styles.praiseBody}>
                    <span className={styles.praiseTag}>Phụ huynh khen bé</span>
                    <div className={styles.starsPicker} role="group" aria-label="Chọn số sao khen">
                      {[1, 2, 3].map((starNum) => {
                        const active = starNum <= parentStars;
                        return (
                          <button
                            key={starNum}
                            type="button"
                            className={`${styles.starBtn} ${active ? styles.starBtnActive : ''}`}
                            onClick={() => handleSelectParentStars(starNum)}
                            aria-label={`${starNum} sao`}
                            aria-pressed={active}
                          >
                            <img
                              src={assetUrl('/img/ui/star.png')}
                              alt=""
                              className={styles.starImg}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                    <p className={styles.praiseNote}>
                      {parentStars > 0
                        ? `Tuyệt vời! Bố mẹ tặng bé ${parentStars}/3 sao vì đã tự tin kể chuyện!`
                        : 'Bố mẹ chạm chọn 1–3 sao để động viên bé nhé.'}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className={styles.ctaRow}>
                <Button
                  variant="primary"
                  disabled={savingDone}
                  onClick={() => void handleCompleteStory()}
                >
                  Hoàn thành truyện
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
