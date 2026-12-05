import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getWordImageSrc } from '../../app/learningProgress';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { MissionIconSvg, PrintPdfSvg, type MissionVisualId } from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Mascot,
  WordImage,
  type AudioButtonState,
} from '../../components';
import { missionsRepo, sessionsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { toIsoDate } from '../../srs/leitner';
import { LessonHeader } from '../shared/LessonHeader';
import { buildWordLookup, playGuideVi } from '../shared/storyHelpers';
import styles from './MissionsScreen.module.css';

type MissionFlowState = 'today' | 'waiting' | 'done';

interface HomeMission {
  id: string;
  kind: MissionVisualId;
  en: string;
  vi: string;
  sampleLine: string;
}

const DAILY_MISSIONS: readonly HomeMission[] = [
  {
    id: 'm1',
    kind: 'morning',
    en: 'Say "Good morning!"',
    vi: 'Chào buổi sáng bố mẹ bằng tiếng Anh',
    sampleLine: 'Good morning, Mom and Dad!',
  },
  {
    id: 'm2',
    kind: 'point',
    en: 'Name 3 things at home',
    vi: 'Chỉ 3 đồ vật trong nhà và nói "It\'s a ___."',
    sampleLine: "It's a book. It's a chair.",
  },
  {
    id: 'm3',
    kind: 'count',
    en: 'Count 5 items together',
    vi: 'Đếm to 1 đến 5 món đồ cùng bố mẹ',
    sampleLine: 'One, two, three, four, five!',
  },
];

const PRINTABLE_LABEL_IDS = ['book', 'chair', 'door', 'table', 'bed', 'lamp'] as const;

function parseMissionState(raw: string | null): MissionFlowState {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'waiting' || lower === 'pending') return 'waiting';
  if (lower === 'done' || lower === 'confirmed') return 'done';
  return 'today';
}

