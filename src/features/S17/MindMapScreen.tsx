import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  BranchFeelingSvg,
  BranchWhatSvg,
  BranchWhereSvg,
  BranchWhoSvg,
  PrintPdfSvg,
  StorySceneSvg,
} from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, FeedbackToast, type AudioButtonState } from '../../components';
import { getTopicById } from '../../content';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi, resolveStory } from '../shared/storyHelpers';
import styles from './MindMapScreen.module.css';

type MindMapState = 'full' | 'filling';

const BRANCH_VI: Record<string, string> = {
  who: 'Nhân vật (Who?)',
  where: 'Địa điểm (Where?)',
  what: 'Sự việc (What?)',
  feeling: 'Cảm xúc (Feeling?)',
};

function parseMindMapState(raw: string | null): MindMapState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'filling' || lower === 'edit' || lower === 'editing') return 'filling';
  return 'full';
}

function renderBranchIcon(key: string) {
  switch (key.toLowerCase()) {
    case 'who':
      return <BranchWhoSvg className={styles.branchIcon} />;
    case 'where':
      return <BranchWhereSvg className={styles.branchIcon} />;
    case 'feeling':
      return <BranchFeelingSvg className={styles.branchIcon} />;
    default:
      return <BranchWhatSvg className={styles.branchIcon} />;
  }
}

