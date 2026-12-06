import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { appendIoeAttempts } from '../../app/ioeState';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { IoeClockSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { AudioButton, Button, Mascot, type AudioButtonState } from '../../components';
import { loadAllWords, loadTopics } from '../../content';
import { ioeResultsRepo, mistakesRepo, sessionsRepo } from '../../db';
import {
  buildIoeExam,
  loadIoeExamConfig,
  loadStaticIoeQuestions,
  scoreIoeExam,
  type IoeAnswerInput,
  type IoeAttemptRecord,
} from '../../ioe';
import { addDays, toIsoDate } from '../../srs/leitner';
import { formatCountdown, saveLastExamReport } from '../shared/ioeHelpers';
import { IoeQuestionView } from '../shared/IoeQuestionView';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoeExamScreen.module.css';

type ExamViewState = 'default' | 'timeout' | 'submit';

function parseExamLevel(idParam: string | undefined): '1' | '2' | '3' {
  const match = (idParam ?? 'level-1').match(/([123])$/);
  if (match?.[1] === '2') return '2';
  if (match?.[1] === '3') return '3';
  return '1';
}

function parseExamViewState(raw: string | null): ExamViewState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'timeout') return 'timeout';
  if (lower === 'submit') return 'submit';
  return 'default';
}

