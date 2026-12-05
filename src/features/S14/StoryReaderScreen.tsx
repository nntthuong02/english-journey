import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { BookPageSvg, StorySceneSvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { AudioButton, Button, Mascot, WordImage, type AudioButtonState } from '../../components';
import { getTopicById, loadStories } from '../../content';
import { LessonHeader } from '../shared/LessonHeader';
import {
  buildWordLookup,
  computeStoryWordTimings,
  normalizeWordToken,
  playGuideVi,
  resolveStory,
} from '../shared/storyHelpers';
import styles from './StoryReaderScreen.module.css';

function parseReaderParams(
  searchParams: URLSearchParams,
  totalPages: number,
): {
  initialPageIdx: number;
  popupPreset: boolean;
} {
  const state = (searchParams.get('state') ?? '').toLowerCase();
  const pageParam = Number(searchParams.get('page'));
  if (state === 'last-page' || state === 'last') {
    return { initialPageIdx: Math.max(0, totalPages - 1), popupPreset: false };
  }
  if (state === 'word-popup' || state === 'popup') {
    return { initialPageIdx: 0, popupPreset: true };
  }
  if (Number.isInteger(pageParam) && pageParam >= 1 && pageParam <= totalPages) {
    return { initialPageIdx: pageParam - 1, popupPreset: false };
  }
  return { initialPageIdx: 0, popupPreset: false };
}

export function StoryReaderScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const allStories = useMemo(() => loadStories(), []);
  const story = useMemo(
    () => resolveStory(id, searchParams.get('topic') ?? undefined),
    [id, searchParams],
  );
  const topic = useMemo(() => getTopicById(story.topic), [story.topic]);
  const wordLookup = useMemo(() => buildWordLookup(), []);
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const { initialPageIdx, popupPreset } = parseReaderParams(searchParams, story.pages.length);

  const [pageIdx, setPageIdx] = useState(initialPageIdx);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [readState, setReadState] = useState<AudioButtonState>('idle');
  const [slowMode, setSlowMode] = useState(false);

  const karaokeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const currentPage = story.pages[pageIdx] ?? story.pages[0];
  const tokens = useMemo(
    () => (currentPage?.text.trim() ? currentPage.text.trim().split(/\s+/) : []),
    [currentPage],
  );

  useEffect(() => {
    setPageIdx(initialPageIdx);
    if (popupPreset) {
      const firstPage = story.pages[0];
      const firstTokens = firstPage?.text.trim().split(/\s+/) ?? [];
      let matchedIdx = firstTokens.findIndex((tok) => {
        const clean = normalizeWordToken(tok);
        const entry = wordLookup.get(clean);
        return Boolean(entry && getWordImageSrc(entry));
      });
      if (matchedIdx < 0) {
        matchedIdx = firstTokens.findIndex((tok) => wordLookup.has(normalizeWordToken(tok)));
      }
      if (matchedIdx < 0) matchedIdx = 0;
      const pick = normalizeWordToken(firstTokens[matchedIdx] ?? 'pencil');
      setActiveWordIdx(matchedIdx);
      setSelectedToken(pick);
    } else {
      setActiveWordIdx(-1);
      setSelectedToken(null);
    }
  }, [initialPageIdx, popupPreset, story.id, story.pages, wordLookup]);

  useEffect(() => {
    return () => {
      player.stop();
      if (karaokeTimerRef.current !== null) {
        window.clearInterval(karaokeTimerRef.current);
      }
    };
  }, []);

  const stopKaraoke = () => {
    if (karaokeTimerRef.current !== null) {
      window.clearInterval(karaokeTimerRef.current);
      karaokeTimerRef.current = null;
    }
  };

  const effectiveRate = slowMode ? 'slow' : preferredVoiceRate;

  const handleReadPage = () => {
    if (!currentPage) return;
    if (readState === 'playing') {
      stopKaraoke();
      player.stop();
      setReadState('idle');
      setActiveWordIdx(-1);
      return;
    }

    stopKaraoke();
    setReadState('playing');
    const windows = computeStoryWordTimings(currentPage.text, currentPage.timings, effectiveRate);
    const startMs = Date.now();
    if (windows.length > 0) {
      setActiveWordIdx(0);
      karaokeTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startMs;
        const foundIdx = windows.findIndex((w) => elapsed >= w.startMs && elapsed <= w.endMs);
        if (foundIdx >= 0) {
          setActiveWordIdx(foundIdx);
        } else if (elapsed > windows[windows.length - 1].endMs) {
          stopKaraoke();
        }
      }, 50);
    }

    void player
      .play(`story_${story.id}_p${currentPage.n}`, {
        kind: 'story',
        src: currentPage.audio,
        lang: 'en-US',
        rate: effectiveRate,
        text: currentPage.text,
        onEnd: () => {
          stopKaraoke();
          setReadState('idle');
          setActiveWordIdx(-1);
        },
        onError: () => {
          stopKaraoke();
          setReadState('idle');
          setActiveWordIdx(-1);
        },
      })
      .then((res) => {
        if (!res.ok) {
          stopKaraoke();
          setReadState('idle');
        }
      });
  };

  const handleTapWord = (token: string, idx: number) => {
    const clean = normalizeWordToken(token);
    if (!clean) return;
    setActiveWordIdx(idx);
    setSelectedToken(clean);
    void player.play(`word_${clean}`, {
      kind: 'word',
      lang: 'en-US',
      rate: effectiveRate,
      text: clean,
    });
  };

  const selectedWordEntry = selectedToken ? wordLookup.get(selectedToken.toLowerCase()) : undefined;
  const selectedWordImg = selectedWordEntry ? getWordImageSrc(selectedWordEntry) : null;
  const isLastPage = pageIdx >= story.pages.length - 1;

  const goToPage = (nextIdx: number) => {
    stopKaraoke();
    player.stop();
    setReadState('idle');
    setActiveWordIdx(-1);
    setSelectedToken(null);
    setPageIdx(Math.max(0, Math.min(story.pages.length - 1, nextIdx)));
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={story.title}
          subtitle={`Đọc truyện · ${topic?.titleVi ?? story.topic.toUpperCase()} · Trang ${pageIdx + 1}/${story.pages.length}`}
          progressValue={pageIdx + 1}
          progressMax={story.pages.length}
          progressLabel="Tiến độ đọc truyện"
          audioState={guideState}
          onBack={() => navigate(`/topic/${story.topic}`)}
          onAudioGuide={() =>
            playGuideVi(
              `s14_${story.id}`,
              'Bé bấm nút loa để nghe đọc cả trang, hoặc chạm vào từng chữ để xem nghĩa và nghe phát âm nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại đảo ${topic?.title ?? story.topic}`}
        />

        <section className={styles.cardShell} aria-label="Sách truyện tương tác">
          <div className={styles.bookGrid}>
            <div className={styles.illustrationCol}>
              <div className={styles.pictureFrame}>
                <StorySceneSvg
                  storyId={story.id}
                  topicId={story.topic}
                  pageNumber={currentPage?.n ?? pageIdx + 1}
                  pageText={currentPage?.text ?? ''}
                  title={story.title}
                  className={styles.sceneSvg}
                />
              </div>

              <div className={styles.pageDotsRow} aria-label="Chọn trang truyện">
                {story.pages.map((p, idx) => (
                  <button
                    key={p.n}
                    type="button"
                    className={`${styles.pageDot} ${idx === pageIdx ? styles.pageDotActive : ''}`}
                    onClick={() => goToPage(idx)}
                    aria-label={`Trang ${p.n}`}
                    aria-current={idx === pageIdx ? 'page' : undefined}
                  >
                    {p.n}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.textCol}>
              <div className={styles.readControls}>
                <AudioButton
                  mode="normal"
                  state={readState}
                  onClick={handleReadPage}
                  ariaLabel="Nghe đọc trang này"
                />
                <AudioButton
                  mode="slow"
                  state={slowMode ? 'playing' : 'idle'}
                  onClick={() => setSlowMode((prev) => !prev)}
                  ariaLabel={slowMode ? 'Tắt chế độ đọc chậm' : 'Bật chế độ đọc chậm'}
                />
                <select
                  className={styles.storySelect}
                  value={story.id}
                  onChange={(e) => navigate(`/story/${e.target.value}`)}
                  aria-label="Chọn truyện"
                >
                  {allStories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.topic.toUpperCase()} · {item.title}
                    </option>
                  ))}
                </select>
                <span className={styles.tapHint}>Chạm vào từng từ để nghe & xem nghĩa</span>
              </div>

              <div className={styles.sentenceBox} lang="en" aria-label="Nội dung trang truyện">
                {tokens.map((token, idx) => {
                  const isActive = idx === activeWordIdx;
                  return (
                    <button
                      key={`${token}-${idx}`}
                      type="button"
                      className={`${styles.wordBtn} ${isActive ? styles.wordActive : ''}`}
                      onClick={() => handleTapWord(token, idx)}
                    >
                      {token}
                    </button>
                  );
                })}
              </div>

              {selectedToken ? (
                <div
                  className={styles.wordPopup}
                  role="dialog"
                  aria-label={`Nghĩa của từ ${selectedToken}`}
                >
                  <div className={styles.popupThumb}>
                    {selectedWordImg ? (
                      <WordImage
                        src={selectedWordImg}
                        alt={selectedToken}
                        placeholderLabel={selectedToken}
                      />
                    ) : (
                      <BookPageSvg className={styles.popupSvg} />
                    )}
                  </div>
                  <div className={styles.popupInfo}>
                    <div className={styles.popupTop}>
                      <strong className={styles.popupWord} lang="en">
                        {selectedWordEntry?.word ?? selectedToken}
                      </strong>
                      {selectedWordEntry?.ipa ? (
                        <span className={styles.popupIpa}>{selectedWordEntry.ipa}</span>
                      ) : null}
                    </div>
                    <p className={styles.popupVi}>
                      {selectedWordEntry?.vi ?? 'Từ vựng trong truyện — chạm loa để nghe lại'}
                    </p>
                  </div>
                  <AudioButton
                    mode="normal"
                    state="idle"
                    onClick={() => handleTapWord(selectedToken, activeWordIdx)}
                    ariaLabel={`Nghe lại từ ${selectedToken}`}
                  />
                  <button
                    type="button"
                    className={styles.closePopupBtn}
                    onClick={() => setSelectedToken(null)}
                    aria-label="Đóng thẻ từ"
                  >
                    ✕
                  </button>
                </div>
              ) : null}

              {isLastPage ? (
                <div className={styles.lastBanner}>
                  <Mascot pose="cheer" size="sm" />
                  <div>
                    <p className={styles.lastTitle} lang="en">
                      The End!
                    </p>
                    <p className={styles.lastSub}>
                      Bé đọc hết truyện rồi! Sang trả lời câu hỏi nhé.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className={styles.navRow}>
                <Button
                  variant="secondary"
                  disabled={pageIdx === 0}
                  onClick={() => goToPage(pageIdx - 1)}
                >
                  Trang trước
                </Button>

                {isLastPage ? (
                  <Button variant="primary" onClick={() => navigate(`/story/${story.id}/quiz`)}>
                    Làm câu hỏi sau truyện
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => goToPage(pageIdx + 1)}>
                    Trang tiếp theo
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