export function MindMapScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const story = useMemo(() => resolveStory(id), [id]);
  const topic = useMemo(() => getTopicById(story.topic), [story.topic]);
  const paramState = parseMindMapState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const branches = story.mindMap.branches;
  const [mode, setMode] = useState<MindMapState>(paramState);
  const [filledMap, setFilledMap] = useState<Record<string, boolean>>({});
  const [activeBranchKey, setActiveBranchKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    setMode(paramState);
    const nextFilled: Record<string, boolean> = {};
    branches.forEach((b, idx) => {
      nextFilled[b.key] = paramState === 'full' ? true : idx < 2;
    });
    setFilledMap(nextFilled);
    setActiveBranchKey(
      paramState === 'filling' ? (branches[2]?.key ?? branches[0]?.key ?? null) : null,
    );
    setFeedback('idle');
  }, [branches, paramState, story.id]);

  useEffect(() => {
    void hydrate();
    return () => {
      player.stop();
    };
  }, [hydrate]);

  const chipPool = useMemo(() => {
    const missingItems = branches
      .filter((b) => !filledMap[b.key])
      .map((b) => ({
        branchKey: b.key,
        text: b.items[0] ?? b.label,
      }));
    const extras = [
      { branchKey: 'extra_1', text: 'at the beach' },
      { branchKey: 'extra_2', text: 'sleepy' },
    ].filter((ex) => !missingItems.some((m) => m.text === ex.text));
    return [...missingItems, ...extras.slice(0, 2)];
  }, [branches, filledMap]);

  const handleTapBranch = (branchKey: string, spokenText: string) => {
    if (mode === 'filling' && !filledMap[branchKey]) {
      setActiveBranchKey(branchKey);
      return;
    }
    void player.play(`mindmap_${story.id}_${branchKey}`, {
      kind: 'sentence',
      lang: 'en-US',
      rate: preferredVoiceRate,
      text: spokenText,
    });
  };

  const handlePickChip = (chip: { branchKey: string; text: string }) => {
    const targetKey = activeBranchKey ?? branches.find((b) => !filledMap[b.key])?.key;
    if (!targetKey) return;

    if (chip.branchKey === targetKey) {
      const updated = { ...filledMap, [targetKey]: true };
      setFilledMap(updated);
      setFeedback('correct');
      const nextOpen = branches.find((b) => !updated[b.key]);
      setActiveBranchKey(nextOpen ? nextOpen.key : null);
      void player.play(`mindmap_chip_${chip.branchKey}`, {
        kind: 'word',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: chip.text,
      });
    } else {
      setFeedback('wrong');
    }
  };

  const filledCount = branches.filter((b) => filledMap[b.key]).length;
  const leftBranches = branches.filter((_, i) => i % 2 === 0);
  const rightBranches = branches.filter((_, i) => i % 2 === 1);

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={story.title}
          subtitle={`Mind Map · Sơ đồ tư duy câu chuyện (${topic?.titleVi ?? story.topic.toUpperCase()})`}
          progressValue={filledCount}
          progressMax={branches.length}
          progressLabel="Tiến độ điền sơ đồ"
          audioState={guideState}
          onBack={() => navigate(`/story/${story.id}/picture-map`)}
          onAudioGuide={() =>
            playGuideVi(
              `s17_${story.id}`,
              'Bé hãy quan sát sơ đồ tư duy với 4 nhánh Ai, Ở đâu, Làm gì và Cảm xúc. Chạm từng nhánh để nghe hoặc tự điền nhánh còn thiếu nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại Picture Map ${story.title}`}
        />

        <section className={styles.cardShell} aria-label="Sơ đồ tư duy truyện">
          <div className={styles.topRow}>
            <div className={styles.modePills} role="group" aria-label="Chế độ sơ đồ">
              <button
                type="button"
                className={`${styles.modePill} ${mode === 'full' ? styles.modePillActive : ''}`}
                onClick={() => {
                  setMode('full');
                  const allTrue: Record<string, boolean> = {};
                  branches.forEach((b) => {
                    allTrue[b.key] = true;
                  });
                  setFilledMap(allTrue);
                  setActiveBranchKey(null);
                  setFeedback('idle');
                }}
              >
                Sơ đồ đầy đủ
              </button>
              <button
                type="button"
                className={`${styles.modePill} ${mode === 'filling' ? styles.modePillActive : ''}`}
                onClick={() => {
                  setMode('filling');
                  const partial: Record<string, boolean> = {};
                  branches.forEach((b, idx) => {
                    partial[b.key] = idx < 2;
                  });
                  setFilledMap(partial);
                  setActiveBranchKey(branches[2]?.key ?? branches[0]?.key ?? null);
                  setFeedback('idle');
                }}
              >
                Đang điền nhánh
              </button>
            </div>

            <span className={styles.helperText}>
              {mode === 'filling'
                ? 'Chọn một nhánh đang mở rồi chạm thẻ từ bên dưới để điền'
                : 'Chạm vào từng nhánh để nghe lại chi tiết truyện'}
            </span>
          </div>

          <div className={styles.mapStage}>
            {/* Decorative SVG mind-map connectors */}
            <svg
              className={styles.connectorSvg}
              viewBox="0 0 1000 380"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M500 190 C380 190 340 86 240 86"
                fill="none"
                stroke="#2F80ED"
                strokeWidth="6"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
              <path
                d="M500 190 C620 190 660 86 760 86"
                fill="none"
                stroke="#27AE60"
                strokeWidth="6"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
              <path
                d="M500 190 C380 190 340 294 240 294"
                fill="none"
                stroke="#FFB020"
                strokeWidth="6"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
              <path
                d="M500 190 C620 190 660 294 760 294"
                fill="none"
                stroke="#FF7B9C"
                strokeWidth="6"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
            </svg>

            <div className={styles.branchCol}>
              {leftBranches.map((branch) => {
                const isFilled = Boolean(filledMap[branch.key]);
                const isActive = activeBranchKey === branch.key;
                const spoken = `${branch.label} ${branch.items.join(', ')}`;
                return (
                  <button
                    key={branch.key}
                    type="button"
                    className={`${styles.branchCard} ${styles[`branch_${branch.key}`] ?? ''} ${!isFilled ? styles.branchEmpty : ''} ${isActive ? styles.branchActive : ''}`}
                    onClick={() => handleTapBranch(branch.key, spoken)}
                  >
                    <div className={styles.branchHead}>
                      {renderBranchIcon(branch.key)}
                      <span className={styles.branchTitle}>
                        {BRANCH_VI[branch.key] ?? branch.label}
                      </span>
                    </div>
                    {isFilled ? (
                      <div className={styles.chipsWrap}>
                        {branch.items.map((item) => (
                          <span key={item} className={styles.itemChip} lang="en">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className={styles.blankSlot}>
                        {isActive ? 'Đang chọn: chạm thẻ bên dưới' : '? Chạm để điền nhánh này'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className={styles.centerNode}>
              <div className={styles.centerThumb}>
                <StorySceneSvg
                  storyId={story.id}
                  topicId={story.topic}
                  pageNumber={1}
                  pageText={story.pages[0]?.text ?? ''}
                  title={story.title}
                  className={styles.centerSvg}
                />
              </div>
              <span className={styles.centerLabel} lang="en">
                {story.mindMap.center.label}
              </span>
            </div>

            <div className={styles.branchCol}>
              {rightBranches.map((branch) => {
                const isFilled = Boolean(filledMap[branch.key]);
                const isActive = activeBranchKey === branch.key;
                const spoken = `${branch.label} ${branch.items.join(', ')}`;
                return (
                  <button
                    key={branch.key}
                    type="button"
                    className={`${styles.branchCard} ${styles[`branch_${branch.key}`] ?? ''} ${!isFilled ? styles.branchEmpty : ''} ${isActive ? styles.branchActive : ''}`}
                    onClick={() => handleTapBranch(branch.key, spoken)}
                  >
                    <div className={styles.branchHead}>
                      {renderBranchIcon(branch.key)}
                      <span className={styles.branchTitle}>
                        {BRANCH_VI[branch.key] ?? branch.label}
                      </span>
                    </div>
                    {isFilled ? (
                      <div className={styles.chipsWrap}>
                        {branch.items.map((item) => (
                          <span key={item} className={styles.itemChip} lang="en">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className={styles.blankSlot}>
                        {isActive ? 'Đang chọn: chạm thẻ bên dưới' : '? Chạm để điền nhánh này'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {mode === 'filling' && filledCount < branches.length ? (
            <div className={styles.fillTray} role="group" aria-label="Thẻ từ điền sơ đồ">
              <span className={styles.trayPrompt}>
                Điền cho nhánh{' '}
                <strong>
                  {activeBranchKey ? (BRANCH_VI[activeBranchKey] ?? activeBranchKey) : ''}
                </strong>
                :
              </span>
              <div className={styles.trayChips}>
                {chipPool.map((chip) => (
                  <button
                    key={chip.text}
                    type="button"
                    className={styles.trayChipBtn}
                    onClick={() => handlePickChip(chip)}
                    lang="en"
                  >
                    {chip.text}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.bottomBar}>
            <div className={styles.feedbackSlot}>
              {feedback === 'correct' ? (
                <FeedbackToast variant="correct" message="Hay quá! Bé đã điền đúng nhánh sơ đồ!" />
              ) : null}
              {feedback === 'wrong' ? (
                <FeedbackToast
                  variant="try-again"
                  message="Thẻ đó chưa hợp với nhánh này, bé chọn thẻ khác nhé!"
                />
              ) : null}
            </div>

            <div className={styles.ctaGroup}>
              <Button
                variant="secondary"
                onClick={() => window.print()}
                aria-label="In phiếu Mind Map ra PDF"
              >
                <span className={styles.printBtnInner}>
                  <PrintPdfSvg className={styles.printIcon} />
                  <span>In phiếu (PDF)</span>
                </span>
              </Button>
              <Button variant="primary" onClick={() => navigate(`/story/${story.id}/retell`)}>
                Sang Kể lại truyện
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
