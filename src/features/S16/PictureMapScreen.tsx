import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { PrintPdfSvg, StorySceneSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, FeedbackToast, type AudioButtonState } from '../../components';
import type { StoryPage } from '../../content/types';
import { getTopicById } from '../../content';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi, resolveStory } from '../shared/storyHelpers';
import styles from './PictureMapScreen.module.css';

type PictureMapViewState = 'empty' | 'dragging' | 'correct';

const SLOT_TITLES: Record<string, string> = {
  beginning: 'Đầu truyện',
  middle: 'Giữa truyện',
  end: 'Cuối truyện',
};

function parsePictureMapState(raw: string | null): PictureMapViewState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'dragging' || lower === 'correct') return lower;
  return 'empty';
}

export function PictureMapScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const story = useMemo(() => resolveStory(id), [id]);
  const topic = useMemo(() => getTopicById(story.topic), [story.topic]);
  const paramState = parsePictureMapState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const expectedPages = story.pictureMap.pages;
  const slots = story.pictureMap.slots;

  // Deterministic scrambled tray order so cards don't start already solved
  const trayOrder = useMemo(() => {
    const base = [...expectedPages];
    if (base.length === 4) {
      return [base[1], base[3], base[0], base[2]];
    }
    return base.slice().reverse();
  }, [expectedPages]);

  const [placedPages, setPlacedPages] = useState<(number | null)[]>(() => slots.map(() => null));
  const [selectedTrayPage, setSelectedTrayPage] = useState<number | null>(null);
  const [draggingPage, setDraggingPage] = useState<number | null>(null);
  const [hoverSlotIdx, setHoverSlotIdx] = useState<number | null>(null);
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  const dragStartRef = useRef<{ pageNum: number; x: number; y: number; moved: boolean } | null>(
    null,
  );
  const suppressClickRef = useRef<number | null>(null);

  useEffect(() => {
    if (paramState === 'correct') {
      setPlacedPages([...expectedPages]);
      setSelectedTrayPage(null);
      setDraggingPage(null);
      setHoverSlotIdx(null);
      setCheckState('correct');
    } else if (paramState === 'dragging') {
      const next = slots.map((_, idx) => (idx === 0 ? expectedPages[0] : null));
      setPlacedPages(next);
      const nextCard = expectedPages[1] ?? trayOrder[0] ?? null;
      setSelectedTrayPage(nextCard);
      setDraggingPage(nextCard);
      setHoverSlotIdx(1);
      setCheckState('idle');
    } else {
      setPlacedPages(slots.map(() => null));
      setSelectedTrayPage(null);
      setDraggingPage(null);
      setHoverSlotIdx(null);
      setCheckState('idle');
    }
  }, [expectedPages, paramState, slots, story.id, trayOrder]);

  useEffect(() => {
    void hydrate();
    return () => {
      player.stop();
    };
  }, [hydrate]);

  const placedSet = useMemo(
    () => new Set(placedPages.filter((p): p is number => p !== null)),
    [placedPages],
  );
  const remainingTray = trayOrder.filter((pageNum) => !placedSet.has(pageNum));

  const placePageIntoSlot = (pageNum: number, slotIdx: number) => {
    setPlacedPages((prev) => {
      const next = prev.map((val) => (val === pageNum ? null : val));
      next[slotIdx] = pageNum;
      return next;
    });
    setSelectedTrayPage(null);
    setDraggingPage(null);
    setHoverSlotIdx(null);
    setCheckState('idle');
  };

  const handleClearSlot = (slotIdx: number) => {
    setPlacedPages((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setCheckState('idle');
  };

  const handleCheckOrder = () => {
    if (placedPages.some((p) => p === null)) {
      setCheckState('wrong');
      return;
    }
    const allMatch = placedPages.every((p, idx) => p === expectedPages[idx]);
    setCheckState(allMatch ? 'correct' : 'wrong');
    if (allMatch) {
      void player.play('sfx_great_job', {
        kind: 'sentence',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: 'Great job!',
      });
    }
  };

  const handlePointerDownCard = (pageNum: number, e: React.PointerEvent<HTMLButtonElement>) => {
    dragStartRef.current = { pageNum, x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMoveCard = (e: React.PointerEvent<HTMLButtonElement>) => {
    const current = dragStartRef.current;
    if (!current) return;
    const dist = Math.hypot(e.clientX - current.x, e.clientY - current.y);
    if (dist >= 6) {
      current.moved = true;
      setDraggingPage(current.pageNum);
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const slotEl = target?.closest<HTMLElement>('[data-slot-index]');
      if (slotEl) {
        const idx = Number(slotEl.dataset.slotIndex);
        setHoverSlotIdx(Number.isInteger(idx) ? idx : null);
      } else {
        setHoverSlotIdx(null);
      }
    }
  };

  const handlePointerUpCard = (pageNum: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const current = dragStartRef.current;
    dragStartRef.current = null;
    if (current?.moved) {
      suppressClickRef.current = pageNum;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const slotEl = target?.closest<HTMLElement>('[data-slot-index]');
      if (slotEl) {
        const idx = Number(slotEl.dataset.slotIndex);
        if (Number.isInteger(idx) && idx >= 0 && idx < slots.length) {
          placePageIntoSlot(pageNum, idx);
          return;
        }
      }
      setDraggingPage(null);
      setHoverSlotIdx(null);
    }
  };

  const handleClickTrayCard = (pageNum: number) => {
    if (suppressClickRef.current === pageNum) {
      suppressClickRef.current = null;
      return;
    }
    setSelectedTrayPage((prev) => (prev === pageNum ? null : pageNum));
  };

  const pageMap = useMemo(() => {
    const m = new Map<number, StoryPage>();
    for (const p of story.pages) {
      m.set(p.n, p);
    }
    return m;
  }, [story.pages]);

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={story.title}
          subtitle={`Picture Map · Xếp tranh Đầu – Giữa – Cuối`}
          progressValue={placedSet.size}
          progressMax={slots.length}
          progressLabel="Tiến độ xếp tranh"
          audioState={guideState}
          onBack={() => navigate(`/story/${story.id}/quiz`)}
          onAudioGuide={() =>
            playGuideVi(
              `s16_${story.id}`,
              'Bé hãy kéo hoặc chạm vào các bức tranh bên dưới rồi đặt vào đúng thứ tự Đầu truyện, Giữa truyện, Cuối truyện nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại câu hỏi truyện ${story.title}`}
        />

        <section className={styles.cardShell} aria-label="Bảng xếp thứ tự tranh truyện">
          <div className={styles.slotsRow} role="group" aria-label="Các ô thứ tự câu chuyện">
            {slots.map((slotKey, idx) => {
              const placedPageNum = placedPages[idx];
              const placedPage = placedPageNum ? pageMap.get(placedPageNum) : undefined;
              const isDropHighlight =
                hoverSlotIdx === idx || (selectedTrayPage !== null && placedPageNum === null);
              const isCorrectSlot =
                checkState === 'correct' && placedPageNum === expectedPages[idx];
              const isWrongSlot =
                checkState === 'wrong' &&
                placedPageNum !== null &&
                placedPageNum !== expectedPages[idx];

              return (
                <div key={`${slotKey}-${idx}`} className={styles.slotItemWrap}>
                  <button
                    type="button"
                    data-slot-index={idx}
                    className={`${styles.slotBox} ${isDropHighlight ? styles.slotHighlight : ''} ${isCorrectSlot ? styles.slotCorrect : ''} ${isWrongSlot ? styles.slotWrong : ''}`}
                    onClick={() => {
                      if (selectedTrayPage !== null) {
                        placePageIntoSlot(selectedTrayPage, idx);
                      } else if (placedPageNum !== null) {
                        handleClearSlot(idx);
                      }
                    }}
                    aria-label={`Ô ${idx + 1}: ${SLOT_TITLES[slotKey] ?? slotKey}${placedPage ? `, đã đặt tranh trang ${placedPage.n}` : ', đang trống'}`}
                  >
                    <span className={styles.slotTag}>
                      {idx + 1}. {SLOT_TITLES[slotKey] ?? slotKey}
                    </span>

                    {placedPage ? (
                      <div className={styles.placedContent}>
                        <StorySceneSvg
                          storyId={story.id}
                          topicId={story.topic}
                          pageNumber={placedPage.n}
                          pageText={placedPage.text}
                          title={story.title}
                          className={styles.cardSvg}
                        />
                        <p className={styles.cardCaption} lang="en">
                          {placedPage.text}
                        </p>
                      </div>
                    ) : (
                      <div className={styles.emptySlotInner}>
                        <span className={styles.emptyPlus}>+</span>
                        <span className={styles.emptyHint}>
                          {hoverSlotIdx === idx ? 'Thả tranh vào đây' : 'Đặt tranh vào đây'}
                        </span>
                      </div>
                    )}
                  </button>
                  {idx < slots.length - 1 ? (
                    <span className={styles.flowArrow} aria-hidden="true">
                      →
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className={styles.traySection}>
            <div className={styles.trayHeader}>
              <h2 className={styles.trayTitle}>
                Tranh của truyện {topic ? `(${topic.titleVi})` : ''}
              </h2>
              <span className={styles.traySub}>
                {remainingTray.length > 0
                  ? 'Kéo tranh lên ô hoặc chạm tranh rồi chạm ô để xếp'
                  : 'Đã xếp đủ 4 tranh! Bấm Kiểm tra hoặc chuyển sang Mind Map'}
              </span>
            </div>

            {remainingTray.length > 0 ? (
              <div className={styles.trayGrid} role="group" aria-label="Kho tranh cần xếp">
                {remainingTray.map((pageNum) => {
                  const page = pageMap.get(pageNum);
                  if (!page) return null;
                  const isSelected = selectedTrayPage === pageNum;
                  const isDragging = draggingPage === pageNum;
                  return (
                    <button
                      key={page.n}
                      type="button"
                      className={`${styles.trayCard} ${isSelected ? styles.trayCardSelected : ''} ${isDragging ? styles.trayCardDragging : ''}`}
                      onPointerDown={(e) => handlePointerDownCard(page.n, e)}
                      onPointerMove={handlePointerMoveCard}
                      onPointerUp={(e) => handlePointerUpCard(page.n, e)}
                      onClick={() => handleClickTrayCard(page.n)}
                      aria-pressed={isSelected}
                      aria-label={`Tranh trang ${page.n}: ${page.text}`}
                    >
                      <StorySceneSvg
                        storyId={story.id}
                        topicId={story.topic}
                        pageNumber={page.n}
                        pageText={page.text}
                        title={story.title}
                        className={styles.cardSvg}
                      />
                      <span className={styles.cardCaption} lang="en">
                        {page.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className={styles.bottomBar}>
            <div className={styles.feedbackSlot}>
              {checkState === 'correct' ? (
                <FeedbackToast
                  variant="correct"
                  message="Đúng thứ tự Đầu – Giữa – Cuối rồi! Xuất sắc!"
                />
              ) : null}
              {checkState === 'wrong' ? (
                <FeedbackToast
                  variant="try-again"
                  message="Bé kiểm tra lại thứ tự các tranh rồi đổi chỗ nhé!"
                />
              ) : null}
            </div>

            <div className={styles.ctaGroup}>
              <Button
                variant="secondary"
                onClick={() => window.print()}
                aria-label="In phiếu Picture Map ra PDF"
              >
                <span className={styles.printBtnInner}>
                  <PrintPdfSvg className={styles.printIcon} />
                  <span>In phiếu (PDF)</span>
                </span>
              </Button>
              <Button variant="secondary" onClick={handleCheckOrder}>
                Kiểm tra thứ tự
              </Button>
              <Button variant="primary" onClick={() => navigate(`/story/${story.id}/mind-map`)}>
                Sang Mind Map
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
