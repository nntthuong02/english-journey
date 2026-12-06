import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { appendIoeAttempts } from '../../app/ioeState';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { IoeNotebookSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, FeedbackToast, Mascot, type AudioButtonState } from '../../components';
import { loadAllWords, loadTopics } from '../../content';
import { mistakesRepo, sessionsRepo } from '../../db';
import type { MistakeRecord } from '../../db/types';
import {
  applyMistakeReview,
  checkIoeAnswer,
  inferMistakeStage,
  loadStaticIoeQuestions,
  regenerateMistakeQuestion,
  selectDueMistakes,
  type IoeAnswerInput,
  type IoeExercise,
} from '../../ioe';
import { decodeVietnameseText, IOE_TYPE_MAP, isIoeAnswerComplete } from '../shared/ioeHelpers';
import { IoeQuestionView, type IoeQuestionFeedbackMode } from '../shared/IoeQuestionView';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoeMistakesScreen.module.css';

type MistakesViewState = 'has-mistakes' | 'empty';

function parseMistakesState(raw: string | null): MistakesViewState | null {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'has-mistakes' || lower === 'mistakes' || lower === 'due') return 'has-mistakes';
  if (lower === 'empty' || lower === 'clean') return 'empty';
  return null;
}

const SAMPLE_MISTAKES: readonly MistakeRecord[] = [
  {
    profileId: 'sample',
    questionKey: 'ioe:Q1:eraser',
    firstWrongAt: '2026-12-04',
    nextAsk: '2026-12-05',
    count: 2,
  },
  {
    profileId: 'sample',
    questionKey: 'ioe:Q3:pencil_case',
    firstWrongAt: '2026-12-02',
    nextAsk: '2026-12-05',
    count: 1,
  },
  {
    profileId: 'sample',
    questionKey: 'ioe:static:q6_0001',
    firstWrongAt: '2026-12-04',
    nextAsk: '2026-12-05',
    count: 1,
  },
];

