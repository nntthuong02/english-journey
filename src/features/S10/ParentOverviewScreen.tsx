import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { getTodayStudySeconds } from '../../app/studyTimer';
import { player } from '../../audio';
import { AudioButton, Button, Chart, Mascot, ParentCard, type ChartDatum } from '../../components';
import { getDialogById, getShowAndTellById, getStoryById, loadWords } from '../../content';
import type { Word } from '../../content/types';
import { progressRepo, recordingsRepo, rewardsRepo, sessionsRepo } from '../../db';
import type {
  RecordingKind,
  RecordingRecord,
  RewardRecord,
  SessionRecord,
  WordProgressRecord,
} from '../../db/types';
import { ParentHeader } from '../shared/ParentHeader';
import { resolveVideoById } from '../shared/speakingHelpers';
import styles from './ParentOverviewScreen.module.css';

type OverviewPreviewState = 'empty' | 'populated';

function parseOverviewState(raw: string | null): OverviewPreviewState | null {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'empty' || lower === 'populated') {
    return lower;
  }
  return null;
}

interface SampleTrickyWord {
  word: Word;
  wrongCount: number;
  hintNote: string;
}

interface DisplayRecording {
  id: string;
  kind: RecordingKind;
  refId: string;
  createdAt: string;
  parentStars: number;
  blob: Blob | null;
  label: string;
}

const SAMPLE_RECORDINGS: readonly DisplayRecording[] = [
  {
    id: 'sample-rec-1',
    kind: 'card',
    refId: 'pencil_case',
    createdAt: '2026-12-05T09:15:00Z',
    parentStars: 3,
    blob: null,
    label: 'Flashcard · pencil case',
  },
  {
    id: 'sample-rec-2',
    kind: 'card',
    refId: 'eraser',
    createdAt: '2026-12-04T19:40:00Z',
    parentStars: 2,
    blob: null,
    label: 'Flashcard · eraser',
  },
];

const KIND_LABELS: Record<RecordingKind, string> = {
  card: 'Flashcard',
  dialog: 'Hội thoại',
  retell: 'Kể lại truyện',
  shadow: 'Shadowing',
  showtell: 'Show & Tell',
};

function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

