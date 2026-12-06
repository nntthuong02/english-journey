import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../app/assets';
import {
  getPetProgress,
  MAX_PET_GROWTH_POINTS,
  savePetProgress,
  stageFromGrowthPoints,
} from '../../app/petState';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  PetCareIconSvg,
  PetStageSvg,
  type PetMood,
  type PetStage,
} from '../../assets/placeholder';
import { player } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  ProgressBar,
  type AudioButtonState,
} from '../../components';
import { sessionsRepo } from '../../db';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './PetScreen.module.css';

interface PetStageInfo {
  stage: PetStage;
  title: string;
  titleEn: string;
  desc: string;
  needPoints: number;
}

const STAGE_INFOS: readonly PetStageInfo[] = [
  {
    stage: 1,
    title: 'Cấp 1 · Bé Rùa Nở',
    titleEn: 'Baby Turtle',
    desc: 'Bé rùa vừa nở khỏi vỏ trứng trên đảo nắng',
    needPoints: 0,
  },
  {
    stage: 2,
    title: 'Cấp 2 · Rùa Thám Hiểm',
    titleEn: 'Explorer Turtle',
    desc: 'Bé rùa đội mũ rơm sẵn sàng khám phá 24 đảo',
    needPoints: 30,
  },
  {
    stage: 3,
    title: 'Cấp 3 · Thuyền Trưởng Đảo',
    titleEn: 'Island Hero Turtle',
    desc: 'Rùa thuyền trưởng đội vương miện sao lấp lánh',
    needPoints: 60,
  },
];

function parsePetParams(raw: string | null): { stage: PetStage; feeding: boolean } {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'stage2' || lower === '2' || lower === 'explorer') {
    return { stage: 2, feeding: false };
  }
  if (lower === 'stage3' || lower === '3' || lower === 'hero') {
    return { stage: 3, feeding: false };
  }
  if (lower === 'feeding' || lower === 'feed') {
    return { stage: 2, feeding: true };
  }
  return { stage: 1, feeding: false };
}

