import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import {
  completeStudySession,
  recordWordSrsPractice,
  resolveProfileVoiceRate,
} from '../../app/studySessionHelpers';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  LetterTile,
  PictureCard,
  VirtualKeyboard,
  WordImage,
  type AudioButtonState,
  type LetterTileState,
  type PictureCardState,
} from '../../components';
import { getTopicById, getWordsByTopic, loadTopics, loadWords } from '../../content';
import type { Word } from '../../content/types';
import { progressRepo } from '../../db';
import type { SessionItemRecord, WordProgressRecord } from '../../db/types';
import {
  buildPracticeSession,
  checkExerciseAnswer,
  generateExerciseForLevel,
  generateL1,
  pickLevelForWord,
} from '../../practice';
import type {
  L1ListenPickExercise,
  L2MissingOneExercise,
  L3MissingVowelsOrTwoExercise,
  L4ScrambleExercise,
  L7ListenTypeExercise,
} from '../../practice/types';
import { selectDueReviews } from '../../srs';
import { LessonHeader } from '../shared/LessonHeader';
import { buildPracticeTypeUrl, PRACTICE_TYPE_OPTIONS } from '../shared/practiceTypes';
import styles from './PracticeScreen.module.css';

type S04Level = 'L1' | 'L2' | 'L3' | 'L4' | 'L7';
type S04ViewState = 'default' | 'correct' | 'wrong' | 'retry';

type S04Exercise =
  | L1ListenPickExercise
  | L2MissingOneExercise
  | L3MissingVowelsOrTwoExercise
  | L4ScrambleExercise
  | L7ListenTypeExercise;

const LEVEL_META: Record<S04Level, { headerTitle: string; promptEn: string; promptVi: string }> = {
  L1: {
    headerTitle: 'L1 · Listen and pick',
    promptEn: 'Listen and pick',
    promptVi: 'Nghe rồi chọn hình đúng',
  },
  L2: {
    headerTitle: 'L2 · Fill one letter',
    promptEn: 'Fill one letter',
    promptVi: 'Điền một chữ còn thiếu',
  },
  L3: {
    headerTitle: 'L3 · Find the vowels',
    promptEn: 'Find the vowels',
    promptVi: 'Điền các nguyên âm còn thiếu',
  },
  L4: {
    headerTitle: 'L4 · Put letters in order',
    promptEn: 'Put letters in order',
    promptVi: 'Xếp chữ thành từ đúng',
  },
  L7: {
    headerTitle: 'L7 · Listen and type',
    promptEn: 'Listen and type',
    promptVi: 'Nghe rồi viết cả từ',
  },
};

function parseLevel(levelParam: string | null, sessionId: string): S04Level {
  const raw = (levelParam ?? '').toUpperCase();
  if (raw === 'L1' || raw === 'L2' || raw === 'L3' || raw === 'L4' || raw === 'L7') {
    return raw;
  }
  const lower = sessionId.toLowerCase();
  if (lower.includes('vowels') || lower.includes('l3')) return 'L3';
  if (lower.includes('scramble') || lower.includes('l4')) return 'L4';
  if (lower.includes('type') || lower.includes('l7')) return 'L7';
  if (lower.includes('fill') || lower.includes('l2')) return 'L2';
  return 'L1';
}

function parseTopicId(topicParam: string | null, sessionId: string): string {
  if (topicParam?.trim()) return topicParam.trim();
  const match = sessionId.match(/^(t\d{2})/i);
  return match ? match[1].toLowerCase() : 't05';
}

function parseViewState(raw: string | null): S04ViewState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'correct' || lower === 'wrong' || lower === 'retry') {
    return lower;
  }
  return 'default';
}

interface S04SessionItem {
  word: Word;
  level: S04Level;
  exercise: S04Exercise;
  source: 'topic' | 'review';
}

function toS04Exercise(
  level: S04Level,
  target: Word,
  allWords: readonly Word[],
  seed: string,
  letterErrors?: Readonly<Record<string, number>>,
): S04Exercise {
  if (level === 'L1') {
    return generateL1(target, allWords, seed, 3);
  }
  const ex = generateExerciseForLevel(level, target, {
    pool: allWords,
    seed,
    letterErrors,
  });
  return ex as S04Exercise;
}