export function IoeMistakesScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const paramState = parseMistakesState(searchParams.get('state'));
  const topics = useMemo(() => loadTopics(), []);
  const words = useMemo(() => loadAllWords(), []);
  const staticQuestions = useMemo(() => loadStaticIoeQuestions(), []);
  const topicTitlesVi = useMemo(
    () => Object.fromEntries(topics.map((t) => [t.id, t.titleVi])),
    [topics],
  );

  const [realMistakes, setRealMistakes] = useState<MistakeRecord[]>([]);
  const [sampleMistakes, setSampleMistakes] = useState<MistakeRecord[]>([...SAMPLE_MISTAKES]);
  const [includeUpcoming, setIncludeUpcoming] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [answer, setAnswer] = useState<IoeAnswerInput | undefined>(undefined);
  const [feedback, setFeedback] = useState<IoeQuestionFeedbackMode>('none');
  const [wrongSlots, setWrongSlots] = useState<number[]>([]);
  const [explainVi, setExplainVi] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const awardedKeysRef = useRef<Set<string>>(new Set());
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.5 : 0.85;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) return;
      const list = await mistakesRepo.listByProfile(profile.id);
      if (!cancelled) {
        setRealMistakes(list);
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

  const realDue = useMemo(() => selectDueMistakes(realMistakes, new Date()), [realMistakes]);
  const upcomingMistakes = useMemo(() => {
    const dueKeys = new Set(realDue.map((m) => m.questionKey));
    return realMistakes.filter((m) => !dueKeys.has(m.questionKey));
  }, [realDue, realMistakes]);

  const activeMode: MistakesViewState =
    paramState ?? (realDue.length > 0 || (includeUpcoming && realMistakes.length > 0) ? 'has-mistakes' : 'empty');

  const activeList = useMemo(() => {
    if (activeMode === 'empty') return [];
    if (realDue.length > 0) return realDue;
    if (includeUpcoming && realMistakes.length > 0) return realMistakes;
    return paramState === 'has-mistakes' ? sampleMistakes : [];
  }, [activeMode, includeUpcoming, paramState, realDue, realMistakes, sampleMistakes]);

  useEffect(() => {
    if (activeList.length === 0) {
      setSelectedKey(null);
      return;
    }
    if (!selectedKey || !activeList.some((m) => m.questionKey === selectedKey)) {
      setSelectedKey(activeList[0].questionKey);
    }
  }, [activeList, selectedKey]);

  const activeRecord = useMemo(
    () => activeList.find((m) => m.questionKey === selectedKey) ?? activeList[0] ?? null,
    [activeList, selectedKey],
  );

  const activeQuestion: IoeExercise | undefined = useMemo(() => {
    if (!activeRecord) return undefined;
    return regenerateMistakeQuestion(activeRecord, words, 'mistakes_ui_seed', {
      staticQuestions,
      topicTitlesVi,
    });
  }, [activeRecord, words, staticQuestions, topicTitlesVi]);

  useEffect(() => {
    setAnswer(undefined);
    setFeedback('none');
    setWrongSlots([]);
    setExplainVi('');
    setStatusNote(null);
  }, [activeRecord?.questionKey]);

  const evaluateAnswer = (submittedAnswer: IoeAnswerInput) => {
    if (!activeQuestion || !activeRecord) return;
    const res = checkIoeAnswer(activeQuestion, submittedAnswer);
    setFeedback(res.correct ? 'correct' : 'wrong');
    setWrongSlots(res.wrongSlotIndices);
    setExplainVi(decodeVietnameseText(activeQuestion.explainVi));

    const outcome = applyMistakeReview(activeRecord, res.correct, new Date());
    if (res.correct) {
      setStatusNote(
        outcome.resolved
          ? 'Đã thuộc chắc! Câu này được xoá khỏi sổ lỗi.'
          : 'Đúng lần 1! Hệ thống sẽ hỏi lại sau 3 ngày để nhớ lâu.',
      );
    } else {
      setStatusNote('Chưa đúng, hệ thống giữ lại để hỏi lại vào ngày mai.');
    }

    if (activeProfile && activeRecord.profileId !== 'sample') {
      appendIoeAttempts(activeProfile.id, [
        {
          questionKey: activeQuestion.questionKey,
          type: activeQuestion.type,
          skill: activeQuestion.skill,
          level: activeQuestion.level,
          correct: res.correct,
          answeredAt: new Date().toISOString(),
        },
      ]);
      if (outcome.resolved) {
        void mistakesRepo.markResolved(activeProfile.id, activeRecord.questionKey);
      } else if (outcome.record) {
        void mistakesRepo.save(outcome.record);
      }
      if (res.correct && !awardedKeysRef.current.has(activeRecord.questionKey)) {
        awardedKeysRef.current.add(activeRecord.questionKey);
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
    }
  };

  const handleAnswerChange = (val: IoeAnswerInput) => {
    if (!activeQuestion || feedback === 'correct') return;
    setAnswer(val);
    if (isIoeAnswerComplete(activeQuestion, val)) {
      evaluateAnswer(val);
      return;
    }
    if (feedback !== 'none') {
      setFeedback('none');
      setWrongSlots([]);
    }
  };

  const handleConfirmDone = () => {
    if (!activeRecord) return;
    if (activeRecord.profileId === 'sample') {
      setSampleMistakes((prev) => prev.filter((m) => m.questionKey !== activeRecord.questionKey));
    } else {
      const outcome = applyMistakeReview(activeRecord, true, new Date());
      if (outcome.resolved) {
        setRealMistakes((prev) => prev.filter((m) => m.questionKey !== activeRecord.questionKey));
      } else if (outcome.record) {
        const updatedRecord = outcome.record;
        setRealMistakes((prev) =>
          prev.map((m) => (m.questionKey === updatedRecord.questionKey ? updatedRecord : m)),
        );
      }
    }
    setAnswer(undefined);
    setFeedback('none');
    setStatusNote(null);
  };

  const handleAudioGuide = () => {
    const text =
      activeMode === 'empty'
        ? 'Tuyệt vời! Sổ lỗi sai đang trống. Bé có thể quay lại luyện thêm các dạng IOE nhé.'
        : 'Đây là sổ lỗi sai. Các câu làm nhầm được đổi hình và thứ tự đáp án để bé ôn lại sau 1 và 3 ngày.';
    playGuideVi('s27_guide', text, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Sổ lỗi sai IOE"
          subtitle={
            activeList.length > 0
              ? `Có ${activeList.length} câu đến hẹn ôn (1 ngày / 3 ngày)`
              : 'Ôn lại câu sai theo chu kỳ nhớ lâu'
          }
          progressValue={activeList.length > 0 ? 1 : 1}
          progressMax={Math.max(1, activeList.length)}
          progressLabel={`Còn ${activeList.length} câu cần ôn`}
          audioState={guideState}
          onBack={() => navigate('/ioe?state=unlocked')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại IOE Hub"
        />

        {activeList.length === 0 ? (
          <section className={styles.emptyCard} aria-label="Sổ lỗi sai trống">
            <div className={styles.emptyVisuals}>
              <IoeNotebookSvg clean className={styles.notebookHero} />
              <Mascot pose="cheer" size="md" />
            </div>
            <div className={styles.emptyBody}>
              <span className={styles.cleanTag}>Sạch bóng lỗi sai!</span>
              <h2 className={styles.emptyTitle}>Tuyệt vời! Hôm nay không có lỗi cần ôn</h2>
              <p className={styles.emptyDesc}>
                {upcomingMistakes.length > 0 && paramState !== 'empty'
                  ? `Bé đang có ${upcomingMistakes.length} câu đã lưu sẽ tự động mở lại sau 1 hoặc 3 ngày. Bé có thể ôn sớm ngay hoặc quay lại luyện thêm!`
                  : 'Mỗi khi bé làm nhầm câu nào khi luyện IOE hoặc thi thử, câu đó sẽ tự động lưu vào đây và nhắc ôn sau 1 ngày rồi 3 ngày.'}
              </p>
              <div className={styles.emptyActions}>
                {upcomingMistakes.length > 0 && paramState !== 'empty' ? (
                  <Button variant="primary" onClick={() => setIncludeUpcoming(true)}>
                    Ôn sớm {upcomingMistakes.length} câu đã lưu
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => navigate('/ioe/practice')}>
                    Luyện 11 dạng IOE
                  </Button>
                )}
                <Button variant="secondary" onClick={() => navigate('/ioe?state=unlocked')}>
                  Về IOE Hub
                </Button>
              </div>
            </div>
          </section>
        ) : (
          <section className={styles.mistakesLayout} aria-label="Danh sách câu lỗi đến hẹn ôn">
            <aside className={styles.queueCol}>
              <h2 className={styles.queueTitle}>Câu cần ôn ({activeList.length})</h2>
              <div className={styles.queueList}>
                {activeList.map((rec) => {
                  const isActive = rec.questionKey === activeRecord?.questionKey;
                  const stage = inferMistakeStage(rec);
                  const parts = rec.questionKey.split(':');
                  const typeCode = parts[1] === 'static' ? 'Q6' : parts[1];
                  const typeLabel = IOE_TYPE_MAP[typeCode]?.shortVi ?? 'Câu ôn tập';

                  return (
                    <button
                      key={rec.questionKey}
                      type="button"
                      className={`${styles.mistakeCard} ${isActive ? styles.mistakeCardActive : ''}`.trim()}
                      onClick={() => setSelectedKey(rec.questionKey)}
                      aria-pressed={isActive}
                    >
                      <div className={styles.cardTopRow}>
                        <span className={styles.typeChip}>{typeCode}</span>
                        <span className={styles.stageChip}>
                          {stage === 1 ? 'Hẹn 1 ngày' : 'Hẹn 3 ngày'}
                        </span>
                      </div>
                      <span className={styles.cardTitle}>{typeLabel}</span>
                      <span className={styles.cardMeta}>Đã sai {rec.count} lần · Đã đổi đáp án</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className={styles.practiceCol}>
              {activeQuestion ? (
                <IoeQuestionView
                  question={activeQuestion}
                  value={answer}
                  onChange={handleAnswerChange}
                  feedback={feedback}
                  wrongSlotIndices={wrongSlots}
                  voiceRate={voiceRate}
                  compact
                />
              ) : null}

              <div className={styles.footerBar}>
                <div className={styles.noteArea}>
                  {feedback === 'correct' ? (
                    <div className={styles.feedbackStack}>
                      <FeedbackToast variant="correct" message="Giỏi lắm!" />
                      <p className={styles.noteText}>{statusNote ?? explainVi}</p>
                    </div>
                  ) : feedback === 'wrong' ? (
                    <div className={styles.feedbackStack}>
                      <FeedbackToast variant="try-again" message="Xem gợi ý nhé!" />
                      <p className={styles.noteText}>{explainVi}</p>
                    </div>
                  ) : (
                    <p className={styles.noteText}>
                      Thứ tự tranh và đáp án đã được trộn mới để bé tự nhớ lại.
                    </p>
                  )}
                </div>

                <div className={styles.btnRow}>
                  {feedback === 'correct' ? (
                    <Button variant="primary" onClick={handleConfirmDone}>
                      Hoàn thành câu này
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
