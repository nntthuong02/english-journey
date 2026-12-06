import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { QuizChoiceVisualSvg, StorySceneSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Mascot,
  PictureCard,
  type AudioButtonState,
  type PictureCardState,
} from '../../components';
import { getTopicById } from '../../content';
import { sessionsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { LessonHeader } from '../shared/LessonHeader';
import {
  buildWordLookup,
  normalizeWordToken,
  playGuideVi,
  resolveStory,
} from '../shared/storyHelpers';
import styles from './StoryQuizScreen.module.css';

type QuizViewState = 'default' | 'correct' | 'wrong';

const TYPE_LABELS: Record<string, string> = {
  who: 'Who? · Hỏi về nhân vật',
  where: 'Where? · Hỏi về nơi chốn',
  what: 'What? · Hỏi về sự việc',
  how_many: 'How many? · Hỏi số lượng',
  feeling: 'Feeling? · Hỏi cảm xúc',
};

function parseQuizState(raw: string | null): QuizViewState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'correct' || lower === 'wrong') return lower;
  return 'default';
}

export function StoryQuizScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const story = useMemo(() => resolveStory(id), [id]);
  const topic = useMemo(() => getTopicById(story.topic), [story.topic]);
  const wordLookup = useMemo(() => buildWordLookup(), []);
  const paramState = parseQuizState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<QuizViewState>(paramState);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [questionAudioState, setQuestionAudioState] = useState<AudioButtonState>('idle');
  const quizStartedAtRef = useRef(nowIso());
  const quizSavedRef = useRef(false);

  const quizItems = story.quiz;
  const activeQuiz = quizItems[questionIdx] ?? quizItems[0];

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setStatus(paramState);
    if (!activeQuiz) return;
    if (paramState === 'correct') {
      setSelectedIdx(activeQuiz.answer);
    } else if (paramState === 'wrong') {
      const wrongIdx = activeQuiz.options.findIndex((_, i) => i !== activeQuiz.answer);
      setSelectedIdx(wrongIdx >= 0 ? wrongIdx : 0);
    } else {
      setSelectedIdx(null);
    }
  }, [activeQuiz, paramState, story.id]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  if (!activeQuiz) {
    return (
      <main className={styles.screen}>
        <div className={styles.container}>
          <LessonHeader
            title={story.title}
            subtitle="Câu hỏi sau truyện"
            progressValue={1}
            progressMax={1}
            audioState={guideState}
            onBack={() => navigate(`/story/${story.id}`)}
            onAudioGuide={() =>
              playGuideVi(
                `s15_${story.id}`,
                'Bé hãy chuyển sang xếp tranh Picture Map nhé.',
                guideState,
                setGuideState,
              )
            }
          />
          <section className={styles.cardShell}>
            <Button variant="primary" onClick={() => navigate(`/story/${story.id}/picture-map`)}>
              Sang Picture Map
            </Button>
          </section>
        </div>
      </main>
    );
  }

  const handlePlayQuestion = () => {
    if (questionAudioState === 'playing') {
      player.stop();
      setQuestionAudioState('idle');
      return;
    }
    setQuestionAudioState('playing');
    void player
      .play(`quiz_${story.id}_${questionIdx}`, {
        kind: 'story',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: activeQuiz.q,
        onEnd: () => setQuestionAudioState('idle'),
        onError: () => setQuestionAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setQuestionAudioState('idle');
      });
  };

  const handleChooseOption = (idx: number) => {
    setSelectedIdx(idx);
    const isCorrect = idx === activeQuiz.answer;
    setStatus(isCorrect ? 'correct' : 'wrong');

    const rawOpt = activeQuiz.options[idx] ?? '';
    const spoken = rawOpt.startsWith('img:') ? rawOpt.slice(4).replace(/_/g, ' ') : rawOpt;
    void player.play(`quiz_opt_${idx}`, {
      kind: 'sentence',
      lang: 'en-US',
      rate: preferredVoiceRate,
      text: spoken,
    });
  };

  const findOptionWordImage = (optionText: string): { label: string; src: string | null } => {
    if (optionText.startsWith('img:')) {
      const wordId = optionText.slice(4).trim();
      const matched = wordLookup.get(wordId.toLowerCase());
      return {
        label: matched?.word ?? wordId.replace(/_/g, ' '),
        src: matched ? getWordImageSrc(matched) : `/img/words/${wordId}.webp`,
      };
    }

    const tokens = optionText.split(/\s+/).map(normalizeWordToken).filter(Boolean);
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const found = wordLookup.get(tokens[i]);
      if (found) {
        const src = getWordImageSrc(found);
        if (src) {
          return { label: optionText, src };
        }
      }
    }
    return { label: optionText, src: null };
  };

  const isImgQuiz = activeQuiz.options.every((opt) => opt.startsWith('img:'));
  const typeLabel = TYPE_LABELS[activeQuiz.type] ?? 'Câu hỏi đọc hiểu';

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={story.title}
          subtitle={`Câu hỏi sau truyện · ${topic?.titleVi ?? story.topic.toUpperCase()}`}
          progressValue={questionIdx + 1}
          progressMax={quizItems.length}
          progressLabel="Tiến độ câu hỏi"
          audioState={guideState}
          onBack={() => navigate(`/story/${story.id}`)}
          onAudioGuide={() =>
            playGuideVi(
              `s15_${story.id}`,
              `${activeQuiz.qVi} Bé hãy chạm vào đáp án đúng theo nội dung truyện nhé.`,
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại đọc truyện ${story.title}`}
        />

        <section className={styles.cardShell} aria-label="Câu hỏi hiểu truyện">
          <div className={styles.quizTopRow}>
            <div className={styles.questionBox}>
              <div className={styles.typePill}>
                <QuizChoiceVisualSvg type={activeQuiz.type} className={styles.typeSvg} />
                <span>{typeLabel}</span>
              </div>
              <div className={styles.questionLine}>
                <AudioButton
                  mode="normal"
                  state={questionAudioState}
                  onClick={handlePlayQuestion}
                  ariaLabel="Nghe câu hỏi tiếng Anh"
                />
                <div>
                  <h2 className={styles.questionEn} lang="en">
                    {activeQuiz.q}
                  </h2>
                  <p className={styles.questionVi}>{activeQuiz.qVi}</p>
                </div>
              </div>
            </div>

            <div className={styles.storyThumbWrap}>
              <StorySceneSvg
                storyId={story.id}
                topicId={story.topic}
                pageNumber={story.pages[0]?.n ?? 1}
                pageText={story.pages[0]?.text ?? ''}
                title={story.title}
                className={styles.storyThumbSvg}
              />
            </div>
          </div>

          <div
            className={`${styles.optionsGrid} ${isImgQuiz ? styles.imgGrid : styles.textGrid}`}
            role="group"
            aria-label="Các lựa chọn trả lời"
          >
            {activeQuiz.options.map((opt, idx) => {
              const isPicked = selectedIdx === idx;
              let cardState: PictureCardState = 'default';
              if (isPicked && status === 'correct') cardState = 'correct';
              else if (isPicked && status === 'wrong') cardState = 'wrong';
              else if (isPicked) cardState = 'selected';

              const media = findOptionWordImage(opt);

              if (isImgQuiz) {
                return (
                  <PictureCard
                    key={`${opt}-${idx}`}
                    label={media.label}
                    imageSrc={media.src}
                    showLabel
                    state={cardState}
                    onClick={() => handleChooseOption(idx)}
                    className={styles.pictureChoice}
                  />
                );
              }

              return (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  className={`${styles.choiceCard} ${cardState === 'correct' ? styles.choiceCorrect : ''} ${cardState === 'wrong' ? styles.choiceWrong : ''}`}
                  onClick={() => handleChooseOption(idx)}
                  aria-pressed={isPicked}
                >
                  <span className={styles.choiceBadge}>{String.fromCharCode(65 + idx)}</span>
                  <div className={styles.choiceIconBox}>
                    <QuizChoiceVisualSvg
                      type={activeQuiz.type}
                      className={styles.choiceVisualSvg}
                    />
                  </div>
                  <span className={styles.choiceText} lang="en">
                    {opt}
                  </span>
                  {cardState === 'correct' ? (
                    <img
                      src={assetUrl('/img/ui/check.png')}
                      alt=""
                      className={styles.resultIcon}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className={styles.bottomRow}>
            <div className={styles.feedbackCol}>
              {status === 'correct' ? (
                <div className={styles.toastWithMascot}>
                  <Mascot pose="cheer" size="sm" />
                  <FeedbackToast
                    variant="correct"
                    message="Chính xác! Bé nhớ nội dung truyện rất tốt!"
                  />
                </div>
              ) : null}
              {status === 'wrong' ? (
                <div className={styles.toastWithMascot}>
                  <Mascot pose="hint" size="sm" />
                  <FeedbackToast
                    variant="try-again"
                    message="Chưa đúng rồi! Bé nhớ lại trang truyện rồi chọn lại nhé."
                  />
                </div>
              ) : null}
            </div>

            <div className={styles.actionsCol}>
              {status === 'wrong' ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSelectedIdx(null);
                    setStatus('default');
                  }}
                >
                  Thử lại
                </Button>
              ) : null}

              {questionIdx < quizItems.length - 1 ? (
                <Button
                  variant="primary"
                  onClick={() => {
                    setQuestionIdx((i) => i + 1);
                    setSelectedIdx(null);
                    setStatus('default');
                  }}
                >
                  Câu tiếp theo
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => {
                    if (activeProfile && !searchParams.has('state') && !quizSavedRef.current) {
                      quizSavedRef.current = true;
                      void sessionsRepo.create({
                        profileId: activeProfile.id,
                        type: 'story-quiz',
                        topicId: `story_quiz_${story.id}`,
                        startedAt: quizStartedAtRef.current,
                        endedAt: nowIso(),
                        stars: 0,
                        items: quizItems.map((q) => ({
                          wordId: q.q,
                          correct: true,
                        })),
                      });
                    }
                    navigate(`/story/${story.id}/picture-map`);
                  }}
                >
                  Sang Picture Map
                </Button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
