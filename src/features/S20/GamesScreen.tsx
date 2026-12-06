import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  GameCardBackSvg,
  GameHubIconSvg,
  ISpySceneSvg,
  SimonActionSvg,
  type GameVisualId,
  type ISpyItemId,
  type SimonActionVisual,
} from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Mascot,
  WordImage,
  type AudioButtonState,
} from '../../components';
import { sessionsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { LessonHeader } from '../shared/LessonHeader';
import { buildWordLookup, playGuideVi } from '../shared/storyHelpers';
import styles from './GamesScreen.module.css';

type GameViewId = 'hub' | GameVisualId;

interface GameMeta {
  id: GameVisualId;
  title: string;
  titleVi: string;
  descVi: string;
  guideVi: string;
  accent: string;
}

const GAME_LIST: readonly GameMeta[] = [
  {
    id: 'memory',
    title: 'Memory Cards',
    titleVi: 'Lật thẻ tìm cặp',
    descVi: 'Tìm cặp hình và chữ giống nhau',
    guideVi: 'Lật hai thẻ để ghép hình đúng với từ tiếng Anh tương ứng nhé.',
    accent: '#EEF7FF',
  },
  {
    id: 'bingo',
    title: 'Listen Bingo',
    titleVi: 'Bingo nghe từ',
    descVi: 'Nghe từ rồi chạm đủ 3 ô thẳng hàng',
    guideVi: 'Nghe từ gợi ý và chạm vào ô hình đúng trên bảng để tạo hàng Bingo nhé.',
    accent: '#FFF8E6',
  },
  {
    id: 'bubble',
    title: 'Bubble Pop',
    titleVi: 'Bắn bong bóng chữ',
    descVi: 'Chạm bong bóng khớp với hình gợi ý',
    guideVi: 'Xem hình hoặc nghe từ rồi chạm vỡ bong bóng có chữ đúng nhé.',
    accent: '#E9FAFF',
  },
  {
    id: 'ispy',
    title: 'I Spy Island',
    titleVi: 'Tìm đồ vật bí mật',
    descVi: 'Quan sát tranh và tìm đúng món đồ',
    guideVi: 'Nghe câu gợi ý I spy rồi chạm vào đồ vật đó trong tranh nhé.',
    accent: '#EFFCF3',
  },
  {
    id: 'simon-says',
    title: 'Simon Says',
    titleVi: 'Làm theo thuyền trưởng',
    descVi: 'Chỉ làm theo khi có "Simon says"',
    guideVi: 'Nếu câu bắt đầu bằng Simon says thì bấm Làm theo, không có thì bấm Đứng yên nhé.',
    accent: '#FFF0F3',
  },
];

function parseGameView(routeGame?: string | null, rawState?: string | null): GameViewId {
  const val = (rawState || routeGame || '').toLowerCase();
  if (val === 'memory') return 'memory';
  if (val === 'bingo') return 'bingo';
  if (val === 'bubble') return 'bubble';
  if (val === 'ispy' || val === 'i-spy') return 'ispy';
  if (val === 'simonsays' || val === 'simon-says' || val === 'simon') return 'simon-says';
  return 'hub';
}

interface MemoryCardItem {
  uid: string;
  wordId: string;
  label: string;
  kind: 'image' | 'word';
  imgSrc: string | null;
}

const MEMORY_WORD_IDS = ['pen', 'book', 'bag', 'ruler'] as const;

const BINGO_WORD_IDS = [
  'bag',
  'book',
  'crayon',
  'eraser',
  'notebook',
  'pen',
  'pencil',
  'ruler',
  'school_bag',
] as const;

const BINGO_LINES: readonly number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const BUBBLE_COLORS = ['#77C7F2', '#FFD166', '#FF9EB5', '#8FD7A7', '#C4A5ED', '#FFB45C'] as const;
const BUBBLE_WORD_IDS = ['pen', 'book', 'bag', 'ruler', 'crayon', 'eraser'] as const;

interface ISpyTarget {
  id: ISpyItemId;
  word: string;
  vi: string;
}

const ISPY_TARGETS: readonly ISpyTarget[] = [
  { id: 'pen', word: 'pen', vi: 'cái bút mực' },
  { id: 'book', word: 'book', vi: 'quyển sách' },
  { id: 'bag', word: 'bag', vi: 'cái cặp' },
  { id: 'ball', word: 'ball', vi: 'quả bóng' },
  { id: 'cat', word: 'cat', vi: 'con mèo' },
  { id: 'clock', word: 'clock', vi: 'đồng hồ' },
];

interface SimonPrompt {
  id: string;
  simonSays: boolean;
  command: string;
  vi: string;
  action: SimonActionVisual;
}

const SIMON_PROMPTS: readonly SimonPrompt[] = [
  {
    id: 's1',
    simonSays: true,
    command: 'Simon says: Touch your head!',
    vi: 'Thuyền trưởng nói: Chạm vào đầu!',
    action: 'touch_head',
  },
  {
    id: 's2',
    simonSays: false,
    command: 'Clap your hands!',
    vi: 'Vỗ tay nào! (Không có Simon says)',
    action: 'clap',
  },
  {
    id: 's3',
    simonSays: true,
    command: 'Simon says: Raise your hand!',
    vi: 'Thuyền trưởng nói: Giơ tay lên!',
    action: 'raise_hand',
  },
  {
    id: 's4',
    simonSays: true,
    command: 'Simon says: Stand up!',
    vi: 'Thuyền trưởng nói: Đứng dậy nào!',
    action: 'stand_up',
  },
];

export function GamesScreen() {
  const { gameId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const wordLookup = useMemo(() => buildWordLookup(), []);
  const view = parseGameView(gameId, searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [promptAudioState, setPromptAudioState] = useState<AudioButtonState>('idle');
  const roundAwardedRef = useRef(false);
  const roundStartedRef = useRef<string>(nowIso());

  // Memory state
  const memoryDeck = useMemo<MemoryCardItem[]>(() => {
    const imgs = MEMORY_WORD_IDS.map((id, idx) => {
      const w = wordLookup.get(id);
      return {
        uid: `img-${id}-${idx}`,
        wordId: id,
        label: w?.word ?? id,
        kind: 'image' as const,
        imgSrc: w ? getWordImageSrc(w) : `/img/words/${id}.webp`,
      };
    });
    const texts = MEMORY_WORD_IDS.map((id, idx) => {
      const w = wordLookup.get(id);
      return {
        uid: `word-${id}-${idx}`,
        wordId: id,
        label: w?.word ?? id,
        kind: 'word' as const,
        imgSrc: null,
      };
    });
    // Deterministic interleaved order so paired items are separated
    return [imgs[0], texts[2], imgs[1], texts[0], imgs[2], texts[3], imgs[3], texts[1]];
  }, [wordLookup]);

  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [memoryStatus, setMemoryStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Bingo state
  const [bingoTargetIdx, setBingoTargetIdx] = useState(0);
  const [bingoMarked, setBingoMarked] = useState<string[]>(['bag', 'book']);
  const [bingoStatus, setBingoStatus] = useState<'idle' | 'correct' | 'wrong' | 'bingo'>('idle');

  // Bubble state
  const [bubbleTargetIdx, setBubbleTargetIdx] = useState(0);
  const [poppedBubbles, setPoppedBubbles] = useState<string[]>([]);
  const [bubbleStatus, setBubbleStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // I Spy state
  const [ispyIdx, setIspyIdx] = useState(0);
  const [ispyFound, setIspyFound] = useState<string[]>([]);
  const [ispyStatus, setIspyStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Simon Says state
  const [simonIdx, setSimonIdx] = useState(0);
  const [simonStatus, setSimonStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [simonScore, setSimonScore] = useState(0);
  const [simonAnswered, setSimonAnswered] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    roundAwardedRef.current = false;
    roundStartedRef.current = nowIso();
  }, [view]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const currentMeta = GAME_LIST.find((g) => g.id === view);

  const awardGameRound = (gameKey: GameVisualId, stars = 2) => {
    if (!activeProfile || roundAwardedRef.current) return;
    roundAwardedRef.current = true;
    void sessionsRepo.create({
      profileId: activeProfile.id,
      type: 'game',
      topicId: `game_${gameKey}`,
      startedAt: roundStartedRef.current,
      endedAt: nowIso(),
      stars,
      items: [{ correct: true }],
    });
  };

  const playSpeech = (text: string) => {
    setPromptAudioState('playing');
    void player
      .play(`game_${text.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`, {
        kind: 'word',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text,
        onEnd: () => setPromptAudioState('idle'),
        onError: () => setPromptAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setPromptAudioState('idle');
      });
  };

  const handleSelectGame = (next: GameViewId) => {
    setSearchParams(next === 'hub' ? {} : { state: next }, { replace: true });
    if (next !== 'hub') {
      navigate(`/games/${next}?state=${next}`, { replace: true });
    } else {
      navigate('/games', { replace: true });
    }
  };

  // Memory handler
  const handleFlipMemory = (card: MemoryCardItem) => {
    if (matchedWords.includes(card.wordId) || flippedUids.includes(card.uid)) return;
    if (flippedUids.length >= 2) {
      setFlippedUids([card.uid]);
      setMemoryStatus('idle');
      return;
    }
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);
    if (card.kind === 'word') playSpeech(card.label);

    if (nextFlipped.length === 2) {
      const first = memoryDeck.find((c) => c.uid === nextFlipped[0]);
      if (first && first.wordId === card.wordId) {
        const nextMatched = [...matchedWords, card.wordId];
        setMatchedWords(nextMatched);
        setFlippedUids([]);
        setMemoryStatus('correct');
        playSpeech(card.label);
        if (nextMatched.length >= MEMORY_WORD_IDS.length) {
          awardGameRound('memory');
        }
      } else {
        setMemoryStatus('wrong');
      }
    } else {
      setMemoryStatus('idle');
    }
  };

  // Bingo derived & handler
  const bingoOrder = useMemo(() => ['crayon', 'eraser', 'notebook', 'pen', 'pencil', 'ruler', 'school_bag'], []);
  const bingoTargetId = bingoOrder[bingoTargetIdx % bingoOrder.length];
  const bingoTargetWord = wordLookup.get(bingoTargetId)?.word ?? bingoTargetId.replace('_', ' ');

  const checkHasBingo = (markedIds: string[]) => {
    const markedSet = new Set(markedIds);
    return BINGO_LINES.some((line) => line.every((cellIdx) => markedSet.has(BINGO_WORD_IDS[cellIdx])));
  };

  const handleTapBingo = (wordId: string) => {
    if (wordId === bingoTargetId) {
      const nextMarked = bingoMarked.includes(wordId) ? bingoMarked : [...bingoMarked, wordId];
      setBingoMarked(nextMarked);
      const won = checkHasBingo(nextMarked);
      setBingoStatus(won ? 'bingo' : 'correct');
      playSpeech(bingoTargetWord);
      if (won) {
        awardGameRound('bingo');
      } else {
        setBingoTargetIdx((prev) => prev + 1);
      }
    } else {
      setBingoStatus('wrong');
    }
  };

  // Bubble derived & handler
  const bubbleTargetId = BUBBLE_WORD_IDS[bubbleTargetIdx % BUBBLE_WORD_IDS.length];
  const bubbleTargetWord = wordLookup.get(bubbleTargetId);

  const handlePopBubble = (wordId: string) => {
    if (poppedBubbles.includes(wordId)) return;
    if (wordId === bubbleTargetId) {
      const nextPopped = [...poppedBubbles, wordId];
      setPoppedBubbles(nextPopped);
      setBubbleStatus('correct');
      playSpeech(bubbleTargetWord?.word ?? wordId);
      setBubbleTargetIdx((prev) => prev + 1);
      if (nextPopped.length >= BUBBLE_WORD_IDS.length) {
        awardGameRound('bubble');
      }
    } else {
      setBubbleStatus('wrong');
    }
  };

  // I Spy derived & handler
  const ispyTarget = ISPY_TARGETS[ispyIdx % ISPY_TARGETS.length];

  const handlePickISpy = (pickedId: ISpyItemId) => {
    if (pickedId === ispyTarget.id) {
      const nextFound = ispyFound.includes(pickedId) ? ispyFound : [...ispyFound, pickedId];
      setIspyFound(nextFound);
      setIspyStatus('correct');
      playSpeech(ispyTarget.word);
      setIspyIdx((prev) => prev + 1);
      if (nextFound.length >= ISPY_TARGETS.length) {
        awardGameRound('ispy');
      }
    } else {
      setIspyStatus('wrong');
    }
  };

  // Simon Says derived & handler
  const simonPrompt = SIMON_PROMPTS[simonIdx % SIMON_PROMPTS.length];

  const handleAnswerSimon = (didMove: boolean) => {
    if (simonAnswered) return;
    const isCorrect = didMove === simonPrompt.simonSays;
    setSimonAnswered(true);
    setSimonStatus(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      const nextScore = simonScore + 1;
      setSimonScore(nextScore);
      if (nextScore >= SIMON_PROMPTS.length) {
        awardGameRound('simon-says');
      }
    }
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={currentMeta ? currentMeta.title : 'Mini Games'}
          subtitle={
            currentMeta
              ? `${currentMeta.titleVi} · ${currentMeta.descVi}`
              : '5 trò chơi ôn từ vựng vui nhộn'
          }
          progressValue={currentMeta ? GAME_LIST.findIndex((g) => g.id === currentMeta.id) + 1 : 0}
          progressMax={GAME_LIST.length}
          progressLabel="Trò chơi vui nhộn"
          audioState={guideState}
          onBack={() => {
            if (view === 'hub') {
              navigate('/map');
            } else {
              handleSelectGame('hub');
            }
          }}
          onAudioGuide={() =>
            playGuideVi(
              `s20_${view}`,
              currentMeta?.guideVi ?? 'Chào mừng đến đảo trò chơi! Hãy chọn 1 trong 5 trò chơi bên dưới nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={view === 'hub' ? 'Quay lại bản đồ phiêu lưu' : 'Quay lại Game Hub'}
        />

        <section className={styles.cardShell} aria-label={currentMeta ? currentMeta.title : 'Game Hub'}>
          {view === 'hub' ? (
            <div className={styles.hubGrid} role="list" aria-label="Danh sách 5 trò chơi">
              {GAME_LIST.map((game) => (
                <article
                  key={game.id}
                  role="listitem"
                  className={styles.hubCard}
                  style={{ backgroundColor: game.accent }}
                >
                  <div className={styles.hubIconWrap}>
                    <GameHubIconSvg game={game.id} className={styles.hubIcon} />
                  </div>
                  <div className={styles.hubText}>
                    <h2 className={styles.hubTitle} lang="en">
                      {game.title}
                    </h2>
                    <p className={styles.hubTitleVi}>{game.titleVi}</p>
                    <p className={styles.hubDesc}>{game.descVi}</p>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => handleSelectGame(game.id)}
                    aria-label={`Chơi ${game.title}`}
                  >
                    Chơi ngay
                  </Button>
                </article>
              ))}
            </div>
          ) : null}

          {view === 'memory' ? (
            <div className={styles.gameBody} aria-label="Trò chơi lật thẻ tìm cặp">
              <div className={styles.gameTopBar}>
                <p className={styles.gameInstruction}>
                  Đã ghép: <strong>{matchedWords.length}/4</strong> cặp từ & hình
                </p>
                <div className={styles.gameTopActions}>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      roundAwardedRef.current = false;
                      roundStartedRef.current = nowIso();
                      setFlippedUids([]);
                      setMatchedWords([]);
                      setMemoryStatus('idle');
                    }}
                  >
                    Chơi lại
                  </Button>
                  <Button variant="secondary" size="compact" onClick={() => handleSelectGame('hub')}>
                    Về Hub
                  </Button>
                </div>
              </div>

              <div className={styles.memoryGrid}>
                {memoryDeck.map((card) => {
                  const isMatched = matchedWords.includes(card.wordId);
                  const isFaceUp = isMatched || flippedUids.includes(card.uid);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      className={`${styles.memoryCard} ${
                        isMatched ? styles.memoryMatched : isFaceUp ? styles.memoryOpen : ''
                      }`.trim()}
                      onClick={() => handleFlipMemory(card)}
                      aria-label={isFaceUp ? `Thẻ ${card.label}` : 'Thẻ đang úp'}
                      aria-pressed={isFaceUp}
                    >
                      {!isFaceUp ? (
                        <GameCardBackSvg className={styles.cardBackSvg} />
                      ) : card.kind === 'image' ? (
                        <div className={styles.memoryImgWrap}>
                          <WordImage src={card.imgSrc} alt={card.label} placeholderLabel={card.label} />
                        </div>
                      ) : (
                        <span className={styles.memoryWord} lang="en">
                          {card.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {memoryStatus === 'correct' ? (
                <FeedbackToast
                  variant="correct"
                  message={
                    matchedWords.length === 4
                      ? 'Tuyệt vời! Bé ghép đúng cả 4 cặp rồi!'
                      : 'Great job! Đúng một cặp rồi!'
                  }
                />
              ) : null}
              {memoryStatus === 'wrong' ? (
                <FeedbackToast variant="try-again" message="Chưa khớp rồi, bé lật thử thẻ khác nhé!" />
              ) : null}
            </div>
          ) : null}

          {view === 'bingo' ? (
            <div className={styles.gameBody} aria-label="Trò chơi Bingo nghe từ">
              <div className={styles.gameTopBar}>
                <div className={styles.promptBanner}>
                  <AudioButton
                    mode="normal"
                    state={promptAudioState}
                    onClick={() => playSpeech(bingoTargetWord)}
                    ariaLabel={`Nghe từ ${bingoTargetWord}`}
                  />
                  <div>
                    <p className={styles.promptHint}>Nghe và chạm đúng ô:</p>
                    <p className={styles.promptWord} lang="en">
                      {bingoTargetWord}
                    </p>
                  </div>
                </div>
                <div className={styles.gameTopActions}>
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={() => {
                      roundAwardedRef.current = false;
                      roundStartedRef.current = nowIso();
                      setBingoMarked([]);
                      setBingoTargetIdx(0);
                      setBingoStatus('idle');
                    }}
                  >
                    Bảng mới
                  </Button>
                  <Button variant="secondary" size="compact" onClick={() => handleSelectGame('hub')}>
                    Về Hub
                  </Button>
                </div>
              </div>

              <div className={styles.bingoGrid}>
                {BINGO_WORD_IDS.map((id) => {
                  const w = wordLookup.get(id);
                  const label = w?.word ?? id.replace('_', ' ');
                  const isMarked = bingoMarked.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`${styles.bingoCell} ${isMarked ? styles.bingoCellMarked : ''}`.trim()}
                      onClick={() => handleTapBingo(id)}
                      aria-pressed={isMarked}
                      aria-label={`Ô ${label}`}
                    >
                      <div className={styles.bingoImgWrap}>
                        <WordImage
                          src={w ? getWordImageSrc(w) : `/img/words/${id}.webp`}
                          alt={label}
                          placeholderLabel={label}
                        />
                      </div>
                      <span className={styles.bingoLabel} lang="en">
                        {label}
                      </span>
                      {isMarked ? (
                        <img
                          src={assetUrl('/img/ui/star.png')}
                          alt=""
                          className={styles.bingoStar}
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {bingoStatus === 'bingo' ? (
                <FeedbackToast variant="correct" message="BINGO! Bé nối đủ 3 ô thẳng hàng rồi!" />
              ) : bingoStatus === 'correct' ? (
                <FeedbackToast variant="correct" message="Đúng rồi! Chạm tiếp từ mới nhé!" />
              ) : bingoStatus === 'wrong' ? (
                <FeedbackToast variant="try-again" message="Ô đó chưa đúng, bé tìm lại nha!" />
              ) : null}
            </div>
          ) : null}

          {view === 'bubble' ? (
            <div className={styles.gameBody} aria-label="Trò chơi bắn bong bóng chữ">
              <div className={styles.gameTopBar}>
                <div className={styles.promptBanner}>
                  <div className={styles.miniThumb}>
                    <WordImage
                      src={
                        bubbleTargetWord
                          ? getWordImageSrc(bubbleTargetWord)
                          : `/img/words/${bubbleTargetId}.webp`
                      }
                      alt={bubbleTargetWord?.word ?? bubbleTargetId}
                      placeholderLabel={bubbleTargetWord?.word ?? bubbleTargetId}
                    />
                  </div>
                  <div>
                    <p className={styles.promptHint}>Chạm vỡ bong bóng của từ:</p>
                    <p className={styles.promptWord} lang="en">
                      {bubbleTargetWord?.word ?? bubbleTargetId}
                    </p>
                  </div>
                  <AudioButton
                    mode="normal"
                    state={promptAudioState}
                    onClick={() => playSpeech(bubbleTargetWord?.word ?? bubbleTargetId)}
                    ariaLabel="Nghe từ mục tiêu"
                  />
                </div>
                <div className={styles.gameTopActions}>
                  {poppedBubbles.length >= BUBBLE_WORD_IDS.length ? (
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={() => {
                        roundAwardedRef.current = false;
                        roundStartedRef.current = nowIso();
                        setPoppedBubbles([]);
                        setBubbleTargetIdx(0);
                        setBubbleStatus('idle');
                      }}
                    >
                      Chơi lại
                    </Button>
                  ) : null}
                  <Button variant="secondary" size="compact" onClick={() => handleSelectGame('hub')}>
                    Về Hub
                  </Button>
                </div>
              </div>

              <div className={styles.bubblePond}>
                {BUBBLE_WORD_IDS.map((id, idx) => {
                  const w = wordLookup.get(id);
                  const label = w?.word ?? id;
                  const isPopped = poppedBubbles.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`${styles.bubbleOrb} ${isPopped ? styles.bubblePopped : ''}`.trim()}
                      style={{ backgroundColor: BUBBLE_COLORS[idx % BUBBLE_COLORS.length] }}
                      onClick={() => handlePopBubble(id)}
                      disabled={isPopped}
                      aria-label={`Bong bóng ${label}`}
                      lang="en"
                    >
                      <span>{isPopped ? '★' : label}</span>
                    </button>
                  );
                })}
              </div>

              {bubbleStatus === 'correct' ? (
                <FeedbackToast
                  variant="correct"
                  message={`Bùm! Đúng bong bóng rồi (${poppedBubbles.length}/${BUBBLE_WORD_IDS.length})!`}
                />
              ) : bubbleStatus === 'wrong' ? (
                <FeedbackToast variant="try-again" message="Nhầm bong bóng rồi, nhìn kỹ hình gợi ý nhé!" />
              ) : null}
            </div>
          ) : null}

          {view === 'ispy' ? (
            <div className={styles.ispyLayout} aria-label="Trò chơi tìm đồ vật I Spy">
              <div className={styles.ispySceneWrap}>
                <ISpySceneSvg
                  foundIds={ispyFound}
                  onSelectItem={handlePickISpy}
                  className={styles.ispySvg}
                />
              </div>

              <aside className={styles.ispySide}>
                <div className={styles.promptBanner}>
                  <AudioButton
                    mode="normal"
                    state={promptAudioState}
                    onClick={() => playSpeech(`I spy ${ispyTarget.word}`)}
                    ariaLabel={`Nghe gợi ý ${ispyTarget.word}`}
                  />
                  <div>
                    <p className={styles.promptHint}>I spy with my little eye...</p>
                    <p className={styles.promptWord} lang="en">
                      a {ispyTarget.word}!
                    </p>
                    <p className={styles.ispyVi}>Tìm: {ispyTarget.vi} ({ispyFound.length}/6)</p>
                  </div>
                </div>

                <div className={styles.ispyChoices} role="group" aria-label="Chọn nhanh đồ vật">
                  {ISPY_TARGETS.map((item) => {
                    const found = ispyFound.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles.ispyChip} ${found ? styles.ispyChipFound : ''}`.trim()}
                        onClick={() => handlePickISpy(item.id)}
                        lang="en"
                      >
                        {item.word}
                      </button>
                    );
                  })}
                </div>

                {ispyStatus === 'correct' ? (
                  <FeedbackToast variant="correct" message="Mắt tinh quá! Bé tìm đúng đồ vật rồi!" />
                ) : ispyStatus === 'wrong' ? (
                  <FeedbackToast variant="try-again" message="Chưa phải món này rồi, bé nhìn kỹ tranh nhé!" />
                ) : null}

                <div className={styles.gameTopActions}>
                  {ispyFound.length >= ISPY_TARGETS.length ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        roundAwardedRef.current = false;
                        roundStartedRef.current = nowIso();
                        setIspyFound([]);
                        setIspyIdx(0);
                        setIspyStatus('idle');
                      }}
                    >
                      Chơi lại
                    </Button>
                  ) : null}
                  <Button variant="secondary" onClick={() => handleSelectGame('hub')}>
                    Về Game Hub
                  </Button>
                </div>
              </aside>
            </div>
          ) : null}

          {view === 'simon-says' ? (
            <div className={styles.simonLayout} aria-label="Trò chơi Simon Says">
              <div className={styles.simonStage}>
                <Mascot
                  pose="cheer"
                  size="md"
                  speech={simonPrompt.simonSays ? 'Có Simon says!' : 'Cẩn thận nhé!'}
                />
                <div className={styles.simonCard}>
                  <SimonActionSvg action={simonPrompt.action} className={styles.simonSvg} />
                  <div className={styles.simonTextCol}>
                    <p className={styles.promptWord} lang="en">
                      {simonPrompt.command}
                    </p>
                    <p className={styles.ispyVi}>{simonPrompt.vi}</p>
                    <div className={styles.audioInline}>
                      <AudioButton
                        mode="normal"
                        state={promptAudioState}
                        onClick={() => playSpeech(simonPrompt.command)}
                        ariaLabel="Nghe khẩu lệnh Simon Says"
                      />
                      <span className={styles.scorePill}>Điểm: {simonScore} ⭐</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.simonActions}>
                <Button variant="primary" onClick={() => handleAnswerSimon(true)}>
                  Làm theo! (Do it!)
                </Button>
                <Button variant="secondary" onClick={() => handleAnswerSimon(false)}>
                  Đứng yên! (Wait!)
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const nextIdx = simonIdx + 1;
                    setSimonIdx(nextIdx);
                    setSimonStatus('idle');
                    setSimonAnswered(false);
                    playSpeech(SIMON_PROMPTS[nextIdx % SIMON_PROMPTS.length].command);
                  }}
                >
                  Lệnh tiếp theo
                </Button>
              </div>

              {simonStatus === 'correct' ? (
                <FeedbackToast
                  variant="correct"
                  message="Tuyệt vời! Bé nghe rất tinh khẩu lệnh của thuyền trưởng!"
                />
              ) : simonStatus === 'wrong' ? (
                <FeedbackToast
                  variant="try-again"
                  message="Ôi! Nhớ chỉ làm theo khi câu bắt đầu bằng Simon says nhé!"
                />
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