export function ParentOverviewScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const previewState = parseOverviewState(searchParams.get('state'));
  const allWords = useMemo(() => loadWords(), []);
  const wordMap = useMemo(() => new Map(allWords.map((w) => [w.id, w])), [allWords]);

  const [wordProgress, setWordProgress] = useState<WordProgressRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [playingRecId, setPlayingRecId] = useState<string | null>(null);
  const [sampleStars, setSampleStars] = useState<Record<string, number>>({
    'sample-rec-1': 3,
    'sample-rec-2': 2,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) {
        if (!cancelled) {
          setWordProgress([]);
          setSessions([]);
          setRewards([]);
          setRecordings([]);
        }
        return;
      }

      const [prog, sess, rew, recs] = await Promise.all([
        progressRepo.listByProfile(profile.id),
        sessionsRepo.listByProfile(profile.id),
        rewardsRepo.listByProfile(profile.id),
        recordingsRepo.listByProfile(profile.id),
      ]);

      if (!cancelled) {
        setWordProgress(prog);
        setSessions(sess);
        setRewards(rew);
        setRecordings(recs);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  useEffect(() => {
    return () => {
      player.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const hasRealData =
    wordProgress.length > 0 || sessions.length > 0 || rewards.length > 0 || recordings.length > 0;

  const isEmpty = previewState === 'empty' || (previewState === null && !hasRealData);
  const useSample = previewState === 'populated' && !hasRealData;

  const metrics = useMemo(() => {
    if (isEmpty) {
      return {
        masteredCount: 0,
        seenCount: 0,
        studyMinutes: 0,
        completedSessions: 0,
        totalStars: 0,
        stickerCount: 0,
        accuracyPct: 0,
        boxData: [
          { label: 'Hộp 1', value: 0, max: 10, color: '#FF8F74' },
          { label: 'Hộp 2', value: 0, max: 10, color: '#FFB020' },
          { label: 'Hộp 3', value: 0, max: 10, color: '#77C7F2' },
          { label: 'Hộp 4', value: 0, max: 10, color: '#2F80ED' },
          { label: 'Hộp 5', value: 0, max: 10, color: '#27AE60' },
        ] satisfies ChartDatum[],
        trickyWords: [] as SampleTrickyWord[],
        displayRecordings: [] as DisplayRecording[],
      };
    }

    if (useSample) {
      const sampleWords: SampleTrickyWord[] = [
        wordMap.get('eraser'),
        wordMap.get('pencil_case'),
        wordMap.get('ruler'),
      ]
        .filter((w): w is Word => Boolean(w))
        .map((word, idx) => ({
          word,
          wrongCount: 3 - idx,
          hintNote: idx === 0 ? 'Hay nhầm chữ e / a' : 'Cần ôn lại chính tả',
        }));

      return {
        masteredCount: 28,
        seenCount: 64,
        studyMinutes: 45,
        completedSessions: 4,
        totalStars: 18,
        stickerCount: 5,
        accuracyPct: 86,
        boxData: [
          { label: 'Hộp 1', value: 10, max: 25, color: '#FF8F74' },
          { label: 'Hộp 2', value: 14, max: 25, color: '#FFB020' },
          { label: 'Hộp 3', value: 12, max: 25, color: '#77C7F2' },
          { label: 'Hộp 4', value: 18, max: 25, color: '#2F80ED' },
          { label: 'Hộp 5', value: 10, max: 25, color: '#27AE60' },
        ] satisfies ChartDatum[],
        trickyWords: sampleWords,
        displayRecordings: SAMPLE_RECORDINGS.map((rec) => ({
          ...rec,
          parentStars: sampleStars[rec.id] ?? rec.parentStars,
        })),
      };
    }

    const boxCounts = [0, 0, 0, 0, 0];
    let masteredCount = 0;
    let totalCorrect = 0;
    let totalWrong = 0;

    for (const rec of wordProgress) {
      if (rec.box >= 1 && rec.box <= 5) {
        boxCounts[rec.box - 1] += 1;
      }
      if (rec.box >= 4) {
        masteredCount += 1;
      }
      totalCorrect += rec.correct;
      totalWrong += rec.wrong;
    }

    const maxBoxCount = Math.max(10, ...boxCounts);
    const completedSessions = sessions.filter((s) => s.endedAt !== null).length;
    const totalStars = sessions.reduce((sum, s) => sum + s.stars, 0);

    let totalDurationMs = 0;
    for (const s of sessions) {
      if (s.endedAt) {
        const diff = new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime();
        if (diff > 0 && diff < 3 * 3600 * 1000) {
          totalDurationMs += diff;
        }
      }
      for (const item of s.items) {
        if (item.durationMs && item.durationMs > 0) {
          totalDurationMs += item.durationMs;
        }
      }
    }
    const todayTimerSec = activeProfile ? getTodayStudySeconds(activeProfile.id) : 0;
    const measuredMinutes = Math.round((totalDurationMs + todayTimerSec * 1000) / 60000);
    const studyMinutes = Math.max(
      completedSessions > 0 ? Math.max(1, measuredMinutes) : measuredMinutes,
      0,
    );

    const stickerIds = new Set<string>();
    for (const r of rewards) {
      stickerIds.add(r.stickerId.replace(/^sticker_/, ''));
    }
    for (const s of sessions) {
      if (s.endedAt !== null && s.type === 'match' && s.topicId) {
        stickerIds.add(s.topicId);
      }
    }

    const totalAttempts = totalCorrect + totalWrong;
    const accuracyPct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

    const trickyWords: SampleTrickyWord[] = wordProgress
      .filter((rec) => rec.wrong > 0)
      .sort((a, b) => b.wrong - a.wrong)
      .slice(0, 4)
      .map((rec) => {
        const word = wordMap.get(rec.wordId);
        if (!word) return null;
        const topError = Object.entries(rec.letterErrors).sort((a, b) => b[1] - a[1])[0]?.[0];
        return {
          word,
          wrongCount: rec.wrong,
          hintNote: topError ? `Lỗi chữ: ${topError}` : `Hộp ${rec.box} · Cần ôn thêm`,
        };
      })
      .filter((item): item is SampleTrickyWord => item !== null);

    const displayRecordings: DisplayRecording[] = recordings.slice(0, 10).map((rec) => {
      const refWord = wordMap.get(rec.refId);
      const refTitle =
        refWord?.word ??
        (rec.kind === 'dialog' ? getDialogById(rec.refId)?.title : undefined) ??
        (rec.kind === 'retell' ? getStoryById(rec.refId)?.title : undefined) ??
        (rec.kind === 'showtell' ? getShowAndTellById(rec.refId)?.title : undefined) ??
        (rec.kind === 'shadow' ? resolveVideoById(rec.refId)?.title : undefined) ??
        rec.refId;
      return {
        id: rec.id,
        kind: rec.kind,
        refId: rec.refId,
        createdAt: rec.createdAt,
        parentStars: rec.parentStars,
        blob: rec.blob,
        label: `${KIND_LABELS[rec.kind]} · ${refTitle}`,
      };
    });

    return {
      masteredCount,
      seenCount: wordProgress.length,
      studyMinutes,
      completedSessions,
      totalStars,
      stickerCount: stickerIds.size,
      accuracyPct,
      boxData: [
        { label: 'Hộp 1', value: boxCounts[0], max: maxBoxCount, color: '#FF8F74' },
        { label: 'Hộp 2', value: boxCounts[1], max: maxBoxCount, color: '#FFB020' },
        { label: 'Hộp 3', value: boxCounts[2], max: maxBoxCount, color: '#77C7F2' },
        { label: 'Hộp 4', value: boxCounts[3], max: maxBoxCount, color: '#2F80ED' },
        { label: 'Hộp 5', value: boxCounts[4], max: maxBoxCount, color: '#27AE60' },
      ] satisfies ChartDatum[],
      trickyWords,
      displayRecordings,
    };
  }, [
    activeProfile,
    isEmpty,
    useSample,
    wordMap,
    wordProgress,
    sessions,
    rewards,
    recordings,
    sampleStars,
  ]);

  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const handlePlayWord = (word: Word) => {
    const audioId = preferredVoiceRate === 'slow' ? word.audio.slow : word.audio.normal;
    void player.play(audioId, {
      kind: 'word',
      lang: 'en-US',
      rate: preferredVoiceRate,
      text: word.word,
    });
  };

  const handlePlayRecording = (rec: DisplayRecording) => {
    if (playingRecId === rec.id) {
      audioRef.current?.pause();
      player.stop();
      setPlayingRecId(null);
      return;
    }

    if (rec.blob) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const url = URL.createObjectURL(rec.blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingRecId(rec.id);
      audio.onended = () => setPlayingRecId(null);
      audio.onerror = () => setPlayingRecId(null);
      void audio.play().catch(() => setPlayingRecId(null));
      return;
    }

    const refWord = wordMap.get(rec.refId);
    setPlayingRecId(rec.id);
    void player
      .play(refWord?.audio.normal ?? rec.refId, {
        kind: 'word',
        lang: 'en-US',
        rate: 0.85,
        text: refWord?.word ?? rec.refId,
        onEnd: () => setPlayingRecId(null),
        onError: () => setPlayingRecId(null),
      })
      .then((res) => {
        if (!res.ok) setPlayingRecId(null);
      });
  };

  const handleRateRecording = async (recId: string, stars: number) => {
    if (useSample) {
      setSampleStars((prev) => ({ ...prev, [recId]: stars }));
      return;
    }
    const updated = await recordingsRepo.setParentStars(recId, stars);
    if (updated) {
      setRecordings((prev) => prev.map((r) => (r.id === recId ? updated : r)));
    }
  };

  const handleDeleteRecording = async (recId: string) => {
    if (useSample) return;
    if (playingRecId === recId) {
      audioRef.current?.pause();
      player.stop();
      setPlayingRecId(null);
    }
    await recordingsRepo.remove(recId);
    setRecordings((prev) => prev.filter((r) => r.id !== recId));
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <ParentHeader
          activeTab="overview"
          childName={activeProfile?.name ?? (useSample ? 'Bin' : null)}
          avatarSrc={activeProfile?.avatar ?? '/img/ui/avatar_kid.png'}
        />

        <section className={styles.kpiGrid} aria-label="Chỉ số học tập tổng quan">
          <ParentCard
            variant="highlight"
            title="Từ đã thuộc"
            value={metrics.masteredCount}
            subtitle={`Đã gặp ${metrics.seenCount}/500 từ`}
          />
          <ParentCard
            title="Thời gian học"
            value={`${metrics.studyMinutes} phút`}
            subtitle={`${metrics.completedSessions} phiên hoàn thành`}
          />
          <ParentCard
            title="Sao & Sticker"
            value={`${metrics.totalStars} sao`}
            subtitle={`${metrics.stickerCount}/24 sticker đảo`}
          />
          <ParentCard
            title="Tỉ lệ làm đúng"
            value={isEmpty ? '—' : `${metrics.accuracyPct}%`}
            subtitle={isEmpty ? 'Chưa có lượt luyện' : 'Trên các bài đã làm'}
          />
        </section>

        {isEmpty ? (
          <section className={styles.emptyCard} aria-labelledby="s10-empty-heading">
            <Mascot pose="hello" size="md" />
            <div className={styles.emptyBody}>
              <h2 id="s10-empty-heading" className={styles.emptyTitle}>
                Chưa có dữ liệu học tập
              </h2>
              <p className={styles.emptyDesc}>
                Bé chưa có từ đã học hay bản ghi âm nào trên thiết bị này. Ba mẹ hãy mở Bản đồ phiêu
                lưu để bé học bài đầu tiên nhé!
              </p>
              <div className={styles.emptyActions}>
                <Button variant="primary" onClick={() => navigate('/map')}>
                  Vào học cùng bé
                </Button>
                <Button variant="secondary" onClick={() => navigate('/parent/settings')}>
                  Mở cài đặt
                </Button>
              </div>
            </div>
          </section>
        ) : (
          <div className={styles.detailGrid}>
            <div className={styles.chartCol}>
              <Chart
                title="Phân bố từ theo 5 hộp ghi nhớ (SRS)"
                data={metrics.boxData}
                unit=" từ"
              />
            </div>

            <section className={styles.panel} aria-labelledby="s10-tricky-heading">
              <h2 id="s10-tricky-heading" className={styles.panelTitle}>
                Từ cần chú ý
              </h2>
              {metrics.trickyWords.length === 0 ? (
                <p className={styles.panelEmpty}>Chưa có từ hay sai. Bé đang ghi nhớ rất tốt!</p>
              ) : (
                <ul className={styles.list}>
                  {metrics.trickyWords.map((item) => (
                    <li key={item.word.id} className={styles.listItem}>
                      <div className={styles.itemMeta}>
                        <span className={styles.itemWord} lang="en">
                          {item.word.word}
                        </span>
                        <span className={styles.itemSub}>
                          {item.word.vi} · {item.hintNote}
                        </span>
                      </div>
                      <div className={styles.itemRight}>
                        <span className={styles.wrongBadge}>Sai {item.wrongCount}</span>
                        <AudioButton
                          mode="normal"
                          onClick={() => handlePlayWord(item.word)}
                          ariaLabel={`Nghe từ ${item.word.word}`}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              className={`${styles.panel} ${styles.recordingsPanel}`}
              aria-labelledby="s10-rec-heading"
            >
              <h2 id="s10-rec-heading" className={styles.panelTitle}>
                Bản ghi âm của bé
              </h2>
              {metrics.displayRecordings.length === 0 ? (
                <p className={styles.panelEmpty}>
                  Chưa có bản ghi âm. Bé có thể bấm nút micro ở mặt sau Flashcard để thu âm giọng
                  đọc của mình.
                </p>
              ) : (
                <ul className={styles.recordingsGrid}>
                  {metrics.displayRecordings.map((rec) => {
                    const isPlaying = playingRecId === rec.id;
                    return (
                      <li key={rec.id} className={styles.recordingCard}>
                        <div className={styles.itemMeta}>
                          <span className={styles.recTitle}>{rec.label}</span>
                          <span className={styles.itemSub}>
                            Ngày {formatShortDate(rec.createdAt)}
                          </span>
                        </div>
                        <div className={styles.recActions}>
                          <Button
                            variant="secondary"
                            size="compact"
                            onClick={() => handlePlayRecording(rec)}
                          >
                            {isPlaying ? 'Đang phát' : 'Nghe lại'}
                          </Button>
                          {!useSample ? (
                            <Button
                              variant="secondary"
                              size="compact"
                              onClick={() => void handleDeleteRecording(rec.id)}
                              aria-label={`Xoá bản ghi ${rec.label}`}
                            >
                              Xoá
                            </Button>
                          ) : null}
                          <div
                            className={styles.starRating}
                            role="group"
                            aria-label={`Khen ngợi bản ghi ${rec.label}`}
                          >
                            {[1, 2, 3].map((starNum) => {
                              const active = starNum <= rec.parentStars;
                              return (
                                <button
                                  key={starNum}
                                  type="button"
                                  className={`${styles.starRateBtn} ${active ? styles.starRateActive : ''}`}
                                  onClick={() => void handleRateRecording(rec.id, starNum)}
                                  aria-label={`Tặng ${starNum} sao`}
                                  aria-pressed={active}
                                >
                                  <img
                                    src={assetUrl('/img/ui/star.png')}
                                    alt=""
                                    className={styles.rateStarImg}
                                    aria-hidden="true"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
