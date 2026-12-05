import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { IoeDragItemSvg, IoeSkillIconSvg } from '../../assets/placeholder';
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
import { getWordsByTopic, loadWords } from '../../content';
import type { Word } from '../../content/types';
import { sessionsRepo } from '../../db';
import { createRng } from '../../practice/random';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoeKeyboardScreen.module.css';

type DrillMode = 'drag' | 'type' | 'speaker';

const DRILL_TABS: ReadonlyArray<{ id: DrillMode; label: string; guideVi: string }> = [
  {
    id: 'drag',
    label: '1. Kéo thả chuột',
    guideVi: 'Kéo hoặc chạm vào từng đồ vật bên trái rồi thả vào giỏ có tên tiếng Anh đúng.',
  },
  {
    id: 'type',
    label: '2. Gõ phím QWERTY',
    guideVi: 'Gõ các chữ cái trên bàn phím thật hoặc chạm vào bàn phím ảo bên dưới nhé.',
  },
  {
    id: 'speaker',
    label: '3. Bấm nút loa',
    guideVi: 'Bấm nút loa xanh để nghe bình thường hoặc nút rùa để nghe chậm, rồi chọn hình đúng.',
  },
];

interface DragItemDef {
  id: 'apple' | 'star' | 'shell' | 'book';
  label: string;
  vi: string;
}

const DRAG_ITEMS: readonly DragItemDef[] = [
  { id: 'apple', label: 'apple', vi: 'quả táo' },
  { id: 'star', label: 'star', vi: 'ngôi sao' },
  { id: 'shell', label: 'shell', vi: 'vỏ sò' },
  { id: 'book', label: 'book', vi: 'quyển sách' },
];

const BASKET_ORDER: ReadonlyArray<DragItemDef['id']> = ['star', 'book', 'apple', 'shell'];

function parseDrillMode(raw: string | null): DrillMode {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'type' || lower === 'qwerty' || lower === 'keyboard') return 'type';
  if (lower === 'speaker' || lower === 'audio') return 'speaker';
  return 'drag';
}