export function IoeExamScreen() {
  const { id = 'level-1' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const examLevel = parseExamLevel(id);
  const paramState = parseExamViewState(searchParams.get('state'));

  const topics = useMemo(() => loadTopics(), []);
  const words = useMemo(() => loadAllWords(), []);
  const staticQuestions = useMemo(() => loadStaticIoeQuestions(), []);
  const configLoaded = useMemo(() => loadIoeExamConfig(), []);
  const topicTitlesVi = useMemo(
    () => Object.fromEntries(topics.map((t) => [t.id, t.titleVi])),
    [topics],
  );

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.5 : 0.85;

  const exam = useMemo(
    () =>
      buildIoeExam({
        examLevel,
        words,
        staticQuestions,
        config: configLoaded.config,
        seed: `mock_exam_${id}_${examLevel}`,
        examId: `level-${examLevel}`,
        topicTitlesVi,
      }),
    [examLevel, words, staticQuestions, configLoaded.config, id, topicTitlesVi],
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, IoeAnswerInput>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(exam.durationSec);
  const [viewState, setViewState] = useState<ExamViewState>(paramState);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setViewState(paramState);
    setSecondsLeft(paramState === 'timeout' ? 0 : exam.durationSec);
  }, [exam, paramState]);

  useEffect(() => {
    if (viewState !== 'default') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setViewState('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [viewState]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const currentQuestion = exam.questions[currentIdx] ?? exam.questions[0];
  const answeredCount = Object.keys(answers).length;
  const isUrgent = secondsLeft <= 120;

  const handleSelectAnswer = (val: IoeAnswerInput) => {
    if (!currentQuestion || viewState === 'timeout') return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.questionKey]: val,
    }));
  };

  const handleSubmitExam = async () => {
    const elapsed = Math.max(1, exam.durationSec - secondsLeft);
    const report = scoreIoeExam(exam, answers, elapsed);
    saveLastExamReport(report);

    if (activeProfile) {
      const nowIso = new Date().toISOString();
      const nextAsk = addDays(toIsoDate(new Date()), 1);
      const wrongKeys = new Set(report.wrongItems.map((w) => w.questionKey));
      const attempts: IoeAttemptRecord[] = exam.questions.map((q) => ({
        questionKey: q.questionKey,
        type: q.type,
        skill: q.skill,
        level: q.level,
        correct: !wrongKeys.has(q.questionKey),
        answeredAt: nowIso,
      }));
      appendIoeAttempts(activeProfile.id, attempts);

      try {
        await ioeResultsRepo.save({
          profileId: activeProfile.id,
          examId: report.examId,
          score: report.score,
          byType: report.byType,
          durationSec: report.durationSec,
          completedAt: nowIso,
        });
        for (const wrong of report.wrongItems) {
          await mistakesRepo.recordWrong(activeProfile.id, wrong.questionKey, nextAsk, nowIso);
        }
        await sessionsRepo.create({
          profileId: activeProfile.id,
          type: 'ioe',
          topicId: 'ioe',
          startedAt: nowIso,
          endedAt: nowIso,
          stars: Math.max(1, Math.round(report.accuracy * 5)),
          items: [],
        });
      } catch {
        // Ignore storage edge cases in preview/test runs
      }
    }

    navigate(`/ioe/exam/${encodeURIComponent(exam.examId)}/result`, {
      state: { report },
    });
  };

  const handleSwitchLevel = (lvl: '1' | '2' | '3') => {
    navigate(`/ioe/exam/level-${lvl}`);
  };

  const handleAudioGuide = () => {
    const text = `Bài thi thử IOE cấp ${examLevel} gồm ${exam.questionCount} câu. Bé làm lần lượt từng câu rồi bấm Nộp bài để xem báo cáo nhé.`;
    playGuideVi(`s25_guide_${examLevel}`, text, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <header className={styles.examHeader}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => navigate('/ioe?state=unlocked')}
              aria-label="Quay lại IOE Hub"
            >
              <img
                src={assetUrl('/img/ui/arrow_right.png')}
                alt=""
                className={styles.backIcon}
                aria-hidden="true"
              />
              <span className={styles.backLabel} aria-hidden="true">
                Quay lại
              </span>
            </button>

            <div>
              <h1 className={styles.title}>Thi thử IOE · Cấp {examLevel}</h1>
              <p className={styles.subtitle}>
                Đã làm {answeredCount}/{exam.questionCount} câu · Đề chuẩn cấu hình
              </p>
            </div>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.levelSwitch} role="group" aria-label="Chọn cấp đề thi thử">
              {(['1', '2', '3'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`${styles.levelPill} ${lvl === examLevel ? styles.levelPillActive : ''}`.trim()}
                  onClick={() => handleSwitchLevel(lvl)}
                  aria-pressed={lvl === examLevel}
                >
                  Cấp {lvl}
                </button>
              ))}
            </div>

            <div
              className={`${styles.clockBadge} ${isUrgent ? styles.clockUrgent : ''}`.trim()}
              aria-label={`Thời gian còn lại ${formatCountdown(secondsLeft)}`}
            >
              <IoeClockSvg urgent={isUrgent} className={styles.clockIcon} />
              <span className={styles.clockText}>{formatCountdown(secondsLeft)}</span>
            </div>

            <AudioButton
              mode="normal"
              state={guideState}
              onClick={handleAudioGuide}
              ariaLabel="Nghe hướng dẫn thi thử"
              label="Hướng dẫn"
            />
          </div>
        </header>

        <div className={styles.examBody}>
          <aside className={styles.palettePanel} aria-label="Danh sách câu hỏi">
            <div className={styles.paletteTop}>
              <span className={styles.paletteTitle}>Câu hỏi ({exam.questionCount})</span>
              <span className={styles.paletteCounter}>
                Câu {currentIdx + 1}/{exam.questionCount}
              </span>
            </div>

            <div className={styles.paletteGrid}>
              {exam.questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = answers[q.questionKey] !== undefined;
                return (
                  <button
                    key={q.questionKey}
                    type="button"
                    className={`${styles.qBubble} ${isAnswered ? styles.qBubbleDone : ''} ${isCurrent ? styles.qBubbleCurrent : ''}`.trim()}
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Câu ${idx + 1}${isAnswered ? ' đã trả lời' : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className={styles.paletteLegend}>
              <span className={styles.legendItem}>
                <i className={`${styles.dot} ${styles.dotCurrent}`} /> Đang xem
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.dot} ${styles.dotDone}`} /> Đã chọn
              </span>
            </div>
          </aside>

          <section className={styles.questionCard} aria-label="Nội dung câu hỏi thi thử">
            <div className={styles.qContent}>
              {currentQuestion ? (
                <IoeQuestionView
                  question={currentQuestion}
                  value={answers[currentQuestion.questionKey]}
                  onChange={handleSelectAnswer}
                  voiceRate={voiceRate}
                  compact
                />
              ) : null}
            </div>

            <div className={styles.navActions}>
              <Button
                variant="secondary"
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
              >
                Câu trước
              </Button>

              <div className={styles.navRightGroup}>
                {currentIdx < exam.questionCount - 1 ? (
                  <Button
                    variant="primary"
                    onClick={() => setCurrentIdx((i) => Math.min(exam.questionCount - 1, i + 1))}
                  >
                    Câu tiếp
                  </Button>
                ) : null}
                <Button
                  variant={currentIdx === exam.questionCount - 1 ? 'primary' : 'secondary'}
                  onClick={() => setViewState('submit')}
                >
                  Nộp bài
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {viewState === 'timeout' ? (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-labelledby="s25-timeout-title">
          <div className={styles.modalCard}>
            <IoeClockSvg urgent className={styles.modalClock} />
            <Mascot pose="hint" size="sm" />
            <h2 id="s25-timeout-title" className={styles.modalTitle}>
              Hết giờ làm bài rồi!
            </h2>
            <p className={styles.modalDesc}>
              Bé đã hoàn thành <strong>{answeredCount}/{exam.questionCount} câu</strong>. Bấm nút
              bên dưới để xem điểm và các kỹ năng cần luyện thêm nhé!
            </p>
            <div className={styles.modalActions}>
              <Button variant="primary" onClick={() => void handleSubmitExam()}>
                Xem kết quả ngay
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {viewState === 'submit' ? (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-labelledby="s25-submit-title">
          <div className={styles.modalCard}>
            <Mascot pose="cheer" size="sm" />
            <h2 id="s25-submit-title" className={styles.modalTitle}>
              Bé muốn nộp bài chứ?
            </h2>
            <p className={styles.modalDesc}>
              Bé đã trả lời <strong>{answeredCount}/{exam.questionCount} câu</strong>. Còn{' '}
              <strong>{formatCountdown(secondsLeft)}</strong> thời gian làm bài.
            </p>
            <div className={styles.modalActions}>
              <Button
                variant="secondary"
                onClick={() => {
                  setViewState('default');
                  if (searchParams.get('state')) {
                    setSearchParams({});
                  }
                }}
              >
                Làm tiếp
              </Button>
              <Button variant="primary" onClick={() => void handleSubmitExam()}>
                Chấm điểm ngay
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
