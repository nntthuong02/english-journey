import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { appendIoeAttempts, loadIoeAttempts } from '../../app/ioeState';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { player } from '../../audio';
import { Button, FeedbackToast, type AudioButtonState } from '../../components';
import { loadAllWords, loadTopics } from '../../content';
import { mistakesRepo, sessionsRepo } from '../../db';
import {
  ADAPTIVE_ROUND_SIZE,
  checkIoeAnswer,
  generateIoeQuestion,
  loadStaticIoeQuestions,
  selectAdaptiveRound,
  shouldPromoteLevel,
  toStaticIoeWrapper,
  type IoeAnswerInput,
  type IoeAttemptRecord,
  type IoeExercise,
  type IoeGeneratedQuestionType,
  type IoeQuestionType,
} from '../../ioe';
import { deriveSeed } from '../../practice/random';
import { addDays, toIsoDate } from '../../srs/leitner';
import {
  buildQ5OrderedAnswerTokens,
  decodeVietnameseText,
  IOE_TYPE_LIST,
  IOE_TYPE_MAP,
  parseQ5Tokens,
} from '../shared/ioeHelpers';
import { IoeQuestionView, type IoeQuestionFeedbackMode } from '../shared/IoeQuestionView';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoePracticeScreen.module.css';

type PracticeFeedbackState = 'default' | 'correct' | 'wrong';

const GENERATED_TYPE_SET = new Set<IoeGeneratedQuestionType>(['Q1', 'Q2', 'Q3', 'Q4', 'Q7', 'Q8']);

function parseQuestionType(typeParam: string | null, stateParam: string | null): IoeQuestionType | null {
  const candidates = [typeParam, stateParam];
  for (const cand of candidates) {
    if (!cand) continue;
    const upper = cand.trim().toUpperCase();
    if (IOE_TYPE_LIST.some((item) => item.type === upper)) {
      return upper as IoeQuestionType;
    }
  }
  return null;
}

function parseFeedbackParam(raw: string | null): PracticeFeedbackState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'correct') return 'correct';
  if (lower === 'wrong') return 'wrong';
  return 'default';
}

