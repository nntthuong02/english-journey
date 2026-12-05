import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import {
  completeStudySession,
  recordWordSrsFlashcard,
  resolveProfileVoiceRate,
} from '../../app/studySessionHelpers';
import { createAudioRecorder, player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Flashcard,
  RecordButton,
  RewardModal,
  type AudioButtonState,
  type FlashcardSide,
  type RecordButtonState,
} from '../../components';
import { getTopicById, getWordsByTopic, loadTopics } from '../../content';
import { recordingsRepo } from '../../db';
import { LessonHeader } from '../shared/LessonHeader';
import styles from './FlashcardScreen.module.css';

export type FlashcardViewStage = 'front' | 'back' | 'slow' | 'recording' | 'playback' | 'done';

export const FLASHCARD_VI_HINT_STORAGE_KEY = 'kiddo_flashcard_vi_hint';

function readFlashcardViHintSetting(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return true;
    }
    const raw = window.localStorage.getItem(FLASHCARD_VI_HINT_STORAGE_KEY);
    if (raw === '0' || raw === 'false') {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

function writeFlashcardViHintSetting(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(FLASHCARD_VI_HINT_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const VALID_STAGES = new Set<FlashcardViewStage>([
  'front',
  'back',
  'slow',
  'recording',
  'playback',
  'done',
]);

function parseStageParam(raw: string | null): FlashcardViewStage | null {
  if (!raw) return null;
  const normalized = raw.toLowerCase() as FlashcardViewStage;
  return VALID_STAGES.has(normalized) ? normalized : null;
}

export function FlashcardScreen() {
  const { topicId = 't05' } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const topics = useMemo(() => loadTopics(), []);
  const topic = useMemo(() => getTopicById(topicId) ?? topics[0], [topicId, topics]);
  const deckWords = useMemo(() => (topic ? getWordsByTopic(topic.id) : []), [topic]);

  const hasPreviewState = searchParams.has('state');
  const paramStage = parseStageParam(searchParams.get('state'));
  const wordParam = searchParams.get('word');
  const initialIndex = useMemo(() => {
    if (wordParam) {
      const idx = deckWords.findIndex((w) => w.id === wordParam || w.word === wordParam);
      if (idx >= 0) return idx;
    }
    return 0;
  }, [deckWords, wordParam]);

  const [cardIndex, setCardIndex] = useState(initialIndex);
  const [stage, setStage] = useState<FlashcardViewStage>(paramStage ?? 'front');
  const [showViHint, setShowViHint] = useState<boolean>(() => readFlashcardViHintSetting());
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [normalAudioState, setNormalAudioState] = useState<AudioButtonState>('idle');
  const [slowAudioState, setSlowAudioState] = useState<AudioButtonState>('idle');
  const [recordState, setRecordState] = useState<RecordButtonState>('idle');
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const recorderRef = useRef<ReturnType<typeof createAudioRecorder> | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlRef = useRef<string | null>(null);
  const sessionStartedAtRef = useRef<string>(new Date().toISOString());
  const introducedWordsRef = useRef<Set<string>>(new Set());
  const sessionSavedRef = useRef<boolean>(false);

  const currentWord = deckWords[cardIndex] ?? deckWords[0];
  const isDone = stage === 'done';
  const cardSide: FlashcardSide = stage === 'front' ? 'front' : 'back';
  const activeTopicId = topic?.id ?? topicId;
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setCardIndex(initialIndex);
    sessionStartedAtRef.current = new Date().toISOString();
    introducedWordsRef.current.clear();
    sessionSavedRef.current = false;
  }, [initialIndex, topic?.id, activeProfile?.id]);

  useEffect(() => {
    if (paramStage) {
      setStage(paramStage);
      setSlowAudioState(paramStage === 'slow' ? 'playing' : 'idle');
      setRecordState(
        paramStage === 'recording'
          ? 'recording'
          : paramStage === 'playback'
            ? 'has-recording'
            : 'idle',
      );
    } else {
      setStage('front');
      setSlowAudioState('idle');
      setRecordState('idle');
    }
  }, [paramStage, topic?.id]);

  // Load any previously saved recording for the active word from Dexie
  useEffect(() => {
    let cancelled = false;
    if (hasPreviewState || !activeProfile || !currentWord) {
      return () => {
        cancelled = true;
      };
    }

    void (async () => {
      const existing = await recordingsRepo.listByRef(activeProfile.id, 'card', currentWord.id);
      if (cancelled) return;
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
      if (existing.length > 0 && existing[0].blob) {
        const url = URL.createObjectURL(existing[0].blob);
        recordedUrlRef.current = url;
        setRecordedUrl(url);
        setRecordState('has-recording');
      } else {
        setRecordedUrl(null);
        setRecordState('idle');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeProfile, currentWord, hasPreviewState]);

  useEffect(() => {
    return () => {
      player.stop();
      recorderRef.current?.dispose();
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
      }
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
    };
  }, []);

  const handleAudioGuide = () => {
    if (guideState === 'playing') {
      player.stop();
      setGuideState('idle');
      return;
    }
    const text = isDone
      ? 'Tuyệt vời! Bé đã xem hết bộ thẻ rồi. Bấm Luyện tập để sang bài tiếp theo nhé.'
      : stage === 'front'
        ? 'Chạm vào thẻ để lật và nghe phát âm từ mới nhé.'
        : 'Bấm loa để nghe lại, bấm rùa để nghe chậm, hoặc bấm micro để đọc theo nhé.';
    setGuideState('playing');
    void player
      .play(`s03_guide_${stage}`, {
        kind: 'vi',
        lang: 'vi-VN',
        text,
        onEnd: () => setGuideState('idle'),
        onError: () => setGuideState('idle'),
      })
      .then((res) => {
        if (!res.ok) setGuideState('idle');
      });
  };

  const markCurrentWordSeen = () => {
    if (hasPreviewState || !activeProfile || !currentWord) return;
    if (introducedWordsRef.current.has(currentWord.id)) return;
    introducedWordsRef.current.add(currentWord.id);
    void recordWordSrsFlashcard(activeProfile.id, currentWord.id, new Date());
  };

  const playWord = (rateMode: 'normal' | 'slow') => {
    if (!currentWord) return;
    const effectiveRate = rateMode === 'slow' ? 'slow' : preferredVoiceRate;
    if (rateMode === 'slow') {
      setSlowAudioState('playing');
      setNormalAudioState('idle');
      if (stage === 'front' || stage === 'back') {
        setStage('slow');
      }
    } else {
      setNormalAudioState('playing');
      setSlowAudioState('idle');
    }

    const audioId = effectiveRate === 'slow' ? currentWord.audio.slow : currentWord.audio.normal;
    void player
      .play(audioId, {
        kind: 'word',
        lang: 'en-US',
        rate: effectiveRate,
        text: currentWord.word,
        onEnd: () => {
          setNormalAudioState('idle');
          setSlowAudioState('idle');
        },
        onError: () => {
          setNormalAudioState('idle');
          setSlowAudioState('idle');
        },
      })
      .then((res) => {
        if (!res.ok) {
          setNormalAudioState('idle');
          setSlowAudioState('idle');
        }
      });
  };

  const handleFlip = (nextSide: FlashcardSide) => {
    setMicNotice(null);
    if (nextSide === 'back') {
      setStage('back');
      markCurrentWordSeen();
      playWord('normal');
    } else {
      setStage('front');
    }
  };

  const persistRecordingBlob = async (blob: Blob, wordId: string) => {
    const url = URL.createObjectURL(blob);
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
    }
    recordedUrlRef.current = url;
    setRecordedUrl(url);

    if (activeProfile && !hasPreviewState) {
      await recordingsRepo.save({
        profileId: activeProfile.id,
        kind: 'card',
        refId: wordId,
        blob,
      });
    }
  };

  const handleToggleRecord = async () => {
    setMicNotice(null);

    if (recordState === 'recording') {
      if (recorderRef.current && recorderRef.current.getStatus() === 'recording') {
        try {
          const result = await recorderRef.current.stop();
          if (currentWord) {
            await persistRecordingBlob(result.blob, currentWord.id);
          }
        } catch {
          // Graceful fallback to playback view
        }
      }
      setRecordState('has-recording');
      setStage('playback');
      return;
    }

    if (recordState === 'has-recording' || recordState === 'playing') {
      if (recordedUrl && typeof Audio !== 'undefined') {
        try {
          const audio = new Audio(recordedUrl);
          playbackAudioRef.current = audio;
          setRecordState('playing');
          audio.onended = () => setRecordState('has-recording');
          audio.onerror = () => setRecordState('has-recording');
          await audio.play();
          return;
        } catch {
          setRecordState('has-recording');
        }
      }
      playWord('normal');
      return;
    }

    if (!recorderRef.current) {
      recorderRef.current = createAudioRecorder();
    }
    const targetWordId = currentWord?.id;
    const startRes = await recorderRef.current.start({
      kind: 'card',
      onAutoStop: (result) => {
        if (targetWordId) {
          void persistRecordingBlob(result.blob, targetWordId);
        }
        setRecordState('has-recording');
        setStage('playback');
      },
    });
    if (!startRes.ok) {
      setMicNotice(
        `${startRes.error.messageVi} Bé vẫn có thể nghe mẫu và bấm Next để học tiếp nhé.`,
      );
      setRecordState('idle');
      return;
    }
    setRecordState('recording');
    setStage('recording');
  };

  const handleNextCard = () => {
    player.stop();
    markCurrentWordSeen();
    setMicNotice(null);
    setNormalAudioState('idle');
    setSlowAudioState('idle');
    setRecordState('idle');

    if (cardIndex + 1 < deckWords.length) {
      setCardIndex((prev) => prev + 1);
      setStage('front');
    } else {
      setStage('done');
      void player.play('great_job', {
        kind: 'word',
        lang: 'en-US',
        rate: 'normal',
        text: 'Great job!',
      });
      if (activeProfile && !hasPreviewState && !sessionSavedRef.current) {
        sessionSavedRef.current = true;
        void completeStudySession({
          profileId: activeProfile.id,
          type: 'flashcard',
          topicId: activeTopicId,
          startedAt: sessionStartedAtRef.current,
          items: deckWords.map((w) => ({
            wordId: w.id,
            level: 'L1',
            correct: true,
          })),
          starsOverride: 1,
          grantSticker: false,
        });
      }
    }
  };

  const handlePrevCard = () => {
    if (cardIndex <= 0) return;
    player.stop();
    setMicNotice(null);
    setRecordState('idle');
    setCardIndex((prev) => prev - 1);
    setStage('front');
  };

  const handleToggleViHint = () => {
    setShowViHint((prev) => {
      const next = !prev;
      writeFlashcardViHintSetting(next);
      return next;
    });
  };

  const handleReplayDeck = () => {
    sessionStartedAtRef.current = new Date().toISOString();
    sessionSavedRef.current = false;
    setCardIndex(0);
    setStage('front');
    setRecordState('idle');
    setMicNotice(null);
  };

  const stageCopy: Record<Exclude<FlashcardViewStage, 'done'>, { en: string; vi: string }> = {
    front: {
      en: 'Tap the card to flip',
      vi: 'Chạm thẻ để lật và xem từ',
    },
    back: {
      en: 'Say the word',
      vi: 'Đọc từ này nhé',
    },
    slow: {
      en: 'Listen slowly',
      vi: 'Nghe từ thật chậm',
    },
    recording: {
      en: 'Record your voice',
      vi: 'Ghi âm giọng của bé',
    },
    playback: {
      en: 'Listen and compare',
      vi: 'Nghe và so sánh',
    },
  };

  const totalCards = Math.max(1, deckWords.length);
  const progressValue = isDone ? totalCards : Math.min(totalCards, cardIndex + 1);

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={topic?.title ?? 'School things'}
          subtitle={topic?.titleVi ?? 'Đồ dùng học tập'}
          progressValue={progressValue}
          progressMax={totalCards}
          progressLabel={`Thẻ ${progressValue} trên ${totalCards}`}
          audioState={guideState}
          onBack={() => navigate(`/topic/${activeTopicId}`)}
          onAudioGuide={handleAudioGuide}
          backAriaLabel={`Quay lại đảo ${topic?.title ?? activeTopicId}`}
          extraRight={
            <button
              type="button"
              role="switch"
              aria-checked={showViHint}
              className={`${styles.hintSwitch} ${showViHint ? styles.hintSwitchOn : ''}`.trim()}
              onClick={handleToggleViHint}
            >
              <span className={styles.hintSwitchLabel}>Gợi ý tiếng Việt</span>
              <span className={styles.hintSwitchTrack} aria-hidden="true">
                <span className={styles.hintSwitchThumb} />
              </span>
            </button>
          }
        />

        <section className={styles.cardShell} aria-label="Khu vực học flashcard">
          {isDone || !currentWord ? (
            <div className={styles.doneLayout}>
              <div className={styles.doneHeading}>
                <h2 className={styles.headingXl} lang="en">
                  Great job!
                </h2>
                <p className={styles.subText}>Bé đã xem hết bộ thẻ!</p>
              </div>

              <div className={styles.doneBody}>
                <RewardModal
                  variant="star"
                  inline
                  title="You earned a star!"
                  buttonLabel="Continue"
                  onContinue={handleReplayDeck}
                  className={styles.doneRewardCard}
                />
                <div className={styles.doneActionSide}>
                  <Button
                    variant="primary"
                    onClick={() =>
                      navigate(
                        `/practice/${activeTopicId}-listen?topic=${encodeURIComponent(activeTopicId)}&level=L1`,
                      )
                    }
                  >
                    Practice
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.activeLayout}>
              <div className={styles.cardColumn}>
                <Flashcard
                  word={currentWord.word}
                  ipa={currentWord.ipa}
                  meaningVi={currentWord.vi}
                  exampleEn={currentWord.example.en}
                  imageSrc={getWordImageSrc(currentWord)}
                  side={cardSide}
                  showBackImage
                  onFlip={handleFlip}
                  className={styles.flashcard}
                />

                <div className={styles.deckPager}>
                  <button
                    type="button"
                    className={styles.pagerBtn}
                    onClick={handlePrevCard}
                    disabled={cardIndex === 0}
                    aria-label="Thẻ trước"
                  >
                    ←
                  </button>
                  <span className={styles.pagerText}>
                    {cardIndex + 1} / {totalCards}
                  </span>
                  <button
                    type="button"
                    className={styles.pagerBtn}
                    onClick={handleNextCard}
                    aria-label="Thẻ tiếp theo"
                  >
                    →
                  </button>
                </div>
              </div>

              <div className={styles.sidePanel}>
                {showViHint ? (
                  <div className={styles.hintBlock} data-testid="flashcard-vi-hint">
                    <p className={styles.hintMeaningVi} lang="vi">
                      {currentWord.vi}
                    </p>
                    <div className={styles.hintWordEnSlot}>
                      {stage !== 'front' ? (
                        <p className={styles.hintWordEn} lang="en">
                          {currentWord.word}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className={styles.promptGroup}>
                  <h2 className={styles.panelTitle} lang="en">
                    {stageCopy[stage].en}
                  </h2>
                  <p className={styles.panelSubtitle}>{stageCopy[stage].vi}</p>
                </div>

                {stage !== 'front' ? (
                  <>
                    <div className={styles.controlsRow}>
                      <AudioButton
                        mode="normal"
                        state={normalAudioState}
                        size="lg"
                        onClick={() => playWord('normal')}
                        ariaLabel={`Nghe phát âm từ ${currentWord.word}`}
                      />
                      <AudioButton
                        mode="slow"
                        state={slowAudioState}
                        size="lg"
                        onClick={() => playWord('slow')}
                        ariaLabel={`Nghe chậm từ ${currentWord.word}`}
                      />
                      <RecordButton state={recordState} onClick={() => void handleToggleRecord()} />
                    </div>

                    {!showViHint ? (
                      <p className={styles.wordReminder} lang="en">
                        {currentWord.word}
                      </p>
                    ) : null}
                  </>
                ) : null}

                {micNotice ? (
                  <FeedbackToast variant="hint" message={micNotice} className={styles.micToast} />
                ) : null}

                <div className={styles.ctaWrap}>
                  {stage === 'front' ? (
                    <Button variant="primary" onClick={() => handleFlip('back')}>
                      Flip card
                    </Button>
                  ) : stage === 'recording' ? (
                    <Button variant="primary" onClick={() => void handleToggleRecord()}>
                      Stop
                    </Button>
                  ) : (
                    <Button variant="primary" onClick={handleNextCard}>
                      {stage === 'playback' ? 'Next card' : 'Next'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
