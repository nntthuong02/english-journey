import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import {
  completeStudySession,
  recordWordSrsPractice,
  resolveProfileVoiceRate,
} from '../../app/studySessionHelpers';
import { player } from '../../audio';
import { Button, FeedbackToast, WordImage, type AudioButtonState } from '../../components';
import { getTopicById, getWordsByTopic, loadTopics, loadWords } from '../../content';
import type { SessionItemRecord } from '../../db/types';
import { checkExerciseAnswer, generateL5, generateL6 } from '../../practice';
import { LessonHeader } from '../shared/LessonHeader';
import { buildPracticeTypeUrl, PRACTICE_TYPE_OPTIONS } from '../shared/practiceTypes';
import styles from './MatchScreen.module.css';

type MatchLevel = 'L5' | 'L6';
type MatchViewState = 'default' | 'dragging' | 'matched' | 'wrong';

interface ConnectionLine {
  leftPairId: string;
  rightPairId: string;
  status: 'pending' | 'correct' | 'wrong';
}

interface BoardCoords {
  width: number;
  height: number;
  leftAnchors: Record<string, { x: number; y: number }>;
  rightAnchors: Record<string, { x: number; y: number }>;
}

function parseMatchLevel(raw: string | null): MatchLevel {
  return (raw ?? '').toUpperCase() === 'L6' ? 'L6' : 'L5';
}

function parseTopicId(topicParam: string | null, sessionId: string): string {
  if (topicParam?.trim()) return topicParam.trim();
  const match = sessionId.match(/^(t\d{2})/i);
  return match ? match[1].toLowerCase() : 't05';
}

function parseViewState(raw: string | null): MatchViewState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'dragging' || lower === 'matched' || lower === 'wrong') {
    return lower;
  }
  return 'default';
}