export function PracticeScreen() {
  const { sessionId = 't05-listen' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const level = parseLevel(searchParams.get('level'), sessionId);
  const explicitTopicParam = searchParams.get('topic')?.trim() || null;
  const resolvedTopicId = parseTopicId(explicitTopicParam, sessionId);
  const isReviewMode = searchParams.get('mode') === 'review';
  const hasPreviewState = searchParams.has('state');
  const paramState = parseViewState(searchParams.get('state'));

  const topics = useMemo(() => loadTopics(), []);
  const allWords = useMemo(() => loadWords(), []);
  const wordById = useMemo(() => new Map(allWords.map((w) => [w.id, w])), [allWords]);
  const topic = useMemo(
    () => getTopicById(resolvedTopicId) ?? topics[0],
    [resolvedTopicId, topics],
  );
  const topicWords = useMemo(() => {
    const words = topic ? getWordsByTopic(topic.id) : allWords.slice(0, 6);
    const withImages = words.filter((w) => w.image.kind !== 'none' && w.image.file !== null);
    const pool = level === 'L1' && withImages.length >= 3 ? withImages : words;
    return pool.slice(0, 6);
  }, [topic, allWords, level]);

  const [sessionProgress, setSessionProgress] = useState<WordProgressRecord[]>([]);
  const [progressLoaded, setProgressLoaded] = useState(false);

  const [itemIndex, setItemIndex] = useState(0);
  const [viewState, setViewState] = useState<S04ViewState>(paramState);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [pickedTileIds, setPickedTileIds] = useState<Array<string | null>>([]);
  const [typedLetters, setTypedLetters] = useState<string[]>([]);
  const [guideAudioState, setGuideAudioState] = useState<AudioButtonState>('idle');
  const [promptAudioState, setPromptAudioState] = useState<AudioButtonState>('idle');

  const sessionStartedAtRef = useRef<string>(new Date().toISOString());
  const checkedIndicesRef = useRef<Set<number>>(new Set());
  const sessionItemsRef = useRef<SessionItemRecord[]>([]);

  useEffect(() => {
    let cancelled = false;
    setProgressLoaded(false);
    checkedIndicesRef.current.clear();
    sessionItemsRef.current = [];
    sessionStartedAtRef.current = new Date().toISOString();

    void (async () => {
      const profile = await hydrate();
      if (cancelled) return;
      if (!profile || hasPreviewState) {
        setSessionProgress([]);
        setProgressLoaded(true);
        return;
      }
      const list = await progressRepo.listByProfile(profile.id);
      if (!cancelled) {
        setSessionProgress(list);
        setProgressLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrate, sessionId, level, resolvedTopicId, isReviewMode, hasPreviewState]);

  const sessionEntries = useMemo<S04SessionItem[]>(() => {
    const progressByWordId = new Map(sessionProgress.map((r) => [r.wordId, r]));

    if (isReviewMode && !hasPreviewState && progressLoaded && sessionProgress.length > 0) {
      const scopedProgress = explicitTopicParam
        ? sessionProgress.filter((rec) => wordById.get(rec.wordId)?.topic === explicitTopicParam)
        : sessionProgress;

      const built = buildPracticeSession({
        mode: 'review',
        topicId: explicitTopicParam ?? undefined,
        allWords,
        progressRecords: scopedProgress,
        today: new Date(),
        seed: sessionId,
        allowedLevelsOverride: ['L1', 'L2', 'L3', 'L4', 'L7'],
      });

      if (!built.isEmpty) {
        return built.entries
          .map((entry) => {
            const word = wordById.get(entry.wordIds[0] ?? '');
            if (!word) return null;
            const entryLevel = entry.level as S04Level;
            return {
              word,
              level: entryLevel,
              exercise: entry.exercise as S04Exercise,
              source: entry.source,
            };
          })
          .filter((item): item is S04SessionItem => item !== null);
      }
    }

    const baseTopicItems: S04SessionItem[] = topicWords.map((word, idx) => {
      const rec = progressByWordId.get(word.id);
      return {
        word,
        level,
        exercise: toS04Exercise(
          level,
          word,
          allWords,
          `${sessionId}_${level}_${idx}`,
          rec?.letterErrors,
        ),
        source: 'topic',
      };
    });

    if (!isReviewMode && !hasPreviewState && progressLoaded && sessionProgress.length > 0) {
      const topicWordIds = new Set(topicWords.map((w) => w.id));
      const dueOutside = selectDueReviews(
        sessionProgress.filter((rec) => !topicWordIds.has(rec.wordId)),
        new Date(),
        5,
      );
      dueOutside.forEach((rec, idx) => {
        const word = wordById.get(rec.wordId);
        if (!word) return;
        const pickedLevel = pickLevelForWord(word, rec, `${sessionId}_due_${idx}`, [
          'L1',
          'L2',
          'L3',
          'L4',
          'L7',
        ]) as S04Level;
        baseTopicItems.push({
          word,
          level: pickedLevel,
          exercise: toS04Exercise(
            pickedLevel,
            word,
            allWords,
            `${sessionId}_due_${pickedLevel}_${idx}`,
            rec.letterErrors,
          ),
          source: 'review',
        });
      });
    }

    return baseTopicItems;
  }, [
    allWords,
    explicitTopicParam,
    hasPreviewState,
    isReviewMode,
    level,
    progressLoaded,
    sessionId,
    sessionProgress,
    topicWords,
    wordById,
  ]);

  const currentItem = sessionEntries[itemIndex] ?? sessionEntries[0];
  const currentWord = currentItem?.word ?? allWords[0];
  const activeEntryLevel: S04Level = currentItem?.level ?? level;
  const exercise = currentItem?.exercise ?? toS04Exercise(level, currentWord, allWords, sessionId);
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  // Sync URL ?state= and reset answers cleanly when exercise changes
  useEffect(() => {
    setViewState(paramState);

    if (exercise.kind === 'L1') {
      if (paramState === 'correct') {
        setSelectedOption(exercise.answerIndex);
      } else if (paramState === 'wrong') {
        setSelectedOption((exercise.answerIndex + 1) % exercise.options.length);
      } else {
        setSelectedOption(null);
      }
      setPickedTileIds([]);
      setTypedLetters([]);
      return;
    }

    if (exercise.kind === 'L2' || exercise.kind === 'L3') {
      const count = exercise.expectedLetters.length;
      if (paramState === 'correct') {
        const usedIds = new Set<string>();
        const ids = exercise.expectedLetters.map((expected) => {
          const match = exercise.choices.find(
            (tile) => tile.char.toLowerCase() === expected.toLowerCase() && !usedIds.has(tile.id),
          );
          if (match) usedIds.add(match.id);
          return match?.id ?? null;
        });
        setPickedTileIds(ids);
      } else if (paramState === 'wrong') {
        const wrongTile = exercise.choices.find(
          (tile) => tile.char.toLowerCase() !== exercise.expectedLetters[0]?.toLowerCase(),
        );
        setPickedTileIds(
          Array.from({ length: count }, (_, idx) => (idx === 0 ? (wrongTile?.id ?? null) : null)),
        );
      } else {
        setPickedTileIds(Array.from({ length: count }, () => null));
      }
      setSelectedOption(null);
      setTypedLetters([]);
      return;
    }

    if (exercise.kind === 'L4') {
      if (paramState === 'correct') {
        const usedIds = new Set<string>();
        const ids = exercise.expectedLetters.map((expected) => {
          const match = exercise.tiles.find(
            (tile) => tile.char.toLowerCase() === expected.toLowerCase() && !usedIds.has(tile.id),
          );
          if (match) usedIds.add(match.id);
          return match?.id ?? null;
        });
        setPickedTileIds(ids);
      } else if (paramState === 'wrong') {
        setPickedTileIds(exercise.tiles.map((t) => t.id));
      } else {
        setPickedTileIds(Array.from({ length: exercise.expectedLetters.length }, () => null));
      }
      setSelectedOption(null);
      setTypedLetters([]);
      return;
    }

    // L7
    if (paramState === 'correct') {
      setTypedLetters(exercise.expectedLetters.slice());
    } else if (paramState === 'wrong') {
      const first = exercise.expectedLetters[0] ?? 'a';
      const wrongChar =
        exercise.keyboardKeys.find((k) => k.toLowerCase() !== first.toLowerCase()) ?? 'z';
      setTypedLetters([first, wrongChar]);
    } else {
      setTypedLetters([]);
    }
    setSelectedOption(null);
    setPickedTileIds([]);
  }, [exercise, paramState]);

  useEffect(() => {
    setItemIndex(0);
  }, [level, resolvedTopicId]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const playPromptWord = useCallback(() => {
    if (!currentWord) return;
    const audioId =
      preferredVoiceRate === 'slow' ? currentWord.audio.slow : currentWord.audio.normal;
    setPromptAudioState('playing');
    void player
      .play(audioId, {
        kind: 'word',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: currentWord.word,
        onEnd: () => setPromptAudioState('idle'),
        onError: () => setPromptAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setPromptAudioState('idle');
      });
  }, [currentWord, preferredVoiceRate]);

  const handleAudioGuide = () => {
    if (guideAudioState === 'playing') {
      player.stop();
      setGuideAudioState('idle');
      return;
    }
    setGuideAudioState('playing');
    void player
      .play(`s04_guide_${activeEntryLevel}`, {
        kind: 'vi',
        lang: 'vi-VN',
        text: LEVEL_META[activeEntryLevel].promptVi,
        onEnd: () => setGuideAudioState('idle'),
        onError: () => setGuideAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setGuideAudioState('idle');
      });
  };

  const handlePickChoiceTile = (tileId: string) => {
    if (viewState === 'correct') return;
    setViewState('default');
    setPickedTileIds((prev) => {
      const emptyIdx = prev.findIndex((id) => id === null);
      if (emptyIdx === -1) return prev;
      const next = prev.slice();
      next[emptyIdx] = tileId;
      return next;
    });
  };

  const handleClearSlot = (blankIdx: number) => {
    if (viewState === 'correct') return;
    setViewState('default');
    setPickedTileIds((prev) => {
      const next = prev.slice();
      next[blankIdx] = null;
      return next;
    });
  };

  const handleTypeKey = useCallback(
    (letter: string) => {
      if (exercise.kind !== 'L7' || viewState === 'correct') return;
      setViewState('default');
      setTypedLetters((prev) => {
        if (prev.length >= exercise.expectedLetters.length) return prev;
        return [...prev, letter.toLowerCase()];
      });
    },
    [exercise, viewState],
  );

  const handleBackspace = useCallback(() => {
    if (exercise.kind !== 'L7' || viewState === 'correct') return;
    setViewState('default');
    setTypedLetters((prev) => prev.slice(0, -1));
  }, [exercise.kind, viewState]);

  const recordAttemptOutcome = useCallback(
    (correct: boolean, letterErrorKeys: readonly string[] = []) => {
      if (correct) {
        void player.play('great_job', {
          kind: 'word',
          lang: 'en-US',
          rate: 'normal',
          text: 'Great job!',
        });
      }
      if (hasPreviewState || checkedIndicesRef.current.has(itemIndex) || !currentWord) {
        return;
      }
      checkedIndicesRef.current.add(itemIndex);
      sessionItemsRef.current.push({
        wordId: currentWord.id,
        level: activeEntryLevel,
        correct,
        attempts: 1,
      });
      if (activeProfile) {
        void recordWordSrsPractice(
          activeProfile.id,
          currentWord.id,
          activeEntryLevel,
          correct,
          letterErrorKeys,
          new Date(),
        );
      }
    },
    [activeEntryLevel, activeProfile, currentWord, hasPreviewState, itemIndex],
  );

  const handleCheck = useCallback(() => {
    if (viewState === 'wrong') {
      // Try again resets current wrong answer for another attempt
      setViewState('retry');
      if (exercise.kind === 'L1') {
        setSelectedOption(null);
      } else if (exercise.kind === 'L7') {
        setTypedLetters([]);
      } else {
        setPickedTileIds((prev) => prev.map(() => null));
      }
      return;
    }

    if (exercise.kind === 'L1') {
      if (selectedOption === null) {
        setViewState('retry');
        return;
      }
      const result = checkExerciseAnswer(exercise, selectedOption);
      recordAttemptOutcome(result.correct, result.letterErrorKeys);
      setViewState(result.correct ? 'correct' : 'wrong');
      return;
    }

    if (exercise.kind === 'L7') {
      if (typedLetters.length < exercise.expectedLetters.length) {
        setViewState('retry');
        return;
      }
      const result = checkExerciseAnswer(exercise, typedLetters);
      recordAttemptOutcome(result.correct, result.letterErrorKeys);
      setViewState(result.correct ? 'correct' : 'wrong');
      return;
    }

    // L2, L3, L4
    const tilePool = exercise.kind === 'L4' ? exercise.tiles : exercise.choices;
    const letters = pickedTileIds.map((id) => tilePool.find((tile) => tile.id === id)?.char ?? '');
    if (letters.some((ch) => !ch)) {
      setViewState('retry');
      return;
    }
    const result = checkExerciseAnswer(exercise, letters);
    recordAttemptOutcome(result.correct, result.letterErrorKeys);
    setViewState(result.correct ? 'correct' : 'wrong');
  }, [exercise, pickedTileIds, recordAttemptOutcome, selectedOption, typedLetters, viewState]);

  const handleNext = async () => {
    player.stop();
    if (itemIndex + 1 < sessionEntries.length) {
      setItemIndex((prev) => prev + 1);
      setViewState('default');
      return;
    }
    const activeId = topic?.id ?? resolvedTopicId;
    let earnedStars = 1;
    let isNewSticker = false;

    if (activeProfile && !hasPreviewState) {
      const sessionTopicId = isReviewMode ? (explicitTopicParam ?? '') : activeId;
      const result = await completeStudySession({
        profileId: activeProfile.id,
        type: isReviewMode ? 'review' : 'practice',
        topicId: sessionTopicId,
        startedAt: sessionStartedAtRef.current,
        items: sessionItemsRef.current,
        grantSticker: !isReviewMode && level === 'L7',
      });
      earnedStars = result.stars;
      isNewSticker = result.isNewSticker;
    }

    if (isReviewMode) {
      const topicQuery = explicitTopicParam
        ? `&topic=${encodeURIComponent(explicitTopicParam)}`
        : '';
      navigate(
        `/practice/${encodeURIComponent(sessionId)}/done?mode=review&stars=${earnedStars}${topicQuery}`,
      );
    } else if (level === 'L1') {
      navigate(`/practice/${activeId}-fill?topic=${encodeURIComponent(activeId)}&level=L2`);
    } else if (level === 'L2' || level === 'L3' || level === 'L4') {
      navigate(`/practice/${activeId}-match?topic=${encodeURIComponent(activeId)}&type=match`);
    } else {
      navigate(
        `/practice/${encodeURIComponent(sessionId)}/done?topic=${encodeURIComponent(activeId)}&stars=${earnedStars}&sticker=${isNewSticker ? '1' : '0'}`,
      );
    }
  };

  // Physical keyboard support for L7
  useEffect(() => {
    if (exercise.kind !== 'L7') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handleCheck();
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        handleTypeKey(event.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exercise.kind, handleBackspace, handleCheck, handleTypeKey]);

  const meta = LEVEL_META[activeEntryLevel];
  const activeTopicId = topic?.id ?? resolvedTopicId;
  const totalItems = Math.max(1, sessionEntries.length);
  const progressValue = Math.min(totalItems, itemIndex + 1);
  const isWaitingForReviewData = isReviewMode && !hasPreviewState && !progressLoaded;

  if (isWaitingForReviewData) {
    return (
      <main className={styles.screen}>
        <div className={styles.container}>
          <LessonHeader
            title="SRS Review"
            subtitle="Đang chuẩn bị bài ôn tập của bé"
            progressValue={0}
            progressMax={1}
            progressLabel="Đang tải bài ôn tập"
            audioState={guideAudioState}
            onBack={() => navigate('/review')}
            onAudioGuide={handleAudioGuide}
            backAriaLabel="Quay lại danh sách ôn tập"
          />
          <section className={styles.cardShell} aria-label="Đang tải bài ôn tập">
            <p className={styles.promptSub}>Đang tải bài ôn tập...</p>
          </section>
        </div>
      </main>
    );
  }

  const renderToast = () => {
    if (viewState === 'correct') {
      return <FeedbackToast variant="correct" message="Great job!" />;
    }
    if (viewState === 'retry') {
      return <FeedbackToast variant="try-again" message="Try again!" />;
    }
    if (viewState === 'wrong') {
      return (
        <FeedbackToast
          variant="hint"
          message={exercise.kind === 'L1' ? 'Listen again' : 'Look at the blue letters'}
        />
      );
    }
    return null;
  };

  const renderBody = () => {
    if (exercise.kind === 'L1') {
      return (
        <div className={styles.l1Grid}>
          {exercise.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            let cardState: PictureCardState = 'default';
            if (viewState === 'correct' && isChosen) {
              cardState = 'correct';
            } else if (viewState === 'wrong' && isChosen) {
              cardState = 'wrong';
            } else if (isChosen) {
              cardState = 'selected';
            }

            const imgSrc =
              opt.image.kind !== 'none' && opt.image.file
                ? `/img/words/${opt.image.file}.webp`
                : null;

            return (
              <PictureCard
                key={opt.wordId}
                label={opt.vi}
                imageSrc={imgSrc}
                state={cardState}
                showLabel={false}
                onClick={() => {
                  if (viewState === 'correct') return;
                  setViewState('default');
                  setSelectedOption(idx);
                }}
              />
            );
          })}
        </div>
      );
    }

    if (exercise.kind === 'L2' || exercise.kind === 'L3') {
      const usedTileIds = new Set(pickedTileIds.filter((id): id is string => id !== null));
      let blankCounter = 0;

      return (
        <div className={styles.tileStage}>
          <div className={styles.wordCueRow}>
            <div className={styles.miniPicture}>
              <WordImage
                src={getWordImageSrc({ id: exercise.wordId, image: exercise.image })}
                alt={exercise.vi}
                placeholderLabel={exercise.vi}
              />
            </div>

            <div className={styles.slotsRow} role="group" aria-label="Các ô chữ của từ">
              {exercise.mask.slots.map((slot) => {
                if (slot.isFixedPunctuation) {
                  return (
                    <span key={slot.index} className={styles.spaceGap} aria-hidden="true">
                      {slot.char === ' ' ? '' : slot.char}
                    </span>
                  );
                }
                if (!slot.isHidden) {
                  const tileState: LetterTileState =
                    viewState === 'correct'
                      ? 'correct'
                      : viewState === 'wrong'
                        ? 'selected'
                        : 'default';
                  return (
                    <LetterTile
                      key={slot.index}
                      letter={slot.char}
                      state={tileState}
                      ariaLabel={`Chữ cố định ${slot.char}`}
                    />
                  );
                }

                const blankIdx = blankCounter;
                blankCounter += 1;
                const pickedId = pickedTileIds[blankIdx] ?? null;
                const pickedTile = exercise.choices.find((c) => c.id === pickedId);
                let tileState: LetterTileState = pickedTile ? 'selected' : 'hidden-slot';
                if (viewState === 'correct') tileState = 'correct';
                else if (viewState === 'wrong' && pickedTile) tileState = 'wrong';

                return (
                  <LetterTile
                    key={slot.index}
                    letter={pickedTile?.char}
                    state={tileState}
                    onClick={() => handleClearSlot(blankIdx)}
                    ariaLabel={
                      pickedTile
                        ? `Ô trống ${blankIdx + 1}, đang chọn ${pickedTile.char}`
                        : `Ô trống ${blankIdx + 1}`
                    }
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.choicesRow} role="group" aria-label="Chọn chữ cái">
            {exercise.choices.map((tile) => {
              const isUsed = usedTileIds.has(tile.id);
              return (
                <LetterTile
                  key={tile.id}
                  letter={tile.char}
                  state={isUsed ? 'disabled' : 'default'}
                  onClick={() => handlePickChoiceTile(tile.id)}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (exercise.kind === 'L4') {
      const usedTileIds = new Set(pickedTileIds.filter((id): id is string => id !== null));
      let letterIdx = 0;

      return (
        <div className={styles.tileStage}>
          <div className={styles.wordCueRow}>
            <div className={styles.miniPicture}>
              <WordImage
                src={getWordImageSrc({ id: exercise.wordId, image: exercise.image })}
                alt={exercise.vi}
                placeholderLabel={exercise.vi}
              />
            </div>

            <div className={styles.slotsRow} role="group" aria-label="Xếp các chữ cái đúng thứ tự">
              {exercise.slots.map((slot) => {
                if (slot.isFixedPunctuation) {
                  return (
                    <span key={slot.index} className={styles.spaceGap} aria-hidden="true">
                      {slot.char === ' ' ? '' : slot.char}
                    </span>
                  );
                }
                const currentIdx = letterIdx;
                letterIdx += 1;
                const pickedId = pickedTileIds[currentIdx] ?? null;
                const pickedTile = exercise.tiles.find((t) => t.id === pickedId);
                let tileState: LetterTileState = pickedTile ? 'selected' : 'hidden-slot';
                if (viewState === 'correct') tileState = 'correct';
                else if (viewState === 'wrong' && pickedTile) tileState = 'wrong';

                return (
                  <LetterTile
                    key={slot.index}
                    letter={pickedTile?.char}
                    state={tileState}
                    onClick={() => handleClearSlot(currentIdx)}
                    ariaLabel={
                      pickedTile
                        ? `Vị trí ${currentIdx + 1}: ${pickedTile.char}`
                        : `Vị trí trống ${currentIdx + 1}`
                    }
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.choicesRow} role="group" aria-label="Thẻ chữ xáo trộn">
            {exercise.tiles.map((tile) => {
              const isUsed = usedTileIds.has(tile.id);
              return (
                <LetterTile
                  key={tile.id}
                  letter={tile.char}
                  state={isUsed ? 'disabled' : 'default'}
                  onClick={() => handlePickChoiceTile(tile.id)}
                />
              );
            })}
          </div>
        </div>
      );
    }

    // L7 Listen and type
    let typedCursor = 0;
    const displayChars = exercise.slots.map((slot) => {
      if (slot.isFixedPunctuation) return slot.char;
      const ch = typedLetters[typedCursor];
      typedCursor += 1;
      return ch ?? '_';
    });

    return (
      <div className={styles.l7Stage}>
        <div className={styles.typeBarRow}>
          <div
            className={`${styles.typeDisplay} ${viewState === 'correct' ? styles.typeCorrect : ''} ${viewState === 'wrong' ? styles.typeWrong : ''}`.trim()}
            aria-label="Từ bé đang gõ"
          >
            <span className={styles.typeText} lang="en">
              {displayChars.join(' ')}
            </span>
          </div>

          <button
            type="button"
            className={styles.backspaceBtn}
            onClick={handleBackspace}
            disabled={typedLetters.length === 0 || viewState === 'correct'}
            aria-label="Xoá một chữ"
          >
            <svg viewBox="0 0 32 32" className={styles.backspaceSvg} aria-hidden="true">
              <path
                d="M12 8 L4 16 L12 24 L27 24 L27 8 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M16 13 L22 19 M22 13 L16 19"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <VirtualKeyboard
          variant="subset"
          letters={exercise.keyboardKeys}
          selectedLetters={typedLetters}
          onKeyPress={handleTypeKey}
        />
      </div>
    );
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={meta.headerTitle}
          subtitle={meta.promptVi}
          progressValue={progressValue}
          progressMax={totalItems}
          progressLabel={`Câu ${progressValue} trên ${totalItems}`}
          audioState={guideAudioState}
          onBack={() => navigate(`/topic/${activeTopicId}`)}
          onAudioGuide={handleAudioGuide}
          backAriaLabel={`Quay lại đảo ${topic?.title ?? activeTopicId}`}
        />

        <section className={styles.cardShell} aria-label={meta.headerTitle}>
          <div className={styles.topRow}>
            <div>
              <h2 className={styles.promptTitle} lang="en">
                {meta.promptEn}
              </h2>
              <p className={styles.promptSub}>{meta.promptVi}</p>
            </div>

            <nav className={styles.levelSwitch} aria-label="Chọn dạng bài tập">
              {PRACTICE_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.level}
                  type="button"
                  className={`${styles.levelPill} ${opt.level === level ? styles.levelPillActive : ''}`.trim()}
                  onClick={() => navigate(buildPracticeTypeUrl(sessionId, activeTopicId, opt))}
                  aria-pressed={opt.level === level}
                >
                  {opt.labelVi}
                </button>
              ))}
            </nav>
          </div>

          <div className={styles.workspace}>
            <div className={styles.speakerCol}>
              <AudioButton
                mode="normal"
                state={promptAudioState}
                size="lg"
                onClick={playPromptWord}
                ariaLabel={`Nghe từ ${currentWord?.word ?? ''}`}
              />
            </div>

            <div className={styles.exerciseCol}>{renderBody()}</div>
          </div>

          <div className={styles.footerBar}>
            <div className={styles.actionLeft}>
              {viewState === 'correct' ? (
                <Button variant="primary" onClick={() => void handleNext()}>
                  Next
                </Button>
              ) : (
                <Button variant="primary" onClick={handleCheck}>
                  {viewState === 'wrong' ? 'Try again' : 'Check'}
                </Button>
              )}
            </div>

            <div className={styles.toastRight}>{renderToast()}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