export function MissionsScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const wordLookup = useMemo(() => buildWordLookup(), []);
  const hasPreviewState = searchParams.has('state');
  const initialState = parseMissionState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);
  const todayIso = toIsoDate(new Date());

  const [flowState, setFlowState] = useState<MissionFlowState>(initialState);
  const [isSaving, setIsSaving] = useState(false);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    if (hasPreviewState) {
      setFlowState(parseMissionState(searchParams.get('state')));
    }
  }, [hasPreviewState, searchParams]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile || hasPreviewState) return;
      const existing = await missionsRepo.getByDate(profile.id, todayIso);
      if (cancelled) return;
      if (!existing) {
        await missionsRepo.setDailyMission(profile.id, todayIso, 'daily_home_3');
        return;
      }
      if (existing.confirmedByParent) {
        setFlowState('done');
      } else if (existing.doneByChild) {
        setFlowState('waiting');
      } else {
        setFlowState('today');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hasPreviewState, hydrate, todayIso]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const updateState = async (next: MissionFlowState) => {
    if (isSaving) return;
    if (hasPreviewState) {
      setFlowState(next);
      setSearchParams({ state: next }, { replace: true });
      return;
    }
    setIsSaving(true);
    try {
      const profile = activeProfile ?? (await hydrate());
      if (!profile) {
        setFlowState(next);
        return;
      }

      const current =
        (await missionsRepo.getByDate(profile.id, todayIso)) ??
        (await missionsRepo.setDailyMission(profile.id, todayIso, 'daily_home_3'));

      if (next === 'today') {
        await missionsRepo.markDoneByChild(profile.id, todayIso, false);
        if (current.confirmedByParent) {
          await missionsRepo.confirmByParent(profile.id, todayIso, false);
        }
        setFlowState(next);
        return;
      }

      if (next === 'waiting') {
        await missionsRepo.markDoneByChild(profile.id, todayIso, true);
        setFlowState(next);
        return;
      }

      if (next === 'done') {
        await missionsRepo.markDoneByChild(profile.id, todayIso, true);
        await missionsRepo.confirmByParent(profile.id, todayIso, true);
        if (!current.confirmedByParent) {
          const ts = nowIso();
          await sessionsRepo.create({
            profileId: profile.id,
            type: 'mission',
            topicId: 'missions',
            startedAt: ts,
            endedAt: ts,
            stars: 2,
            items: [{ correct: true }],
          });
        }
        setFlowState(next);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePlayMission = (id: string, text: string) => {
    if (playingId === id) {
      player.stop();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    void player
      .play(`mission_${id}`, {
        kind: 'sentence',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text,
        onEnd: () => setPlayingId(null),
        onError: () => setPlayingId(null),
      })
      .then((res) => {
        if (!res.ok) setPlayingId(null);
      });
  };

  const progressVal = flowState === 'today' ? 1 : flowState === 'waiting' ? 2 : 3;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="English Around Me"
          subtitle="Tiếng Anh quanh em · Nhiệm vụ ở nhà"
          progressValue={progressVal}
          progressMax={3}
          progressLabel="Tiến độ nhiệm vụ"
          audioState={guideState}
          onBack={() => navigate('/map')}
          onAudioGuide={() =>
            playGuideVi(
              's21_guide',
              'Thực hiện nhiệm vụ tiếng Anh ở nhà, bấm Bé đã làm xong rồi nhờ bố mẹ xác nhận nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel="Quay lại bản đồ phiêu lưu"
        />

        <section className={styles.cardShell} aria-label="Nhiệm vụ Tiếng Anh quanh em">
          <div className={styles.topStatusBar}>
            <div className={styles.stateTabs} role="tablist" aria-label="Trạng thái nhiệm vụ">
              <button
                type="button"
                role="tab"
                aria-selected={flowState === 'today'}
                className={`${styles.stateTab} ${flowState === 'today' ? styles.stateTabActive : ''}`.trim()}
                onClick={() => void updateState('today')}
              >
                1. Hôm nay
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={flowState === 'waiting'}
                className={`${styles.stateTab} ${flowState === 'waiting' ? styles.stateTabActive : ''}`.trim()}
                onClick={() => void updateState('waiting')}
              >
                2. Chờ bố mẹ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={flowState === 'done'}
                className={`${styles.stateTab} ${flowState === 'done' ? styles.stateTabActive : ''}`.trim()}
                onClick={() => void updateState('done')}
              >
                3. Hoàn thành
              </button>
            </div>

            <span
              className={`${styles.statusPill} ${
                flowState === 'done'
                  ? styles.pillDone
                  : flowState === 'waiting'
                    ? styles.pillWaiting
                    : styles.pillToday
              }`.trim()}
            >
              {flowState === 'today'
                ? 'Nhiệm vụ hôm nay'
                : flowState === 'waiting'
                  ? 'Chờ phụ huynh xác nhận'
                  : 'Đã hoàn thành (+2 sao)'}
            </span>
          </div>

          <div className={styles.mainGrid}>
            <div className={styles.missionCol}>
              <div className={styles.missionList} role="list" aria-label="Danh sách nhiệm vụ hôm nay">
                {DAILY_MISSIONS.map((m) => (
                  <article key={m.id} role="listitem" className={styles.missionCard}>
                    <MissionIconSvg kind={m.kind} className={styles.missionIcon} />
                    <div className={styles.missionText}>
                      <h2 className={styles.missionTitle} lang="en">
                        {m.en}
                      </h2>
                      <p className={styles.missionVi}>{m.vi}</p>
                    </div>
                    <AudioButton
                      mode="normal"
                      state={playingId === m.id ? 'playing' : 'idle'}
                      onClick={() => handlePlayMission(m.id, m.sampleLine)}
                      ariaLabel={`Nghe mẫu câu ${m.en}`}
                    />
                  </article>
                ))}
              </div>

              {flowState === 'today' ? (
                <div className={styles.actionFooter}>
                  <Mascot pose="hello" size="sm" speech="Làm xong bấm nút bên cạnh nhé!" />
                  <Button
                    variant="primary"
                    disabled={isSaving}
                    onClick={() => void updateState('waiting')}
                  >
                    Bé đã làm xong!
                  </Button>
                </div>
              ) : null}

              {flowState === 'waiting' ? (
                <div className={styles.waitingBanner}>
                  <FeedbackToast
                    variant="hint"
                    message="Bé đã hoàn thành! Nhờ bố mẹ bấm nút xác nhận để nhận 2 sao nhé."
                  />
                  <div className={styles.actionFooter}>
                    <Button
                      variant="primary"
                      disabled={isSaving}
                      onClick={() => void updateState('done')}
                    >
                      Phụ huynh xác nhận
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={isSaving}
                      onClick={() => void updateState('today')}
                    >
                      Quay lại chỉnh
                    </Button>
                  </div>
                </div>
              ) : null}

              {flowState === 'done' ? (
                <div className={styles.waitingBanner}>
                  <FeedbackToast
                    variant="correct"
                    message="Hoan hô! Bố mẹ đã xác nhận nhiệm vụ hôm nay. Bé nhận +2 sao!"
                  />
                  <div className={styles.actionFooter}>
                    <Mascot pose="cheer" size="sm" speech="Tuyệt vời quá!" />
                    <Button variant="primary" onClick={() => navigate('/pet')}>
                      Thăm thú cưng
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <aside className={styles.labelsCol} aria-label="Nhãn dán đồ vật in được">
              <div className={styles.labelsHeader}>
                <div>
                  <h2 className={styles.labelsTitle}>Nhãn dán trong nhà</h2>
                  <p className={styles.labelsSub}>In ra cắt dán lên đồ vật giúp bé nhớ từ</p>
                </div>
              </div>

              <div className={styles.labelsGrid}>
                {PRINTABLE_LABEL_IDS.map((id) => {
                  const w = wordLookup.get(id);
                  const en = w?.word ?? id;
                  const vi = w?.vi ?? id;
                  return (
                    <div key={id} className={styles.stickerCutout}>
                      <div className={styles.labelThumb}>
                        <WordImage
                          src={w ? getWordImageSrc(w) : `/img/words/${id}.webp`}
                          alt={en}
                          placeholderLabel=""
                          className={styles.labelThumbImg}
                        />
                      </div>
                      <div className={styles.labelWordWrap}>
                        <span className={styles.labelEn} lang="en">
                          {en}
                        </span>
                        <span className={styles.labelVi}>{vi}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={styles.printBtnWrap}>
                <Button
                  variant="secondary"
                  onClick={() => window.print()}
                  aria-label="In nhãn dán PDF"
                >
                  <span className={styles.btnInner}>
                    <PrintPdfSvg className={styles.printIcon} />
                    <span>In nhãn dán (PDF)</span>
                  </span>
                </Button>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