export function MatchScreen() {
  const { sessionId = 't05-match' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const level = parseMatchLevel(searchParams.get('level'));
  const resolvedTopicId = parseTopicId(searchParams.get('topic'), sessionId);
  const hasPreviewState = searchParams.has('state');
  const paramState = parseViewState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const topics = useMemo(() => loadTopics(), []);
  const allWords = useMemo(() => loadWords(), []);
  const topic = useMemo(
    () => getTopicById(resolvedTopicId) ?? topics[0],
    [resolvedTopicId, topics],
  );
  const matchPool = useMemo(() => {
    const words = topic ? getWordsByTopic(topic.id) : allWords;
    const withImg = words.filter((w) => w.image.kind !== 'none' && w.image.file !== null);
    return withImg.length >= 3 ? withImg : words;
  }, [topic, allWords]);

  const [roundIdx, setRoundIdx] = useState(0);
  const exercise = useMemo(() => {
    const offset = (roundIdx * 3) % Math.max(1, matchPool.length);
    const rotated = [...matchPool.slice(offset), ...matchPool.slice(0, offset)];
    const seed = `${sessionId}_${level}_${roundIdx}`;
    return level === 'L6' ? generateL6(rotated, seed, 3) : generateL5(rotated, seed, 3);
  }, [matchPool, roundIdx, sessionId, level]);

  const [connections, setConnections] = useState<Record<string, string>>({});
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [viewState, setViewState] = useState<MatchViewState>(paramState);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [boardCoords, setBoardCoords] = useState<BoardCoords | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rightBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const draggingLeftRef = useRef<{
    pairId: string;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const sessionStartedAtRef = useRef<string>(new Date().toISOString());
  const checkedRoundsRef = useRef<Set<number>>(new Set());
  const sessionItemsRef = useRef<SessionItemRecord[]>([]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    sessionStartedAtRef.current = new Date().toISOString();
    checkedRoundsRef.current.clear();
    sessionItemsRef.current = [];
    setRoundIdx(0);
  }, [sessionId, level, resolvedTopicId]);

  // Apply ?state= presets or reset on exercise change
  useEffect(() => {
    setViewState(paramState);
    setDragPoint(null);

    if (paramState === 'matched') {
      const full: Record<string, string> = {};
      for (const item of exercise.leftItems) {
        full[item.pairId] = item.pairId;
      }
      setConnections(full);
      setSelectedLeftId(null);
    } else if (paramState === 'wrong') {
      const firstLeft = exercise.leftItems[0]?.pairId;
      const wrongRight =
        exercise.rightItems.find((r) => r.pairId !== firstLeft)?.pairId ?? firstLeft;
      setConnections(firstLeft && wrongRight ? { [firstLeft]: wrongRight } : {});
      setSelectedLeftId(null);
    } else if (paramState === 'dragging') {
      setConnections({});
      setSelectedLeftId(exercise.leftItems[0]?.pairId ?? null);
    } else {
      setConnections({});
      setSelectedLeftId(null);
    }
  }, [exercise, paramState]);

  const measureBoard = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const boardRect = boardEl.getBoundingClientRect();
    if (boardRect.width === 0 || boardRect.height === 0) return;

    const leftAnchors: Record<string, { x: number; y: number }> = {};
    for (const item of exercise.leftItems) {
      const el = leftBtnRefs.current[item.pairId];
      if (el) {
        const r = el.getBoundingClientRect();
        leftAnchors[item.pairId] = {
          x: r.right - boardRect.left,
          y: r.top + r.height / 2 - boardRect.top,
        };
      }
    }

    const rightAnchors: Record<string, { x: number; y: number }> = {};
    for (const item of exercise.rightItems) {
      const el = rightBtnRefs.current[item.pairId];
      if (el) {
        const r = el.getBoundingClientRect();
        rightAnchors[item.pairId] = {
          x: r.left - boardRect.left,
          y: r.top + r.height / 2 - boardRect.top,
        };
      }
    }

    setBoardCoords({
      width: boardRect.width,
      height: boardRect.height,
      leftAnchors,
      rightAnchors,
    });
  }, [exercise]);

  useEffect(() => {
    measureBoard();
    window.addEventListener('resize', measureBoard);
    return () => window.removeEventListener('resize', measureBoard);
  }, [measureBoard]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const title = level === 'L6' ? 'Match word parts' : 'Match words and pictures';
  const subtitle = level === 'L6' ? 'Nối nửa từ với hình đúng' : 'Nối từ với hình đúng';

  const handleAudioGuide = () => {
    if (guideState === 'playing') {
      player.stop();
      setGuideState('idle');
      return;
    }
    setGuideState('playing');
    void player
      .play(`s05_guide_${level}`, {
        kind: 'vi',
        lang: 'vi-VN',
        text: `${subtitle}. Chạm hoặc kéo từ cột trái sang hình ở cột phải nhé.`,
        onEnd: () => setGuideState('idle'),
        onError: () => setGuideState('idle'),
      })
      .then((res) => {
        if (!res.ok) setGuideState('idle');
      });
  };

  const connectPair = (leftPairId: string, rightPairId: string) => {
    if (viewState === 'matched') return;
    setConnections((prev) => {
      const next = { ...prev };
      // Ensure 1-to-1 connection: clear previous left using same rightPairId
      for (const [k, v] of Object.entries(next)) {
        if (v === rightPairId) {
          delete next[k];
        }
      }
      next[leftPairId] = rightPairId;
      return next;
    });
    setSelectedLeftId(null);
    setViewState('default');
  };

  const handleLeftClick = (pairId: string) => {
    if (viewState === 'matched') return;
    const item = exercise.leftItems.find((i) => i.pairId === pairId);
    if (item) {
      const audioId = preferredVoiceRate === 'slow' ? item.audio.slow : item.audio.normal;
      void player.play(audioId, {
        kind: 'word',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: 'label' in item ? item.label : item.fullWord,
      });
    }
    setSelectedLeftId((prev) => (prev === pairId ? null : pairId));
    setViewState('dragging');
  };

  const handleRightClick = (rightPairId: string) => {
    if (viewState === 'matched') return;
    if (selectedLeftId) {
      connectPair(selectedLeftId, rightPairId);
    }
  };

  const handlePointerDownLeft = (pairId: string, event: React.PointerEvent<HTMLButtonElement>) => {
    if (viewState === 'matched' || event.button !== 0) return;
    draggingLeftRef.current = {
      pairId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  };

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const drag = draggingLeftRef.current;
      if (!drag) return;
      if (!drag.moved) {
        const dist = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
        if (dist < 6) return;
        drag.moved = true;
        setSelectedLeftId(drag.pairId);
      }
      const boardRect = boardRef.current?.getBoundingClientRect();
      if (!boardRect) return;
      setViewState('dragging');
      setDragPoint({
        x: event.clientX - boardRect.left,
        y: event.clientY - boardRect.top,
      });
    };

    const handlePointerUp = (event: PointerEvent) => {
      const drag = draggingLeftRef.current;
      if (!drag) return;
      draggingLeftRef.current = null;
      setDragPoint(null);

      if (!drag.moved) {
        return;
      }

      const targetEl = document.elementFromPoint(event.clientX, event.clientY);
      const rightBtn = targetEl?.closest<HTMLElement>('[data-right-pair-id]');
      const rightPairId = rightBtn?.dataset.rightPairId;
      if (rightPairId) {
        connectPair(drag.pairId, rightPairId);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  });

  const handleCheck = () => {
    if (Object.keys(connections).length < exercise.leftItems.length) {
      setViewState('wrong');
      return;
    }
    const result = checkExerciseAnswer(exercise, connections);
    if (result.correct) {
      void player.play('great_job', {
        kind: 'word',
        lang: 'en-US',
        rate: 'normal',
        text: 'Great job!',
      });
    }

    if (!hasPreviewState && !checkedRoundsRef.current.has(roundIdx)) {
      checkedRoundsRef.current.add(roundIdx);
      for (const pair of exercise.pairs) {
        const pairCorrect = connections[pair.pairId] === pair.pairId;
        sessionItemsRef.current.push({
          wordId: pair.wordId,
          level,
          correct: pairCorrect,
          attempts: 1,
        });
        if (activeProfile) {
          void recordWordSrsPractice(
            activeProfile.id,
            pair.wordId,
            level,
            pairCorrect,
            [],
            new Date(),
          );
        }
      }
    }

    setViewState(result.correct ? 'matched' : 'wrong');
  };

  const handleNext = async () => {
    const activeId = topic?.id ?? resolvedTopicId;
    if (roundIdx === 0 && level === 'L5') {
      setRoundIdx(1);
      setViewState('default');
      return;
    }
    if (activeProfile && !hasPreviewState) {
      const result = await completeStudySession({
        profileId: activeProfile.id,
        type: 'match',
        topicId: activeId,
        startedAt: sessionStartedAtRef.current,
        items: sessionItemsRef.current,
        grantSticker: true,
      });
      navigate(
        `/practice/${encodeURIComponent(sessionId)}/done?topic=${encodeURIComponent(activeId)}&stars=${result.stars}&sticker=${result.isNewSticker ? '1' : '0'}`,
      );
      return;
    }
    navigate(
      `/practice/${encodeURIComponent(sessionId)}/done?topic=${encodeURIComponent(activeId)}`,
    );
  };

  // Build SVG lines with measured coords or clean fallback coordinates
  const svgWidth = boardCoords?.width ?? 640;
  const svgHeight = boardCoords?.height ?? 320;
  const getLeftCoord = (pairId: string, idx: number) =>
    boardCoords?.leftAnchors[pairId] ?? {
      x: Math.round(svgWidth * 0.34),
      y: Math.round(((idx + 0.5) / exercise.leftItems.length) * svgHeight),
    };
  const getRightCoord = (pairId: string, idx: number) =>
    boardCoords?.rightAnchors[pairId] ?? {
      x: Math.round(svgWidth * 0.66),
      y: Math.round(((idx + 0.5) / exercise.rightItems.length) * svgHeight),
    };

  const lineList: ConnectionLine[] = Object.entries(connections).map(
    ([leftPairId, rightPairId]) => {
      if (viewState === 'matched') {
        return { leftPairId, rightPairId, status: 'correct' };
      }
      if (viewState === 'wrong') {
        return {
          leftPairId,
          rightPairId,
          status: leftPairId === rightPairId ? 'correct' : 'wrong',
        };
      }
      return { leftPairId, rightPairId, status: 'pending' };
    },
  );

  const activeTopicId = topic?.id ?? resolvedTopicId;
  const matchedCount = Object.keys(connections).length;
  const totalPairs = exercise.leftItems.length;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={title}
          subtitle={subtitle}
          progressValue={viewState === 'matched' ? totalPairs : Math.max(1, matchedCount)}
          progressMax={totalPairs}
          progressLabel={`Đã nối ${matchedCount} trên ${totalPairs} cặp`}
          audioState={guideState}
          onBack={() => navigate(`/topic/${activeTopicId}`)}
          onAudioGuide={handleAudioGuide}
          backAriaLabel={`Quay lại đảo ${topic?.title ?? activeTopicId}`}
        />

        <section className={styles.cardShell} aria-label={title}>
          <div className={styles.topRow}>
            <div>
              <h2 className={styles.promptTitle} lang="en">
                {title}
              </h2>
              <p className={styles.promptSub}>{subtitle}</p>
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

          <div ref={boardRef} className={styles.board}>
            <svg
              className={styles.lineOverlay}
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              {lineList.map((conn) => {
                const lIdx = exercise.leftItems.findIndex((i) => i.pairId === conn.leftPairId);
                const rIdx = exercise.rightItems.findIndex((i) => i.pairId === conn.rightPairId);
                if (lIdx < 0 || rIdx < 0) return null;
                const p1 = getLeftCoord(conn.leftPairId, lIdx);
                const p2 = getRightCoord(conn.rightPairId, rIdx);
                const colorClass =
                  conn.status === 'correct'
                    ? styles.lineCorrect
                    : conn.status === 'wrong'
                      ? styles.lineWrong
                      : styles.lineDragging;
                return (
                  <g key={`${conn.leftPairId}-${conn.rightPairId}`} className={colorClass}>
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      className={styles.connectorStroke}
                      strokeDasharray={conn.status === 'pending' ? '10 6' : undefined}
                    />
                    <circle cx={p1.x} cy={p1.y} r="10" className={styles.connectorEndpoint} />
                    <circle cx={p2.x} cy={p2.y} r="10" className={styles.connectorEndpoint} />
                  </g>
                );
              })}

              {viewState === 'dragging' && selectedLeftId && !connections[selectedLeftId]
                ? (() => {
                    const lIdx = exercise.leftItems.findIndex((i) => i.pairId === selectedLeftId);
                    if (lIdx < 0) return null;
                    const p1 = getLeftCoord(selectedLeftId, lIdx);
                    const p2 = dragPoint ?? {
                      x: Math.round((p1.x + svgWidth * 0.66) / 2),
                      y: p1.y,
                    };
                    return (
                      <g className={styles.lineDragging}>
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          className={styles.connectorStroke}
                          strokeDasharray="10 6"
                        />
                        <circle cx={p1.x} cy={p1.y} r="10" className={styles.connectorEndpoint} />
                        <circle cx={p2.x} cy={p2.y} r="10" className={styles.connectorEndpoint} />
                      </g>
                    );
                  })()
                : null}
            </svg>

            <div className={styles.leftCol} role="group" aria-label="Cột từ bên trái">
              {exercise.leftItems.map((item) => {
                const label = 'label' in item ? item.label : item.cue;
                const isSelected = selectedLeftId === item.pairId;
                const connectedRight = connections[item.pairId];
                const isWrong =
                  viewState === 'wrong' && connectedRight && connectedRight !== item.pairId;
                const isCorrect =
                  viewState === 'matched' ||
                  (viewState === 'wrong' && connectedRight === item.pairId);

                return (
                  <button
                    key={item.pairId}
                    ref={(el) => {
                      leftBtnRefs.current[item.pairId] = el;
                    }}
                    type="button"
                    data-left-pair-id={item.pairId}
                    className={`${styles.wordPill} ${isSelected ? styles.pillSelected : ''} ${isCorrect ? styles.pillCorrect : ''} ${isWrong ? styles.pillWrong : ''}`.trim()}
                    onClick={() => handleLeftClick(item.pairId)}
                    onPointerDown={(e) => handlePointerDownLeft(item.pairId, e)}
                    aria-pressed={isSelected || Boolean(connectedRight)}
                    lang="en"
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className={styles.centerSpacer} aria-hidden="true" />

            <div className={styles.rightCol} role="group" aria-label="Cột hình ảnh bên phải">
              {exercise.rightItems.map((item) => {
                const connectedLeft = Object.entries(connections).find(
                  ([, rId]) => rId === item.pairId,
                )?.[0];
                const isWrong =
                  viewState === 'wrong' && connectedLeft && connectedLeft !== item.pairId;
                const isCorrect =
                  viewState === 'matched' ||
                  (viewState === 'wrong' && connectedLeft === item.pairId);

                const imgSrc =
                  item.image.kind !== 'none' && item.image.file
                    ? `/img/words/${item.image.file}.webp`
                    : null;

                return (
                  <button
                    key={item.pairId}
                    ref={(el) => {
                      rightBtnRefs.current[item.pairId] = el;
                    }}
                    type="button"
                    data-right-pair-id={item.pairId}
                    className={`${styles.pictureTarget} ${connectedLeft ? styles.targetConnected : ''} ${isCorrect ? styles.pillCorrect : ''} ${isWrong ? styles.pillWrong : ''}`.trim()}
                    onClick={() => handleRightClick(item.pairId)}
                    aria-label={item.alt}
                  >
                    <div className={styles.pictureInner}>
                      <WordImage src={imgSrc} alt={item.alt} placeholderLabel={item.alt} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.footerBar}>
            <div className={styles.actionLeft}>
              {viewState === 'matched' ? (
                <Button variant="primary" onClick={() => void handleNext()}>
                  Next
                </Button>
              ) : (
                <Button variant="primary" onClick={handleCheck}>
                  Check
                </Button>
              )}
            </div>

            <div className={styles.toastRight}>
              {viewState === 'matched' ? (
                <FeedbackToast variant="correct" message="Great job!" />
              ) : viewState === 'wrong' ? (
                <FeedbackToast variant="hint" message="Try another pair" />
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