export function IoePracticeScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const rawTypeParam = searchParams.get('type');
  const rawStateParam = searchParams.get('state');
  const parsedType = parseQuestionType(rawTypeParam, rawStateParam);
  const paramFeedback = parseFeedbackParam(rawStateParam);
  const isAdaptiveMode = parsedType === null && rawStateParam === null;
  const activeType: IoeQuestionType = parsedType ?? 'Q1';

  const topics = useMemo(() => loadTopics(), []);
  const allWords = useMemo(() => loadAllWords(), []);
  const staticQuestions = useMemo(() => loadStaticIoeQuestions(), []);
  const topicTitlesVi = useMemo(
    () => Object.fromEntries(topics.map((t) => [t.id, t.titleVi])),
    [topics],
  );

  // Prefer words that already have real WebP artwork first so visual questions look crisp immediately.
  const orderedWords = useMemo(() => {
    const withImg = allWords.filter((w) => w.image.kind !== 'none' && w.image.file !== null);
    const prioritized = [
      ...withImg.filter((w) => w.topic === 't05'),
      ...withImg.filter((w) => w.topic !== 't05'),
      ...allWords.filter((w) => w.image.kind === 'none' || w.image.file === null),
    ];
    return Array.from(new Map(prioritized.map((w) => [w.id, w])).values());
  }, [allWords]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [adaptiveBatch, setAdaptiveBatch] = useState(0);
  const [adaptiveHistory, setAdaptiveHistory] = useState<IoeAttemptRecord[]>([]);
  const [adaptiveRoundCorrect, setAdaptiveRoundCorrect] = useState(0);
  const [adaptiveRoundDone, setAdaptiveRoundDone] = useState(false);
  const [promotionNote, setPromotionNote] = useState<string | null>(null);
  const [checkedKeysThisMount] = useState(() => new Set<string>());

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (!cancelled && profile) {
        setAdaptiveHistory(loadIoeAttempts(profile.id));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  const adaptiveRound = useMemo(() => {
    if (!isAdaptiveMode) return null;
    return selectAdaptiveRound({
      words: orderedWords,
      staticQuestions,
      history: adaptiveHistory,
      seed: `ioe_adaptive_${activeProfile?.id ?? 'guest'}_${adaptiveBatch}`,
      topicTitlesVi,
    });
  }, [isAdaptiveMode, orderedWords, staticQuestions, adaptiveHistory, activeProfile?.id, adaptiveBatch, topicTitlesVi]);

  const activeQuestion: IoeExercise = useMemo(() => {
    if (isAdaptiveMode && adaptiveRound && adaptiveRound.items.length > 0) {
      return adaptiveRound.items[roundIdx % adaptiveRound.items.length].question;
    }

    const seed = `ioe_practice_${activeType}_${roundIdx}`;
    if (GENERATED_TYPE_SET.has(activeType as IoeGeneratedQuestionType)) {
      const genType = activeType as IoeGeneratedQuestionType;
      if (genType === 'Q8') {
        const imgWords = orderedWords.filter((w) => w.image.kind !== 'none' && w.image.file !== null);
        const start = (roundIdx * 4) % Math.max(1, imgWords.length);
        const targets = [0, 1, 2, 3].map((offset) => imgWords[(start + offset) % imgWords.length]);
        return generateIoeQuestion('Q8', targets[0], {
          pool: orderedWords,
          matchTargets: targets,
          pairCount: 4,
          seed,
          topicTitlesVi,
        });
      }

      const eligible = orderedWords.filter((w) => {
        if (genType === 'Q1' || genType === 'Q3') {
          return w.image.kind !== 'none' && w.image.file !== null && w.word.length >= 3;
        }
        if (genType === 'Q2' || genType === 'Q4') {
          return w.word.replace(/[^a-zA-Z]/g, '').length >= 3;
        }
        return true;
      });
      const target = eligible[roundIdx % eligible.length] ?? orderedWords[0];
      return generateIoeQuestion(genType, target, {
        pool: orderedWords,
        seed,
        topicTitlesVi,
      });
    }

    const matchingStatic = staticQuestions.filter((q) => q.type === activeType);
    const chosen = matchingStatic[roundIdx % Math.max(1, matchingStatic.length)] ?? staticQuestions[0];
    return toStaticIoeWrapper(chosen, deriveSeed(seed, 'opts', chosen.id));
  }, [isAdaptiveMode, adaptiveRound, activeType, roundIdx, orderedWords, staticQuestions, topicTitlesVi]);

  const [answer, setAnswer] = useState<IoeAnswerInput | undefined>(undefined);
  const [feedback, setFeedback] = useState<IoeQuestionFeedbackMode>(
    paramFeedback === 'correct' ? 'correct' : paramFeedback === 'wrong' ? 'wrong' : 'none',
  );
  const [wrongSlots, setWrongSlots] = useState<number[]>([]);
  const [explainVi, setExplainVi] = useState<string>('');
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.6 : 0.85;

  useEffect(() => {
    const cleanExplain = decodeVietnameseText(activeQuestion.explainVi);

    if (paramFeedback === 'correct') {
      if (activeQuestion.type === 'Q1' || activeQuestion.type === 'Q7') {
        setAnswer('answerIndex' in activeQuestion ? activeQuestion.answerIndex : 0);
      } else if (activeQuestion.type === 'Q8' && 'pairs' in activeQuestion) {
        const allCorrect: Record<string, string> = {};
        for (const p of activeQuestion.pairs) {
          allCorrect[p.pairId] = p.pairId;
        }
        setAnswer(allCorrect);
      } else if (
        (activeQuestion.type === 'Q2' ||
          activeQuestion.type === 'Q3' ||
          activeQuestion.type === 'Q4') &&
        'expectedLetters' in activeQuestion
      ) {
        setAnswer([...activeQuestion.expectedLetters]);
      } else if (activeQuestion.type === 'Q5' && 'options' in activeQuestion) {
        setAnswer(
          buildQ5OrderedAnswerTokens(
            activeQuestion.stem,
            activeQuestion.options[activeQuestion.answer] ?? '',
          ),
        );
      } else if ('answer' in activeQuestion) {
        setAnswer(activeQuestion.answer);
      }
      setFeedback('correct');
      setWrongSlots([]);
      setExplainVi(cleanExplain);
      return;
    }

    if (paramFeedback === 'wrong') {
      if (activeQuestion.type === 'Q1' || activeQuestion.type === 'Q7') {
        const rightIdx = 'answerIndex' in activeQuestion ? activeQuestion.answerIndex : 0;
        setAnswer(rightIdx === 0 ? 1 : 0);
      } else if (activeQuestion.type === 'Q8' && 'pairs' in activeQuestion) {
        const p0 = activeQuestion.pairs[0]?.pairId;
        const p1 = activeQuestion.pairs[1]?.pairId;
        setAnswer(p0 && p1 ? { [p0]: p1 } : {});
      } else if (
        (activeQuestion.type === 'Q2' ||
          activeQuestion.type === 'Q3' ||
          activeQuestion.type === 'Q4') &&
        'expectedLetters' in activeQuestion
      ) {
        setAnswer(activeQuestion.expectedLetters.map((ch) => (ch === 'x' ? 'z' : 'x')));
      } else if (activeQuestion.type === 'Q5') {
        setAnswer([...parseQ5Tokens(activeQuestion.stem)].reverse());
      } else if ('answer' in activeQuestion) {
        setAnswer(activeQuestion.answer === 0 ? 1 : 0);
      }
      setFeedback('wrong');
      setWrongSlots([0]);
      setExplainVi(cleanExplain);
      return;
    }

    setAnswer(undefined);
    setFeedback('none');
    setWrongSlots([]);
    setExplainVi('');
  }, [activeQuestion, paramFeedback]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const handleSelectAdaptive = () => {
    setRoundIdx(0);
    setAdaptiveRoundDone(false);
    setAdaptiveRoundCorrect(0);
    setPromotionNote(null);
    setSearchParams({});
  };

  const handleSelectType = (type: IoeQuestionType) => {
    setRoundIdx(0);
    setAdaptiveRoundDone(false);
    setPromotionNote(null);
    setSearchParams({ type });
  };

  const handleAnswerChange = (nextVal: IoeAnswerInput) => {
    setAnswer(nextVal);
    if (feedback !== 'none') {
      setFeedback('none');
      setWrongSlots([]);
    }
  };

  const handleCheck = () => {
    const isMissingAnswer =
      answer === undefined || (Array.isArray(answer) && answer.length === 0);
    if (isMissingAnswer) {
      setFeedback('wrong');
      setWrongSlots([]);
      setExplainVi(`Bé hãy chọn hoặc điền đáp án trước nhé! ${decodeVietnameseText(activeQuestion.explainVi)}`);
      return;
    }

    const result = checkIoeAnswer(activeQuestion, answer);
    setFeedback(result.correct ? 'correct' : 'wrong');
    setWrongSlots(result.wrongSlotIndices);
    setExplainVi(decodeVietnameseText(activeQuestion.explainVi));

    if (paramFeedback === 'default' && activeProfile) {
      const attemptKey = `${activeQuestion.questionKey}_${roundIdx}`;
      const isFirstCheck = !checkedKeysThisMount.has(attemptKey);
      if (isFirstCheck) {
        checkedKeysThisMount.add(attemptKey);
        const attempt: IoeAttemptRecord = {
          questionKey: activeQuestion.questionKey,
          type: activeQuestion.type,
          skill: activeQuestion.skill,
          level: activeQuestion.level,
          correct: result.correct,
          answeredAt: new Date().toISOString(),
        };
        const updatedHistory = appendIoeAttempts(activeProfile.id, [attempt]);
        if (result.correct) {
          if (isAdaptiveMode) {
            setAdaptiveRoundCorrect((c) => c + 1);
          } else {
            const now = new Date().toISOString();
            void sessionsRepo.create({
              profileId: activeProfile.id,
              type: 'ioe',
              topicId: activeQuestion.topic || 'ioe',
              startedAt: now,
              endedAt: now,
              stars: 1,
              items: [{ wordId: activeQuestion.questionKey, correct: true }],
            });
          }
          const promo = shouldPromoteLevel(updatedHistory, activeQuestion.level);
          if (promo.promoted) {
            setPromotionNote(`Tuyệt vời! Bé đã lên Cấp độ IOE ${promo.nextLevel}!`);
          }
        } else {
          const nextAsk = addDays(toIsoDate(new Date()), 1);
          void mistakesRepo.recordWrong(activeProfile.id, activeQuestion.questionKey, nextAsk);
        }
      }
    }
  };

  const handleNext = () => {
    if (isAdaptiveMode && adaptiveRound && roundIdx + 1 >= adaptiveRound.items.length) {
      if (activeProfile) {
        const now = new Date().toISOString();
        const stars = Math.max(1, Math.round((adaptiveRoundCorrect / Math.max(1, adaptiveRound.items.length)) * 3));
        void sessionsRepo.create({
          profileId: activeProfile.id,
          type: 'ioe',
          topicId: 'ioe',
          startedAt: now,
          endedAt: now,
          stars,
          items: [],
        });
      }
      setAdaptiveRoundDone(true);
      return;
    }

    setRoundIdx((prev) => prev + 1);
    if (paramFeedback !== 'default') {
      setSearchParams({ type: activeType });
    }
  };

  const handleStartNewAdaptiveRound = () => {
    if (activeProfile) {
      setAdaptiveHistory(loadIoeAttempts(activeProfile.id));
    }
    setAdaptiveBatch((b) => b + 1);
    setRoundIdx(0);
    setAdaptiveRoundCorrect(0);
    setAdaptiveRoundDone(false);
    setPromotionNote(null);
  };

  const handleRetry = () => {
    setAnswer(undefined);
    setFeedback('none');
    setWrongSlots([]);
    setExplainVi('');
  };

  const displayType = activeQuestion.type as IoeQuestionType;
  const typeIndex = IOE_TYPE_LIST.findIndex((item) => item.type === displayType) + 1;
  const typeMeta = IOE_TYPE_MAP[displayType];

  const handleAudioGuide = () => {
    const text = isAdaptiveMode
      ? `Luyện tập IOE thích ứng gồm 10 câu hỏi tổng hợp. Câu hiện tại thuộc dạng ${displayType}: ${typeMeta?.descVi ?? ''}`
      : `Dạng ${displayType}: ${typeMeta?.descVi ?? 'Chọn đáp án đúng nhé.'}`;
    playGuideVi(`s24_guide_${displayType}`, text, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={isAdaptiveMode ? `IOE · Thích ứng (${displayType})` : `IOE · ${activeType}`}
          subtitle={
            isAdaptiveMode && adaptiveRound
              ? `Lượt 10 câu · Cấp ${adaptiveRound.currentLevel} · Câu ${Math.min(roundIdx + 1, adaptiveRound.items.length)}/${adaptiveRound.items.length}`
              : typeMeta?.shortVi ?? 'Luyện 11 dạng câu hỏi'
          }
          progressValue={isAdaptiveMode ? roundIdx + 1 : typeIndex}
          progressMax={isAdaptiveMode ? ADAPTIVE_ROUND_SIZE : IOE_TYPE_LIST.length}
          progressLabel={
            isAdaptiveMode
              ? `Câu ${roundIdx + 1} trên ${ADAPTIVE_ROUND_SIZE}`
              : `Dạng ${typeIndex} trên ${IOE_TYPE_LIST.length}`
          }
          audioState={guideState}
          onBack={() => navigate('/ioe?state=unlocked')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại IOE Hub"
        />

        <section className={styles.cardShell} aria-label={`Luyện câu hỏi dạng ${displayType}`}>
          <nav className={styles.typeBar} aria-label="Chọn 11 dạng câu hỏi IOE">
            <button
              type="button"
              className={`${styles.typePillBtn} ${styles.adaptivePillBtn} ${isAdaptiveMode ? styles.typePillActive : ''}`.trim()}
              onClick={handleSelectAdaptive}
              aria-pressed={isAdaptiveMode}
            >
              Thích ứng (10)
            </button>
            {IOE_TYPE_LIST.map((item) => {
              const isActive = !isAdaptiveMode && item.type === activeType;
              return (
                <button
                  key={item.type}
                  type="button"
                  className={`${styles.typePillBtn} ${isActive ? styles.typePillActive : ''}`.trim()}
                  onClick={() => handleSelectType(item.type)}
                  aria-pressed={isActive}
                  title={item.shortVi}
                >
                  {item.type}
                </button>
              );
            })}
          </nav>

          {adaptiveRoundDone ? (
            <div className={styles.adaptiveDoneBox}>
              <h2 className={styles.adaptiveDoneTitle}>Hoàn thành lượt luyện thích ứng!</h2>
              <p className={styles.adaptiveDoneDesc}>
                Bé trả lời đúng <strong>{adaptiveRoundCorrect}/{adaptiveRound?.items.length ?? 10}</strong> câu.
                {promotionNote ? ` ${promotionNote}` : ' Tiếp tục luyện để mở cấp độ cao hơn nhé!'}
              </p>
              <div className={styles.actionsCol}>
                <Button variant="primary" onClick={handleStartNewAdaptiveRound}>
                  Lượt 10 câu mới
                </Button>
                <Button variant="secondary" onClick={() => navigate('/ioe/mistakes')}>
                  Xem sổ lỗi sai
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.questionArea}>
                <IoeQuestionView
                  question={activeQuestion}
                  value={answer}
                  onChange={handleAnswerChange}
                  feedback={feedback}
                  wrongSlotIndices={wrongSlots}
                  voiceRate={voiceRate}
                />
              </div>

              <div className={styles.footerRow}>
                <div className={styles.feedbackCol}>
                  {feedback === 'correct' ? (
                    <div className={styles.explainBannerCorrect}>
                      <FeedbackToast variant="correct" message="Chính xác!" />
                      <p className={styles.explainText}>{promotionNote ?? explainVi}</p>
                    </div>
                  ) : feedback === 'wrong' ? (
                    <div className={styles.explainBannerWrong}>
                      <FeedbackToast variant="try-again" message="Thử lại nhé!" />
                      <p className={styles.explainText}>
                        <strong>Giải thích:</strong> {explainVi}
                      </p>
                    </div>
                  ) : (
                    <p className={styles.helperHint}>
                      Mỗi câu đúng giúp bé lên cấp độ IOE tự động (≥ 8/10 câu đúng). Câu sai được lưu vào Sổ lỗi.
                    </p>
                  )}
                </div>

                <div className={styles.actionsCol}>
                  {feedback === 'correct' ? (
                    <Button key="next-correct" variant="primary" onClick={handleNext}>
                      {isAdaptiveMode && roundIdx + 1 >= (adaptiveRound?.items.length ?? 10)
                        ? 'Xem kết quả lượt'
                        : 'Câu tiếp theo'}
                    </Button>
                  ) : feedback === 'wrong' ? (
                    <>
                      <Button key="retry-wrong" variant="secondary" onClick={handleRetry}>
                        Làm lại
                      </Button>
                      <Button key="next-wrong" variant="primary" onClick={handleNext}>
                        {isAdaptiveMode && roundIdx + 1 >= (adaptiveRound?.items.length ?? 10)
                          ? 'Xem kết quả lượt'
                          : 'Câu tiếp theo'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button key="skip-default" variant="secondary" onClick={handleNext}>
                        Đổi câu khác
                      </Button>
                      <Button key="check-default" variant="primary" onClick={handleCheck}>
                        Kiểm tra
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