export function PetScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const hasPreviewState = searchParams.has('state');
  const parsed = parsePetParams(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const [stage, setStage] = useState<PetStage>(parsed.stage);
  const [mood, setMood] = useState<PetMood>(parsed.feeding ? 'feeding' : 'happy');
  const [starsWallet, setStarsWallet] = useState<number>(12);
  const [spentStars, setSpentStars] = useState<number>(0);
  const [growthPoints, setGrowthPoints] = useState<number>(
    parsed.stage === 1 ? 15 : parsed.stage === 2 ? 45 : 75,
  );
  const [feedMessage, setFeedMessage] = useState<string | null>(
    parsed.feeding ? 'Ngon quá! Bé rùa được cho ăn bằng sao và tăng +15 điểm lớn!' : null,
  );
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [petAudioState, setPetAudioState] = useState<AudioButtonState>('idle');

  useEffect(() => {
    if (!hasPreviewState) return;
    const next = parsePetParams(searchParams.get('state'));
    setStage(next.stage);
    setMood(next.feeding ? 'feeding' : 'happy');
    setGrowthPoints(next.stage === 1 ? 15 : next.stage === 2 ? 45 : 75);
    setFeedMessage(
      next.feeding ? 'Ngon quá! Bé rùa được cho ăn bằng sao và tăng +15 điểm lớn!' : null,
    );
  }, [hasPreviewState, searchParams]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile || hasPreviewState) return;
      const sessions = await sessionsRepo.listByProfile(profile.id);
      if (cancelled) return;
      const earned = sessions.reduce((sum, s) => sum + s.stars, 0);
      const savedPet = getPetProgress(profile.id);
      const available = Math.max(0, earned - savedPet.spentStars);
      setSpentStars(savedPet.spentStars);
      setStarsWallet(available);
      setGrowthPoints(savedPet.growthPoints);
      setStage(stageFromGrowthPoints(savedPet.growthPoints));
    })();
    return () => {
      cancelled = true;
      player.stop();
    };
  }, [hasPreviewState, hydrate]);

  const activeStageInfo = STAGE_INFOS.find((s) => s.stage === stage) ?? STAGE_INFOS[0];

  const handleSelectStage = (nextStage: PetStage) => {
    setStage(nextStage);
    setMood('happy');
    setFeedMessage(null);
    if (!activeProfile || hasPreviewState) {
      setGrowthPoints(nextStage === 1 ? 15 : nextStage === 2 ? 45 : 75);
      setSearchParams({ state: `stage${nextStage}` }, { replace: true });
    }
  };

  const handlePlayPetSpeech = (line: string) => {
    setPetAudioState('playing');
    void player
      .play('pet_speech', {
        kind: 'sentence',
        lang: 'en-US',
        rate: preferredVoiceRate,
        text: line,
        onEnd: () => setPetAudioState('idle'),
        onError: () => setPetAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setPetAudioState('idle');
      });
  };

  const handleFeed = (cost: number, gain: number, actionVi: string, speechEn: string) => {
    if (starsWallet < cost) {
      setFeedMessage('Bé cần thêm sao từ bản đồ để chăm sóc thú cưng nhé!');
      return;
    }
    const nextStars = starsWallet - cost;
    const nextSpent = spentStars + cost;
    const nextPoints = Math.min(MAX_PET_GROWTH_POINTS, growthPoints + gain);
    const nextStage: PetStage = stageFromGrowthPoints(nextPoints);

    setStarsWallet(nextStars);
    setSpentStars(nextSpent);
    setGrowthPoints(nextPoints);
    setStage(nextStage);
    setMood('feeding');
    setFeedMessage(`Tuyệt vời! Bé vừa ${actionVi} (-${cost} sao, +${gain} điểm lớn)!`);
    if (activeProfile && !hasPreviewState) {
      savePetProgress(activeProfile.id, {
        growthPoints: nextPoints,
        spentStars: nextSpent,
      });
    }
    handlePlayPetSpeech(speechEn);
  };

  const speechText =
    mood === 'feeding' ? 'Yummy! Thank you so much!' : "Hello friend! Let's learn English!";

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="My Island Pet"
          subtitle={`Thú cưng ảo · ${activeStageInfo.title}`}
          progressValue={stage}
          progressMax={3}
          progressLabel="Cấp lớn của thú cưng"
          audioState={guideState}
          onBack={() => navigate('/map')}
          onAudioGuide={() =>
            playGuideVi(
              's22_guide',
              'Dùng sao học được để cho bé rùa ăn và nâng cấp qua 3 cấp lớn nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel="Quay lại bản đồ phiêu lưu"
        />

        <section className={styles.cardShell} aria-label="Chăm sóc thú cưng ảo">
          <div className={styles.stageTabsBar}>
            <div className={styles.stageTabs} role="tablist" aria-label="3 cấp lớn của thú cưng">
              {STAGE_INFOS.map((info) => {
                const isActive = info.stage === stage;
                return (
                  <button
                    key={info.stage}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.stageTab} ${isActive ? styles.stageTabActive : ''}`.trim()}
                    onClick={() => handleSelectStage(info.stage)}
                  >
                    {info.title}
                  </button>
                );
              })}
            </div>

            <div className={styles.walletPill} aria-label={`Bé đang có ${starsWallet} ngôi sao`}>
              <img
                src={assetUrl('/img/ui/star.png')}
                alt=""
                className={styles.starIcon}
                aria-hidden="true"
              />
              <span>{starsWallet} sao</span>
            </div>
          </div>

          <div className={styles.mainGrid}>
            <div className={styles.habitatCol}>
              <div className={styles.speechBar}>
                <AudioButton
                  mode="normal"
                  state={petAudioState}
                  onClick={() => handlePlayPetSpeech(speechText)}
                  ariaLabel="Nghe thú cưng nói"
                />
                <p className={styles.speechText} lang="en">
                  “{speechText}”
                </p>
              </div>

              <div className={styles.petFrame}>
                <PetStageSvg stage={stage} mood={mood} className={styles.petSvg} />
              </div>
            </div>

            <aside className={styles.careCol} aria-label="Bảng chăm sóc thú cưng">
              <div className={styles.growthCard}>
                <div className={styles.growthHeader}>
                  <h2 className={styles.petName} lang="en">
                    {activeStageInfo.titleEn}
                  </h2>
                  <span className={styles.pointsBadge}>{growthPoints}/90 điểm</span>
                </div>
                <p className={styles.petDesc}>{activeStageInfo.desc}</p>
                <ProgressBar
                  value={growthPoints}
                  max={90}
                  label="Điểm trưởng thành của thú cưng"
                />
              </div>

              <div className={styles.careActions} role="group" aria-label="Chăm sóc bằng sao">
                <Button
                  variant="primary"
                  onClick={() => handleFeed(2, 15, 'cho ăn trái cây', 'Yummy! I love apples!')}
                >
                  <span className={styles.careBtnInner}>
                    <PetCareIconSvg kind="fruit" className={styles.careIcon} />
                    <span>Cho ăn trái cây (-2 sao)</span>
                  </span>
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => handleFeed(1, 10, 'tưới nước mát', 'Splash! So cool!')}
                >
                  <span className={styles.careBtnInner}>
                    <PetCareIconSvg kind="water" className={styles.careIcon} />
                    <span>Uống nước mát (-1 sao)</span>
                  </span>
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => handleFeed(3, 20, 'chơi bóng cùng bé rùa', 'Whee! Let us play!')}
                >
                  <span className={styles.careBtnInner}>
                    <PetCareIconSvg kind="play" className={styles.careIcon} />
                    <span>Chơi cùng bé rùa (-3 sao)</span>
                  </span>
                </Button>
              </div>

              {feedMessage ? (
                <FeedbackToast
                  variant={feedMessage.includes('cần thêm') ? 'hint' : 'correct'}
                  message={feedMessage}
                />
              ) : null}
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