export function IoeKeyboardScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const activeMode = parseDrillMode(searchParams.get('state'));
  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.6 : 0.85;

  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  const allWords = useMemo(() => loadWords(), []);
  const t05Words = useMemo(() => {
    const list = getWordsByTopic('t05').filter(
      (w) => w.image.kind !== 'none' && w.image.file !== null && /^[a-z]+$/i.test(w.word),
    );
    return list.length >= 4 ? list : allWords.filter((w) => /^[a-z]+$/i.test(w.word)).slice(0, 8);
  }, [allWords]);

  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  // Mode 1: Drag state
  const [selectedDragId, setSelectedDragId] = useState<string | null>(null);
  const [placedMap, setPlacedMap] = useState<Record<string, boolean>>({});
  const [dragMessage, setDragMessage] = useState<string | null>(null);
  const draggingItemRef = useRef<string | null>(null);

  // Mode 2: Type state
  const [typeWordIdx, setTypeWordIdx] = useState(0);
  const [typedLetters, setTypedLetters] = useState<string[]>([]);
  const [typeStatus, setTypeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [typeNormalState, setTypeNormalState] = useState<AudioButtonState>('idle');

  // Mode 3: Speaker state
  const [speakerRoundIdx, setSpeakerRoundIdx] = useState(0);
  const [listenedCount, setListenedCount] = useState(0);
  const [speakerNormalState, setSpeakerNormalState] = useState<AudioButtonState>('idle');
  const [speakerSlowState, setSpeakerSlowState] = useState<AudioButtonState>('idle');
  const [pickedSpeakerId, setPickedSpeakerId] = useState<string | null>(null);
  const [speakerFeedback, setSpeakerFeedback] = useState<'none' | 'correct' | 'wrong'>('none');

  const currentTypeWord: Word = t05Words[typeWordIdx % t05Words.length] ?? allWords[0];
  const expectedTypeLetters = useMemo(
    () => [...currentTypeWord.word.toUpperCase()].filter((ch) => /[A-Z]/.test(ch)),
    [currentTypeWord.word],
  );
  const nextExpectedChar = expectedTypeLetters[typedLetters.length] ?? null;

  const speakerOptions = useMemo(() => {
    const pool = t05Words;
    const start = (speakerRoundIdx * 3) % Math.max(1, pool.length);
    const slice = [0, 1, 2].map((i) => pool[(start + i) % pool.length]);
    return createRng(`s28_speaker_opts_${speakerRoundIdx}`).shuffle(slice);
  }, [t05Words, speakerRoundIdx]);
  const speakerTarget = speakerOptions[speakerRoundIdx % speakerOptions.length] ?? speakerOptions[0];

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  // Drag placement helper
  const placeItemIntoBasket = useCallback(
    (itemId: string, basketId: string) => {
      if (itemId === basketId) {
        setPlacedMap((prev) => {
          const next = { ...prev, [itemId]: true };
          if (Object.keys(next).length === DRAG_ITEMS.length && activeProfile) {
            const now = new Date().toISOString();
            void sessionsRepo.create({
              profileId: activeProfile.id,
              type: 'ioe',
              topicId: 'ioe_keyboard',
              startedAt: now,
              endedAt: now,
              stars: 1,
              items: [],
            });
          }
          return next;
        });
        setSelectedDragId(null);
        setDragMessage(`Đúng rồi! "${itemId}" đã vào đúng giỏ.`);
        void player.play(itemId, { kind: 'word', lang: 'en-US', rate: voiceRate, text: itemId });
      } else {
        setDragMessage(`Chưa khớp nhé! Thử thả vào giỏ "${itemId}".`);
      }
    },
    [activeProfile, voiceRate],
  );

  useEffect(() => {
    const onPointerUp = (ev: PointerEvent) => {
      const dragId = draggingItemRef.current;
      if (!dragId) return;
      draggingItemRef.current = null;
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const dropTarget = el?.closest<HTMLElement>('[data-basket-id]');
      const basketId = dropTarget?.dataset.basketId;
      if (basketId) {
        placeItemIntoBasket(dragId, basketId);
      }
    };
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [placeItemIntoBasket]);

  // Typing handler (shared between physical keyboard and VirtualKeyboard)
  const handleLetterInput = useCallback(
    (letter: string) => {
      if (activeMode !== 'type') return;
      const upper = letter.toUpperCase();
      if (!/^[A-Z]$/.test(upper)) return;

      setTypedLetters((prev) => {
        if (prev.length >= expectedTypeLetters.length) return prev;
        const next = [...prev, upper];
        if (next.length === expectedTypeLetters.length) {
          const isMatch = next.every((ch, idx) => ch === expectedTypeLetters[idx]);
          setTypeStatus(isMatch ? 'correct' : 'wrong');
          if (isMatch) {
            void player.play(currentTypeWord.audio.normal, {
              kind: 'word',
              lang: 'en-US',
              rate: voiceRate,
              text: currentTypeWord.word,
            });
            if (activeProfile) {
              const now = new Date().toISOString();
              void sessionsRepo.create({
                profileId: activeProfile.id,
                type: 'ioe',
                topicId: 'ioe_keyboard',
                startedAt: now,
                endedAt: now,
                stars: 1,
                items: [{ wordId: currentTypeWord.id, level: 'L7', correct: true }],
              });
            }
          }
        } else {
          setTypeStatus('idle');
        }
        return next;
      });
    },
    [activeMode, activeProfile, expectedTypeLetters, currentTypeWord, voiceRate],
  );

  const handleBackspace = useCallback(() => {
    setTypedLetters((prev) => prev.slice(0, -1));
    setTypeStatus('idle');
  }, []);

  useEffect(() => {
    if (activeMode !== 'type') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleLetterInput(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMode, handleLetterInput, handleBackspace]);

  const handlePlayTypeWord = () => {
    setTypeNormalState('playing');
    void player
      .play(currentTypeWord.audio.normal, {
        kind: 'word',
        lang: 'en-US',
        rate: voiceRate,
        text: currentTypeWord.word,
        onEnd: () => setTypeNormalState('idle'),
        onError: () => setTypeNormalState('idle'),
      })
      .then((res) => {
        if (!res.ok) setTypeNormalState('idle');
      });
  };

  const handlePlaySpeakerDrill = (rate: 0.85 | 0.6) => {
    const setter = rate === 0.6 ? setSpeakerSlowState : setSpeakerNormalState;
    const audioSrc = rate === 0.6 ? speakerTarget.audio.slow : speakerTarget.audio.normal;
    setListenedCount((c) => c + 1);
    setter('playing');
    void player
      .play(audioSrc, {
        kind: 'word',
        lang: 'en-US',
        rate,
        text: speakerTarget.word,
        onEnd: () => setter('idle'),
        onError: () => setter('idle'),
      })
      .then((res) => {
        if (!res.ok) setter('idle');
      });
  };

  const handlePickSpeakerCard = (wordId: string) => {
    setPickedSpeakerId(wordId);
    const isCorrect = wordId === speakerTarget.id;
    setSpeakerFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect && speakerFeedback !== 'correct' && activeProfile) {
      const now = new Date().toISOString();
      void sessionsRepo.create({
        profileId: activeProfile.id,
        type: 'ioe',
        topicId: 'ioe_keyboard',
        startedAt: now,
        endedAt: now,
        stars: 1,
        items: [{ wordId: speakerTarget.id, level: 'L1', correct: true }],
      });
    }
  };

  const placedCount = Object.keys(placedMap).length;
  const allDragged = placedCount === DRAG_ITEMS.length;

  const activeTabMeta = DRILL_TABS.find((t) => t.id === activeMode) ?? DRILL_TABS[0];

  const handleAudioGuide = () => {
    playGuideVi(`s28_guide_${activeMode}`, activeTabMeta.guideVi, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Luyện chuột & bàn phím"
          subtitle="Làm quen thao tác thi IOE trên máy tính"
          progressValue={activeMode === 'drag' ? placedCount : activeMode === 'type' ? typedLetters.length : listenedCount}
          progressMax={
            activeMode === 'drag'
              ? DRAG_ITEMS.length
              : activeMode === 'type'
                ? Math.max(1, expectedTypeLetters.length)
                : 3
          }
          progressLabel="Tiến độ luyện thao tác"
          audioState={guideState}
          onBack={() => navigate('/ioe?state=unlocked')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại IOE Hub"
        />

        <section className={styles.cardShell} aria-label="Khu luyện thao tác IOE">
          <div className={styles.tabsRow} role="tablist" aria-label="Chọn bài tập thao tác">
            {DRILL_TABS.map((tab) => {
              const isActive = tab.id === activeMode;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ''}`.trim()}
                  onClick={() => setSearchParams({ state: tab.id })}
                >
                  <IoeSkillIconSvg mode={tab.id} className={styles.tabIcon} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeMode === 'drag' ? (
            <div className={styles.dragStage} aria-label="Bài tập kéo thả chuột">
              <div className={styles.dragGrid}>
                <div className={styles.dragCol}>
                  <h2 className={styles.stageSubTitle}>1. Kéo hoặc chạm đồ vật</h2>
                  <div className={styles.itemsList}>
                    {DRAG_ITEMS.map((item) => {
                      const isPlaced = Boolean(placedMap[item.id]);
                      const isSelected = selectedDragId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={isPlaced}
                          className={`${styles.dragItemBtn} ${isSelected ? styles.dragItemSelected : ''} ${isPlaced ? styles.dragItemDone : ''}`.trim()}
                          onPointerDown={() => {
                            if (!isPlaced) draggingItemRef.current = item.id;
                          }}
                          onClick={() => setSelectedDragId((prev) => (prev === item.id ? null : item.id))}
                          aria-label={`Đồ vật ${item.label} (${item.vi})`}
                        >
                          <IoeDragItemSvg item={item.id} className={styles.dragSvg} />
                          <span className={styles.dragViLabel}>{item.vi}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.dragCol}>
                  <h2 className={styles.stageSubTitle}>2. Thả vào giỏ tiếng Anh</h2>
                  <div className={styles.basketsList}>
                    {BASKET_ORDER.map((basketId) => {
                      const def = DRAG_ITEMS.find((d) => d.id === basketId)!;
                      const isFilled = Boolean(placedMap[basketId]);
                      return (
                        <button
                          key={basketId}
                          type="button"
                          data-basket-id={basketId}
                          className={`${styles.basketBtn} ${isFilled ? styles.basketFilled : ''}`.trim()}
                          onClick={() => {
                            if (selectedDragId && !isFilled) {
                              placeItemIntoBasket(selectedDragId, basketId);
                            }
                          }}
                          aria-label={`Giỏ ${def.label}`}
                        >
                          <span className={styles.basketLabelEn} lang="en">
                            {def.label}
                          </span>
                          {isFilled ? (
                            <IoeDragItemSvg item={basketId} className={styles.basketSvg} />
                          ) : (
                            <span className={styles.dropCue}>Thả vào đây</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={styles.bottomBar}>
                <div className={styles.msgArea}>
                  {allDragged ? (
                    <FeedbackToast variant="correct" message="Tuyệt vời! Bé kéo thả chuẩn quá!" />
                  ) : dragMessage ? (
                    <p className={styles.statusText}>{dragMessage}</p>
                  ) : (
                    <p className={styles.statusText}>
                      Mẹo: Bé có thể giữ chuột kéo thả, hoặc chạm đồ vật rồi chạm vào giỏ đúng.
                    </p>
                  )}
                </div>
                <Button
                  variant={allDragged ? 'primary' : 'secondary'}
                  onClick={() => {
                    setPlacedMap({});
                    setSelectedDragId(null);
                    setDragMessage(null);
                  }}
                >
                  Chơi lại lượt mới
                </Button>
              </div>
            </div>
          ) : null}

          {activeMode === 'type' ? (
            <div className={styles.typeStage} aria-label="Bài tập gõ từ bằng bàn phím">
              <div className={styles.typeTop}>
                <div className={styles.typeWordCard}>
                  <WordImage
                    src={getWordImageSrc(currentTypeWord)}
                    alt={currentTypeWord.word}
                    placeholderLabel={currentTypeWord.vi}
                    className={styles.typeWordImg}
                  />
                  <div className={styles.typeWordInfo}>
                    <span className={styles.typeWordVi}>{currentTypeWord.vi}</span>
                    <div className={styles.typeAudioRow}>
                      <AudioButton
                        mode="normal"
                        state={typeNormalState}
                        onClick={handlePlayTypeWord}
                        ariaLabel={`Nghe từ ${currentTypeWord.word}`}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.typeSlotsArea}>
                  <div className={styles.slotsRow} role="group" aria-label="Các ô chữ đang gõ">
                    {expectedTypeLetters.map((expectedChar, idx) => {
                      const typed = typedLetters[idx] ?? '';
                      let state: LetterTileState = 'hidden-slot';
                      if (typeStatus === 'correct') {
                        state = 'correct';
                      } else if (typeStatus === 'wrong') {
                        state = typed === expectedChar ? 'correct' : 'wrong';
                      } else if (typed) {
                        state = 'selected';
                      }
                      return (
                        <LetterTile
                          key={idx}
                          letter={typed || expectedChar}
                          state={typed ? state : 'hidden-slot'}
                          ariaLabel={typed ? `Chữ đã gõ ${typed}` : `Ô chữ thứ ${idx + 1} cần chữ ${expectedChar}`}
                        />
                      );
                    })}
                  </div>
                  <p className={styles.hintKeyText}>
                    {typeStatus === 'correct'
                      ? `Chính xác! Bé đã gõ đúng từ "${currentTypeWord.word}".`
                      : nextExpectedChar
                        ? `Gợi ý phím tiếp theo trên bàn phím: "${nextExpectedChar}" (hỗ trợ gõ phím thật hoặc chạm bên dưới)`
                        : 'Bấm Xoá để sửa chữ nhé.'}
                  </p>
                </div>
              </div>

              <div className={styles.keyboardWrap}>
                <VirtualKeyboard
                  variant="qwerty"
                  selectedLetters={nextExpectedChar ? [nextExpectedChar] : []}
                  onKeyPress={handleLetterInput}
                />
              </div>

              <div className={styles.bottomBar}>
                <div className={styles.msgArea}>
                  {typeStatus === 'correct' ? (
                    <FeedbackToast variant="correct" message="Gõ chuẩn rồi!" />
                  ) : typeStatus === 'wrong' ? (
                    <FeedbackToast variant="try-again" message="Thử gõ lại nhé!" />
                  ) : (
                    <p className={styles.statusText}>
                      Phím gợi ý màu xanh dương giúp bé tìm nhanh vị trí chữ cái trên QWERTY.
                    </p>
                  )}
                </div>
                <div className={styles.btnPair}>
                  <Button variant="secondary" onClick={handleBackspace} disabled={typedLetters.length === 0}>
                    Xoá 1 chữ
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setTypeWordIdx((i) => i + 1);
                      setTypedLetters([]);
                      setTypeStatus('idle');
                    }}
                  >
                    Từ tiếp theo
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {activeMode === 'speaker' ? (
            <div className={styles.speakerStage} aria-label="Bài tập bấm nút loa nghe từ">
              <div className={styles.speakerBanner}>
                <div className={styles.speakerControls}>
                  <AudioButton
                    mode="normal"
                    state={speakerNormalState}
                    onClick={() => handlePlaySpeakerDrill(0.85)}
                    ariaLabel="Bấm loa nghe bình thường"
                  />
                  <AudioButton
                    mode="slow"
                    state={speakerSlowState}
                    onClick={() => handlePlaySpeakerDrill(0.6)}
                    ariaLabel="Bấm rùa nghe chậm"
                  />
                </div>
                <div className={styles.speakerPrompt}>
                  <h2 className={styles.stageSubTitle}>Bấm nút loa rồi chọn hình đúng</h2>
                  <p className={styles.statusText}>
                    Đã bấm nghe <strong>{listenedCount}</strong> lần · Nếu nghe chưa rõ, bé bấm nút
                    rùa xanh để nghe chậm lại nhé!
                  </p>
                </div>
              </div>

              <div className={styles.speakerCardsGrid} role="group" aria-label="Chọn tranh đúng với âm thanh">
                {speakerOptions.map((word) => {
                  const isPicked = pickedSpeakerId === word.id;
                  let cardState: PictureCardState = isPicked ? 'selected' : 'default';
                  if (speakerFeedback === 'correct' && word.id === speakerTarget.id) {
                    cardState = 'correct';
                  } else if (speakerFeedback === 'wrong' && isPicked) {
                    cardState = 'wrong';
                  }

                  return (
                    <PictureCard
                      key={word.id}
                      label={word.word}
                      imageSrc={getWordImageSrc(word)}
                      state={cardState}
                      showLabel={speakerFeedback !== 'none'}
                      onClick={() => handlePickSpeakerCard(word.id)}
                      className={styles.speakerPicCard}
                    />
                  );
                })}
              </div>

              <div className={styles.bottomBar}>
                <div className={styles.msgArea}>
                  {speakerFeedback === 'correct' ? (
                    <FeedbackToast variant="correct" message={`Chuẩn luôn! Đó là "${speakerTarget.word}".`} />
                  ) : speakerFeedback === 'wrong' ? (
                    <FeedbackToast variant="try-again" message="Bé bấm loa nghe lại lần nữa nhé!" />
                  ) : (
                    <p className={styles.statusText}>
                      Khi thi IOE thật, luôn bấm loa nghe hết câu trước khi chọn đáp án.
                    </p>
                  )}
                </div>
                <Button
                  variant="primary"
                  onClick={() => {
                    setSpeakerRoundIdx((i) => i + 1);
                    setPickedSpeakerId(null);
                    setSpeakerFeedback('none');
                  }}
                >
                  Câu nghe tiếp
                </Button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
