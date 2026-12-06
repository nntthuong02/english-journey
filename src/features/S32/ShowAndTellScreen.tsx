import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import {
  AudioWaveSvg,
  ShowTellPhotoSvg,
  ShowTellStageSvg,
  StarRatingSvg,
} from '../../assets/placeholder';
import { createAudioRecorder, player, type AudioRecorder } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  RecordButton,
  type AudioButtonState,
  type RecordButtonState,
} from '../../components';
import { loadShowAndTellTopics, loadTopics } from '../../content';
import { recordingsRepo, sessionsRepo } from '../../db';
import { createBrowserClipPlayer } from '../../video';
import { LessonHeader } from '../shared/LessonHeader';
import {
  formatTimeSec,
  getTopicAccentColor,
  getTopicViLabel,
  resolveShowAndTell,
} from '../shared/speakingHelpers';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './ShowAndTellScreen.module.css';

type ShowTellLevel = 1 | 2 | 3;
type ShowTellViewPreset =
  | 'level1'
  | 'level2'
  | 'level3'
  | 'teleprompter'
  | 'recording'
  | 'rate'
  | 'empty';

function parseShowTellState(raw: string | null): ShowTellViewPreset {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'level2') return 'level2';
  if (lower === 'level3') return 'level3';
  if (lower === 'teleprompter') return 'teleprompter';
  if (lower === 'recording') return 'recording';
  if (lower === 'rate') return 'rate';
  if (lower === 'empty') return 'empty';
  return 'level1';
}

function fillTemplate(template: string, values: Record<string, string>, fallback = '...'): string {
  return template.replace(/\{([^}]+)\}/g, (_match, key: string) => values[key] ?? fallback);
}

