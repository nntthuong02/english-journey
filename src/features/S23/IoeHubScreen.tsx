import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { loadIoeAttempts } from '../../app/ioeState';
import { useProfileStore } from '../../app/profileStore';
import { IoeSkillIconSvg, IoeTrophySvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, type AudioButtonState } from '../../components';
import { loadWords } from '../../content';
import { ioeResultsRepo, mistakesRepo, progressRepo } from '../../db';
import type { IoeResultRecord, MistakeRecord, WordProgressRecord } from '../../db/types';
import { resolveAdaptiveLevel, selectDueMistakes, type IoeAttemptRecord } from '../../ioe';
import { IOE_TYPE_LIST } from '../shared/ioeHelpers';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoeHubScreen.module.css';

type HubViewState = 'unlocked' | 'progress';

function parseHubState(raw: string | null): HubViewState | null {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'unlocked' || lower === 'progress') {
    return lower;
  }
  return null;
}

const SAMPLE_TYPE_ACCURACY: Readonly<Record<string, number>> = {
  Q1: 92,
  Q2: 74,
  Q3: 85,
  Q4: 78,
  Q5: 68,
  Q6: 82,
  Q7: 90,
  Q8: 88,
  Q9: 80,
  Q10: 72,
  Q11: 65,
};

export function IoeHubScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hydrate = useProfileStore((s) => s.hydrate);

  const paramState = parseHubState(searchParams.get('state'));
  const allWords = useMemo(() => loadWords(), []);
  const coreTotal = useMemo(
    () => Math.max(1, allWords.filter((w) => w.pack === 'core').length),
    [allWords],
  );

  const [wordProgress, setWordProgress] = useState<WordProgressRecord[]>([]);
  const [ioeResults, setIoeResults] = useState<IoeResultRecord[]>([]);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [attempts, setAttempts] = useState<IoeAttemptRecord[]>([]);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) return;
      const [prog, results, mistakeList] = await Promise.all([
        progressRepo.listByProfile(profile.id),
        ioeResultsRepo.listByProfile(profile.id),
        mistakesRepo.listByProfile(profile.id),
      ]);
      if (!cancelled) {
        setWordProgress(prog);
        setIoeResults(results);
        setMistakes(mistakeList);
        setAttempts(loadIoeAttempts(profile.id));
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

  const realMasteredCount = useMemo(
    () => wordProgress.filter((rec) => rec.box >= 3 || rec.correct >= 2).length,
    [wordProgress],
  );

  const activeState: HubViewState = paramState ?? 'unlocked';

  const adaptiveLevel = useMemo(() => resolveAdaptiveLevel(attempts), [attempts]);

  const dueMistakesCount = useMemo(() => {
    const realDue = selectDueMistakes(mistakes, new Date()).length;
    if (realDue > 0) return realDue;
    return paramState === 'progress' ? 4 : mistakes.length > 0 ? mistakes.length : 0;
  }, [mistakes, paramState]);

  const typeAccuracy = useMemo(() => {
    if (ioeResults.length === 0 && attempts.length === 0) {
      return activeState === 'progress'
        ? SAMPLE_TYPE_ACCURACY
        : Object.fromEntries(IOE_TYPE_LIST.map((item) => [item.type, 0]));
    }
    const sums: Record<string, [number, number]> = {};
    for (const res of ioeResults) {
      for (const [qType, [c, t]] of Object.entries(res.byType)) {
        const cur = sums[qType] ?? [0, 0];
        sums[qType] = [cur[0] + c, cur[1] + t];
      }
    }
    for (const att of attempts) {
      const cur = sums[att.type] ?? [0, 0];
      sums[att.type] = [cur[0] + (att.correct ? 1 : 0), cur[1] + 1];
    }
    const out: Record<string, number> = {};
    for (const item of IOE_TYPE_LIST) {
      const pair = sums[item.type];
      out[item.type] = pair && pair[1] > 0 ? Math.round((pair[0] / pair[1]) * 100) : 0;
    }
    return out;
  }, [ioeResults, attempts, activeState]);

  const displayMasteredCount =
    paramState === 'unlocked' || paramState === 'progress'
      ? Math.max(realMasteredCount, Math.ceil(coreTotal * 0.75))
      : realMasteredCount;

  const displayMasteredPct = Math.min(100, Math.round((displayMasteredCount / coreTotal) * 100));

  const handleAudioGuide = () => {
    const text =
      'Chào mừng bé đến với Đấu trường IOE! Bé hãy chọn Luyện 11 dạng, Thi thử có giờ, Sổ lỗi sai hoặc Luyện chuột phím nhé.';
    playGuideVi('s23_guide', text, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="IOE Challenge"
          subtitle="Đấu trường tiếng Anh lớp 1 · 11 dạng câu hỏi"
          progressValue={displayMasteredCount}
          progressMax={coreTotal}
          progressLabel={`Đã thuộc ${displayMasteredCount} trên ${coreTotal} từ cơ bản (${displayMasteredPct}%, gợi ý ≥ 70%)`}
          audioState={guideState}
          onBack={() => navigate('/map')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại bản đồ phiêu lưu"
        />

        <section className={styles.hubShell} aria-label="Trung tâm luyện thi IOE">
          <div className={styles.heroBanner}>
            <div className={styles.heroLeft}>
              <IoeTrophySvg className={styles.trophySmall} />
              <div>
                <span className={styles.unlockedTag}>
                  Tiến độ: {displayMasteredPct}% từ cơ bản (gợi ý ≥ 70%)
                </span>
                <h2 className={styles.heroTitle}>Sẵn sàng chinh phục IOE Lớp 1!</h2>
                <p className={styles.heroSub}>
                  300 từ mở rộng · 11 dạng câu · Thi thử 3 cấp · Ôn sổ lỗi 1–3 ngày
                </p>
              </div>
            </div>
            <div className={styles.heroRight}>
              <div className={styles.levelBadge}>Cấp độ hiện tại: Cấp {adaptiveLevel}</div>
            </div>
          </div>

            <div className={styles.modeGrid}>
              <article className={`${styles.modeCard} ${styles.modePrimary}`}>
                <div className={styles.modeTop}>
                  <IoeSkillIconSvg mode="practice" className={styles.modeIcon} />
                  <div>
                    <h3 className={styles.modeTitle}>Luyện 11 dạng</h3>
                    <p className={styles.modeDesc}>
                      Thích ứng 10 câu/lượt (Q1–Q11) + giải thích tiếng Việt
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={() => navigate('/ioe/practice')}
                  className={styles.modeBtn}
                >
                  Luyện ngay
                </Button>
              </article>

              <article className={styles.modeCard}>
                <div className={styles.modeTop}>
                  <IoeSkillIconSvg mode="exam" className={styles.modeIcon} />
                  <div>
                    <h3 className={styles.modeTitle}>Thi thử có giờ</h3>
                    <p className={styles.modeDesc}>
                      3 cấp đề (20–30 câu), đồng hồ đếm ngược & báo cáo kỹ năng
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={() => navigate('/ioe/exam/level-1')}
                  className={styles.modeBtn}
                >
                  Vào thi thử
                </Button>
              </article>

              <article className={styles.modeCard}>
                <div className={styles.modeTop}>
                  <IoeSkillIconSvg mode="mistakes" className={styles.modeIcon} />
                  <div>
                    <h3 className={styles.modeTitle}>
                      Sổ lỗi sai{' '}
                      <span className={styles.countBadge}>{dueMistakesCount} câu</span>
                    </h3>
                    <p className={styles.modeDesc}>
                      Hỏi lại câu sai sau 1 và 3 ngày, đổi tranh & thứ tự đáp án
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() =>
                    navigate(
                      paramState ? '/ioe/mistakes?state=has-mistakes' : '/ioe/mistakes',
                    )
                  }
                  className={styles.modeBtn}
                >
                  Mở sổ lỗi
                </Button>
              </article>

              <article className={styles.modeCard}>
                <div className={styles.modeTop}>
                  <IoeSkillIconSvg mode="keyboard" className={styles.modeIcon} />
                  <div>
                    <h3 className={styles.modeTitle}>Luyện chuột & phím</h3>
                    <p className={styles.modeDesc}>
                      Kéo thả đồ vật, gõ từ trên phím QWERTY và bấm nút loa
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => navigate('/ioe/keyboard')}
                  className={styles.modeBtn}
                >
                  Tập thao tác
                </Button>
              </article>
            </div>

            <div className={styles.typesPanel}>
              <div className={styles.typesHeader}>
                <h3 className={styles.typesTitle}>Tiến độ theo 11 dạng câu (Q1–Q11)</h3>
                <span className={styles.typesHint}>Chạm vào một dạng để luyện riêng dạng đó</span>
              </div>

              <div className={styles.typesGrid}>
                {IOE_TYPE_LIST.map((item) => {
                  const pct = typeAccuracy[item.type] ?? 0;
                  const isWeak = activeState === 'progress' && pct > 0 && pct < 75;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      className={`${styles.typeTile} ${isWeak ? styles.typeTileWeak : ''}`.trim()}
                      onClick={() => navigate(`/ioe/practice?type=${item.type}`)}
                      aria-label={`Luyện dạng ${item.type} ${item.shortVi}`}
                    >
                      <div className={styles.typeTileTop}>
                        <span className={styles.typeCode}>{item.type}</span>
                        <span className={styles.typePct}>{pct > 0 ? `${pct}%` : 'Mới'}</span>
                      </div>
                      <span className={styles.typeName}>{item.shortVi}</span>
                      <div className={styles.miniMeter} aria-hidden="true">
                        <div
                          className={styles.miniMeterFill}
                          style={{ width: `${pct > 0 ? pct : 12}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
      </div>
    </main>
  );
}
