import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { player } from '../../audio';
import { Button, Mascot, WordImage, type AudioButtonState } from '../../components';
import { getWordsByTopic, loadWords } from '../../content';
import type { Word } from '../../content/types';
import { progressRepo } from '../../db';
import type { WordProgressRecord } from '../../db/types';
import { selectDueReviews } from '../../srs';
import { LessonHeader } from '../shared/LessonHeader';
import styles from './ReviewScreen.module.css';

type ReviewViewState = 'due' | 'empty';

function parseReviewState(raw: string | null): ReviewViewState | null {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'due' || lower === 'empty') {
    return lower;
  }
  return null;
}

export function ReviewScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const topicFilter = searchParams.get('topic')?.trim() || null;
  const paramState = parseReviewState(searchParams.get('state'));

  const allWords = useMemo(() => loadWords(), []);
  const [progressRecords, setProgressRecords] = useState<WordProgressRecord[]>([]);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) {
        if (!cancelled) setProgressRecords([]);
        return;
      }
      const list = await progressRepo.listByProfile(profile.id);
      if (!cancelled) {
        setProgressRecords(list);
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

  const realDueWords = useMemo(() => {
    const dueRecords = selectDueReviews(progressRecords, new Date(), 10);
    const wordMap = new Map(allWords.map((w) => [w.id, w]));
    return dueRecords
      .map((rec) => wordMap.get(rec.wordId))
      .filter((w): w is Word => Boolean(w) && (!topicFilter || w?.topic === topicFilter));
  }, [progressRecords, allWords, topicFilter]);

  const sampleDueWords = useMemo(() => {
    const pool = getWordsByTopic(topicFilter ?? 't05');
    const withImages = pool.filter((w) => w.image.kind !== 'none' && w.image.file !== null);
    return (withImages.length >= 3 ? withImages : pool).slice(0, 6);
  }, [topicFilter]);

  const activeMode: ReviewViewState = paramState ?? (realDueWords.length > 0 ? 'due' : 'empty');

  const dueWords: Word[] =
    activeMode === 'due' ? (realDueWords.length > 0 ? realDueWords : sampleDueWords) : [];

  const handleAudioGuide = () => {
    if (guideState === 'playing') {
      player.stop();
      setGuideState('idle');
      return;
    }
    const text =
      activeMode === 'due'
        ? `Hôm nay có ${dueWords.length} từ cần ôn lại. Bấm nút Ôn tập để bắt đầu nhé.`
        : 'Tuyệt vời! Hôm nay bé đã ôn đủ rồi. Bấm Bản đồ để khám phá tiếp nhé.';
    setGuideState('playing');
    void player
      .play(`s07_guide_${activeMode}`, {
        kind: 'vi',
        lang: 'vi-VN',
        text,
        onEnd: () => setGuideState('idle'),
        onError: () => setGuideState('idle'),
      })
      .then((res) => {
        if (!res.ok) setGuideState('idle');
      });
  };

  const handleSpeakWord = (word: Word) => {
    const audioId = preferredVoiceRate === 'slow' ? word.audio.slow : word.audio.normal;
    void player.play(audioId, {
      kind: 'word',
      lang: 'en-US',
      rate: preferredVoiceRate,
      text: word.word,
    });
  };

  const backTarget = topicFilter ? `/topic/${topicFilter}` : '/map';
  const previewWords = dueWords.slice(0, 6);

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Review today"
          subtitle="Ôn tập hôm nay"
          progressValue={activeMode === 'empty' ? 100 : 25}
          progressMax={100}
          progressLabel={
            activeMode === 'empty' ? 'Đã ôn xong hôm nay' : `${dueWords.length} từ cần ôn`
          }
          audioState={guideState}
          onBack={() => navigate(backTarget)}
          onAudioGuide={handleAudioGuide}
          backAriaLabel={topicFilter ? `Quay lại đảo ${topicFilter}` : 'Quay lại bản đồ'}
        />

        <section className={styles.cardShell} aria-labelledby="s07-heading">
          {activeMode === 'due' ? (
            <div className={styles.contentWrap}>
              <div className={styles.headingGroup}>
                <h2 id="s07-heading" className={styles.headingXl} lang="en">
                  Words ready to review
                </h2>
                <p className={styles.subtitle}>Có {dueWords.length} từ đang chờ bé ôn lại</p>
              </div>

              <ul className={styles.wordGrid} aria-label="Danh sách từ cần ôn tập">
                {previewWords.map((word) => (
                  <li key={word.id}>
                    <button
                      type="button"
                      className={styles.wordPreviewCard}
                      onClick={() => handleSpeakWord(word)}
                      aria-label={`Nghe từ ${word.word}`}
                    >
                      <div className={styles.wordArtWrap}>
                        <WordImage
                          src={getWordImageSrc(word)}
                          alt={word.word}
                          placeholderLabel={word.word}
                        />
                      </div>
                      <span className={styles.wordLabel} lang="en">
                        {word.word}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className={styles.ctaRow}>
                <Button
                  variant="primary"
                  onClick={() =>
                    navigate(
                      topicFilter
                        ? `/practice/srs-review?mode=review&topic=${encodeURIComponent(topicFilter)}&level=L2`
                        : '/practice/srs-review?mode=review&level=L2',
                    )
                  }
                >
                  Review
                </Button>
              </div>
            </div>
          ) : (
            <div className={styles.contentWrap}>
              <div className={styles.headingGroup}>
                <h2 id="s07-heading" className={styles.headingXl} lang="en">
                  All caught up!
                </h2>
                <p className={styles.subtitle}>Hôm nay bé đã ôn đủ rồi!</p>
              </div>

              <Mascot pose="cheer" size="lg" className={styles.mascot} />

              <div className={styles.ctaRow}>
                <Button variant="primary" onClick={() => navigate('/map')}>
                  Map
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