export function ShowAndTellScreen() {
  const { topic: topicParam } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const allShowTellTopics = useMemo(() => loadShowAndTellTopics(), []);
  const allTopics = useMemo(() => loadTopics(), []);
  const preset = parseShowTellState(searchParams.get('state'));
  const item = useMemo(
    () => (preset === 'empty' ? null : resolveShowAndTell(topicParam)),
    [preset, topicParam],
  );
  const topicAccent = useMemo(
    () => (item ? getTopicAccentColor(allTopics, item.topic) : '#77C7F2'),
    [allTopics, item],
  );
  const topicVi = useMemo(
    () => (item ? getTopicViLabel(allTopics, item.topic) : 'Chủ đề nói'),
    [allTopics, item],
  );

  const voiceRate = resolveProfileVoiceRate(activeProfile) === 'slow' ? 0.5 : 0.85;

  const [level, setLevel] = useState<ShowTellLevel>(
    preset === 'level2' ? 2 : preset === 'level3' ? 3 : 1,
  );
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [teleprompterOpen, setTeleprompterOpen] = useState(
    preset === 'teleprompter' || preset === 'recording',
  );
  const [cueIndex, setCueIndex] = useState(preset === 'teleprompter' ? 2 : 0);
  const [recordState, setRecordState] = useState<RecordButtonState>(
    preset === 'recording' ? 'recording' : preset === 'rate' ? 'has-recording' : 'idle',
  );
  const [elapsedSec, setElapsedSec] = useState(preset === 'recording' ? 14 : preset === 'rate' ? 36 : 0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPlayingRecorded, setIsPlayingRecorded] = useState(false);
  const [selfStars, setSelfStars] = useState<number>(preset === 'rate' ? 3 : 0);
  const [showRatingPanel, setShowRatingPanel] = useState(preset === 'rate');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [sampleAudioState, setSampleAudioState] = useState<AudioButtonState>('idle');

  const recorderRef = useRef<AudioRecorder | null>(null);
  const clipPlayerRef = useRef(createBrowserClipPlayer());

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Initialize default choices whenever topic changes
  useEffect(() => {
    if (!item) return;
    const defaults: Record<string, string> = {};
    item.level1.forEach((step, idx) => {
      for (const [slot, opts] of Object.entries(step.choices)) {
        defaults[`${idx}_${slot}`] = opts[0] ?? '';
      }
    });
    setSelectedChoices(defaults);
    setSavedToast(null);
  }, [item]);

  useEffect(() => {
    setLevel(preset === 'level2' ? 2 : preset === 'level3' ? 3 : 1);
    setTeleprompterOpen(preset === 'teleprompter' || preset === 'recording');
    setCueIndex(preset === 'teleprompter' ? 2 : 0);
    setRecordState(
      preset === 'recording' ? 'recording' : preset === 'rate' ? 'has-recording' : 'idle',
    );
    setElapsedSec(preset === 'recording' ? 14 : preset === 'rate' ? 36 : 0);
    setSelfStars(preset === 'rate' ? 3 : 0);
    setShowRatingPanel(preset === 'rate');
    setMicNote(null);
    setSavedToast(null);
  }, [preset, item?.id]);

  useEffect(() => {
    if (recordState !== 'recording') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(90, prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recordState]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    const clipPlayer = clipPlayerRef.current;
    return () => {
      player.stop();
      clipPlayer.dispose?.();
    };
  }, []);

  const childName = activeProfile?.name ?? 'Bin';

  const builtLines = useMemo(() => {
    if (!item) return [];
    const firstSlotVal = Object.values(selectedChoices)[0] ?? item.title.toLowerCase();
    const openLine = fillTemplate(item.frame.open, { name: childName }, childName);
    const introLine = fillTemplate(
      item.frame.intro,
      { name: childName, thing: firstSlotVal },
      item.title.toLowerCase(),
    );
    const bodyLines = item.level1.map((step, idx) => {
      const slotMap: Record<string, string> = {};
      for (const slot of Object.keys(step.choices)) {
        slotMap[slot] = selectedChoices[`${idx}_${slot}`] ?? step.choices[slot][0] ?? '...';
      }
      return fillTemplate(step.template, slotMap);
    });
    const closeLine = fillTemplate(item.frame.close, { name: childName }, '');
    return [
      { label: 'Mở đầu', text: openLine },
      { label: 'Giới thiệu', text: introLine },
      ...bodyLines.map((text, idx) => ({ label: `Ý ${idx + 1}`, text })),
      { label: 'Kết thúc', text: closeLine },
    ];
  }, [childName, item, selectedChoices]);

  const activeCue = builtLines[cueIndex] ?? builtLines[0];

  if (!item) {
    return (
      <main className={styles.screen}>
        <div className={styles.container}>
          <LessonHeader
            title="Show & Tell"
            subtitle="Thuyết trình tiếng Anh theo chủ đề"
            progressValue={0}
            progressMax={1}
            progressLabel="Chưa có chủ đề Show & Tell"
            audioState={guideState}
            onBack={() => navigate('/map')}
            backAriaLabel="Quay lại bản đồ"
            onAudioGuide={() =>
              playGuideVi(
                's32_empty',
                'Hiện chưa có chủ đề Show and Tell nào. Bé hãy quay lại bản đồ để học từ vựng và truyện nhé.',
                guideState,
                setGuideState,
              )
            }
          />
          <section className={styles.cardShell}>
            <div className={styles.emptyCard}>
              <ShowTellStageSvg accent="#77C7F2" isRecording={false} className={styles.stageSvg} />
              <h2 className={styles.panelTitle}>Chưa có chủ đề Show &amp; Tell nào</h2>
              <p className={styles.cueHint}>
                Dữ liệu chủ đề thuyết trình chưa được nạp trên máy. Bé có thể quay lại bản đồ đảo
                hoặc xem các bài đã ghi trên Sân khấu của bé nhé!
              </p>
              <div className={styles.stageFooterBtns}>
                <Button variant="primary" onClick={() => navigate('/map')}>
                  Về bản đồ đảo
                </Button>
                <Button variant="secondary" onClick={() => navigate('/stage')}>
                  Xem Sân khấu
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    const url = URL.createObjectURL(file);
    setPhotoPreviewUrl(url);
  };

  const handleListenSpeech = () => {
    if (sampleAudioState === 'playing') {
      player.stop();
      setSampleAudioState('idle');
      return;
    }
    const textToRead =
      teleprompterOpen && activeCue
        ? activeCue.text
        : builtLines.map((line) => line.text).join(' ');
    setSampleAudioState('playing');
    void player
      .play(`s32_${item.id}`, {
        kind: 'sentence',
        lang: 'en-US',
        rate: voiceRate,
        text: textToRead,
        onEnd: () => setSampleAudioState('idle'),
        onError: () => setSampleAudioState('idle'),
      })
      .then((res) => {
        if (!res.ok) setSampleAudioState('idle');
      });
  };

  const handleToggleRecord = async () => {
    if (recordState === 'recording') {
      const rec = recorderRef.current;
      if (rec) {
        try {
          const result = await rec.stop();
          setRecordedBlob(result.blob);
        } catch {
          // ignore stop error
        }
      }
      setRecordState('has-recording');
      setShowRatingPanel(true);
      return;
    }

    setMicNote(null);
    setSavedToast(null);
    const recorder = createAudioRecorder();
    recorderRef.current = recorder;
    const startRes = await recorder.start({ kind: 'showtell', mode: 'show_and_tell' });
    if (!startRes.ok) {
      setMicNote(
        startRes.error.messageVi ||
          'Chưa bật được micro. Bé vẫn có thể tập nói theo máy nhắc chữ và tự chấm sao nhé!',
      );
      setShowRatingPanel(true);
      return;
    }
    setElapsedSec(0);
    setRecordState('recording');
  };

  const handlePlayRecorded = () => {
    if (!recordedBlob) return;
    if (isPlayingRecorded) {
      clipPlayerRef.current.stop();
      setIsPlayingRecorded(false);
      return;
    }
    setIsPlayingRecorded(true);
    void clipPlayerRef.current.playBlob(recordedBlob, {
      onEnd: () => setIsPlayingRecorded(false),
      onError: () => setIsPlayingRecorded(false),
    });
  };

  const handleSaveToStage = async () => {
    const stars = Math.max(1, selfStars || 3);
    if (activeProfile) {
      try {
        const nowIso = new Date().toISOString();
        const fallbackBlob =
          recordedBlob ??
          new Blob([builtLines.map((l) => l.text).join(' ')], { type: 'text/plain' });
        await recordingsRepo.save({
          id: `rec_showtell_${Date.now()}`,
          profileId: activeProfile.id,
          kind: 'showtell',
          refId: item.id,
          blob: fallbackBlob,
          createdAt: nowIso,
          parentStars: stars,
        });
        await sessionsRepo.create({
          profileId: activeProfile.id,
          type: 'showtell',
          topicId: item.topic,
          startedAt: nowIso,
          endedAt: nowIso,
          stars,
          items: [{ wordId: item.id, correct: true }],
        });
      } catch {
        // ignore Dexie error in stateless preview mode
      }
    }
    setSavedToast(`Đã lưu bài "${item.title}" (${stars} sao) lên Sân khấu của bé!`);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={`Show & Tell: ${item.title}`}
          subtitle={`${topicVi} · Khung bài nói 30–60 giây (3 cấp độ)`}
          progressValue={cueIndex + 1}
          progressMax={builtLines.length}
          progressLabel="Các ý bài nói"
          audioState={guideState}
          onBack={() => navigate('/map')}
          backAriaLabel="Quay lại bản đồ"
          onAudioGuide={() =>
            playGuideVi(
              's32_guide',
              'Bé chọn từ gợi ý hoặc ảnh của mình, bật máy nhắc chữ và bấm micro để thuyết trình Show and Tell nhé!',
              guideState,
              setGuideState,
            )
          }
        />

        <section className={styles.cardShell}>
          <div className={styles.topControlsRow}>
            <div className={styles.levelTabs} role="tablist" aria-label="3 cấp độ Show & Tell">
              {([
                { id: 1, label: 'Cấp 1: Ghép tranh' },
                { id: 2, label: 'Cấp 2: Ảnh của bé' },
                { id: 3, label: 'Cấp 3: Tự do' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={level === tab.id}
                  className={`${styles.levelTab} ${level === tab.id ? styles.levelTabActive : ''}`}
                  onClick={() => setLevel(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className={styles.rightToggles}>
              <label className={styles.topicSelectLabel}>
                <span>Chủ đề:</span>
                <select
                  value={item.id}
                  onChange={(e) => navigate(`/show-and-tell/${e.target.value}`)}
                  className={styles.topicSelect}
                  aria-label="Chọn chủ đề Show & Tell"
                >
                  {allShowTellTopics.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className={`${styles.teleToggleBtn} ${teleprompterOpen ? styles.teleToggleActive : ''}`}
                onClick={() => setTeleprompterOpen((prev) => !prev)}
                aria-pressed={teleprompterOpen}
              >
                {teleprompterOpen ? 'Đang bật máy nhắc chữ' : 'Bật máy nhắc chữ'}
              </button>
            </div>
          </div>

          <div className={styles.workspaceGrid}>
            <div className={styles.leftCol}>
              {level === 1 ? (
                <div className={styles.builderPanel}>
                  <div className={styles.panelHeader}>
                    <h2 className={styles.panelTitle}>Chọn từ để ghép bài nói</h2>
                    <AudioButton
                      mode="normal"
                      state={sampleAudioState}
                      onClick={handleListenSpeech}
                      ariaLabel="Nghe toàn bộ bài nói mẫu"
                    />
                  </div>

                  <div className={styles.stepsList}>
                    {item.level1.map((step, idx) => (
                      <div key={`${item.id}_step_${idx}`} className={styles.stepRow}>
                        <div className={styles.stepSentence} lang="en">
                          {builtLines[idx + 2]?.text}
                        </div>
                        <div className={styles.choiceGroups}>
                          {Object.entries(step.choices).map(([slotKey, opts]) => {
                            const activeVal = selectedChoices[`${idx}_${slotKey}`] ?? opts[0];
                            return (
                              <div key={slotKey} className={styles.choicePills}>
                                {opts.map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    className={`${styles.choicePill} ${activeVal === opt ? styles.choicePillActive : ''}`}
                                    onClick={() =>
                                      setSelectedChoices((prev) => ({
                                        ...prev,
                                        [`${idx}_${slotKey}`]: opt,
                                      }))
                                    }
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : level === 2 ? (
                <div className={styles.photoPanel}>
                  <div className={styles.panelHeader}>
                    <h2 className={styles.panelTitle}>Ảnh thật hoặc tranh chủ đề của bé</h2>
                    <AudioButton
                      mode="normal"
                      state={sampleAudioState}
                      onClick={handleListenSpeech}
                      ariaLabel="Nghe gợi ý câu nói"
                    />
                  </div>
                  <div className={styles.photoBox}>
                    {photoPreviewUrl ? (
                      <img src={photoPreviewUrl} alt="Ảnh của bé" className={styles.uploadedPhoto} />
                    ) : (
                      <ShowTellPhotoSvg
                        label={`Ảnh chủ đề ${item.title}`}
                        accent={topicAccent}
                        className={styles.photoSvg}
                      />
                    )}
                  </div>
                  <div className={styles.photoActions}>
                    <label className={styles.uploadLabel}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className={styles.hiddenFileInput}
                      />
                      <span>Chọn ảnh từ máy (chỉ lưu trên máy)</span>
                    </label>
                    <p className={styles.cueHint} lang="en">
                      {builtLines[1]?.text} {builtLines[2]?.text}
                    </p>
                  </div>
                </div>
              ) : (
                <div className={styles.freePanel}>
                  <div className={styles.panelHeader}>
                    <h2 className={styles.panelTitle}>Nói tự do 30–60 giây</h2>
                    <AudioButton
                      mode="normal"
                      state={sampleAudioState}
                      onClick={handleListenSpeech}
                      ariaLabel="Nghe gợi ý mở đầu"
                    />
                  </div>
                  <ShowTellStageSvg
                    accent={topicAccent}
                    isRecording={recordState === 'recording'}
                    className={styles.freeStageSvg}
                  />
                  <div className={styles.freeKeywords}>
                    <span className={styles.kwTitle}>Gợi ý 3 ý nhỏ:</span>
                    <ul className={styles.kwList} lang="en">
                      <li>1. {item.frame.open.replace('{name}', childName)}</li>
                      <li>2. Describe what it looks like &amp; why you like it</li>
                      <li>3. {item.frame.close}</li>
                    </ul>
                  </div>
                </div>
              )}

              {teleprompterOpen ? (
                <div className={styles.teleprompterBox} aria-label="Máy nhắc chữ bằng tranh">
                  <div className={styles.teleHeader}>
                    <span className={styles.teleBadge}>
                      Máy nhắc chữ · {activeCue.label} ({cueIndex + 1}/{builtLines.length})
                    </span>
                    <div className={styles.teleNavBtns}>
                      <button
                        type="button"
                        className={styles.teleStepBtn}
                        onClick={() =>
                          setCueIndex((prev) => (prev - 1 + builtLines.length) % builtLines.length)
                        }
                      >
                        Ý trước
                      </button>
                      <button
                        type="button"
                        className={styles.teleStepBtn}
                        onClick={() => setCueIndex((prev) => (prev + 1) % builtLines.length)}
                      >
                        Ý tiếp
                      </button>
                    </div>
                  </div>
                  <p className={styles.teleText} lang="en">
                    {activeCue.text}
                  </p>
                </div>
              ) : null}
            </div>

            <div className={styles.rightCol}>
              <div className={styles.stageCard}>
                <ShowTellStageSvg
                  accent={topicAccent}
                  isRecording={recordState === 'recording'}
                  className={styles.stageSvg}
                />

                <div className={styles.recorderPanel}>
                  <RecordButton state={recordState} onClick={() => void handleToggleRecord()} />
                  <div className={styles.recMeta}>
                    <span className={styles.recStatus}>
                      {recordState === 'recording'
                        ? `Đang quay / ghi âm · ${formatTimeSec(elapsedSec)} / 01:30`
                        : recordState === 'has-recording'
                          ? `Đã ghi xong (${formatTimeSec(elapsedSec || 32)})`
                          : 'Bấm micro để bắt đầu Show & Tell'}
                    </span>
                    <AudioWaveSvg
                      active={recordState === 'recording' || isPlayingRecorded}
                      className={styles.waveSvg}
                    />
                  </div>
                  {recordedBlob ? (
                    <Button variant="secondary" size="compact" onClick={handlePlayRecorded}>
                      {isPlayingRecorded ? 'Dừng nghe' : 'Nghe lại'}
                    </Button>
                  ) : null}
                </div>

                {micNote ? <FeedbackToast variant="hint" message={micNote} /> : null}
              </div>

              <div className={styles.ratingCard}>
                <h3 className={styles.ratingTitle}>
                  {showRatingPanel ? 'Bé tự đánh giá bài nói nhé!' : 'Tự đánh giá & Sân khấu'}
                </h3>
                <div className={styles.starBtnsRow} role="group" aria-label="Tự đánh giá từ 1 đến 3 sao">
                  {[1, 2, 3].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={styles.starBtn}
                      onClick={() => {
                        setSelfStars(star);
                        setShowRatingPanel(true);
                      }}
                      aria-label={`Chấm ${star} sao`}
                      aria-pressed={selfStars >= star}
                    >
                      <StarRatingSvg filled={star <= selfStars} className={styles.starIcon} />
                    </button>
                  ))}
                </div>

                {savedToast ? <FeedbackToast variant="correct" message={savedToast} /> : null}

                <div className={styles.stageFooterBtns}>
                  <Button variant="primary" size="compact" onClick={() => void handleSaveToStage()}>
                    Lưu lên Sân khấu
                  </Button>
                  <Button variant="secondary" size="compact" onClick={() => navigate('/stage')}>
                    Xem Sân khấu
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
