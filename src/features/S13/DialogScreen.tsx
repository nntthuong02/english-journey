import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { completeStudySession, resolveProfileVoiceRate } from '../../app/studySessionHelpers';
import { CharacterAvatarSvg, DialogSceneSvg } from '../../assets/placeholder';
import { createAudioRecorder, player, type AudioRecorder } from '../../audio';
import {
  AudioButton,
  Button,
  FeedbackToast,
  Mascot,
  RecordButton,
  type AudioButtonState,
  type RecordButtonState,
} from '../../components';
import { getStoriesByTopic, getTopicById, loadDialogs } from '../../content';
import { recordingsRepo } from '../../db';
import { nowIso } from '../../db/utils';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi, resolveDialog } from '../shared/storyHelpers';
import styles from './DialogScreen.module.css';

type DialogMode = 'watch' | 'roleplay' | 'choose' | 'playback';

function parseDialogState(raw: string | null): { mode: DialogMode; recordingPreset: boolean } {
  const lower = (raw ?? '').toLowerCase();
  if (lower === 'roleplay' || lower === 'role-play') {
    return { mode: 'roleplay', recordingPreset: false };
  }
  if (lower === 'recording') {
    return { mode: 'roleplay', recordingPreset: true };
  }
  if (lower === 'choose' || lower === 'choose-reply') {
    return { mode: 'choose', recordingPreset: false };
  }
  if (lower === 'playback') {
    return { mode: 'playback', recordingPreset: false };
  }
  return { mode: 'watch', recordingPreset: false };
}

export function DialogScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeProfile = useProfileStore((s) => s.activeProfile);
  const hydrate = useProfileStore((s) => s.hydrate);

  const allDialogs = useMemo(() => loadDialogs(), []);
  const dialog = useMemo(
    () => resolveDialog(id, searchParams.get('topic') ?? undefined),
    [id, searchParams],
  );
  const topic = useMemo(() => getTopicById(dialog.topic), [dialog.topic]);
  const topicStories = useMemo(() => getStoriesByTopic(dialog.topic), [dialog.topic]);

  const hasPreviewState = searchParams.has('state');
  const { mode: paramMode, recordingPreset } = parseDialogState(searchParams.get('state'));
  const preferredVoiceRate = resolveProfileVoiceRate(activeProfile);

  const [mode, setMode] = useState<DialogMode>(paramMode);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [slowSpeed, setSlowSpeed] = useState(false);
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [playingLineId, setPlayingLineId] = useState<string | null>(null);
  const [roleCharId, setRoleCharId] = useState<string>(
    dialog.characters[1]?.id ?? dialog.characters[0]?.id ?? 'lily',
  );
  const [recordState, setRecordState] = useState<RecordButtonState>(
    recordingPreset ? 'recording' : 'idle',
  );
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [choiceStatus, setChoiceStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [savingDone, setSavingDone] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const playbackTimerRef = useRef<number | null>(null);
  const sessionStartRef = useRef<string>(nowIso());

  useEffect(() => {
    setMode(paramMode);
    setActiveLineIdx(paramMode === 'choose' ? Math.max(0, dialog.lines.length - 2) : 0);
    setRoleCharId(dialog.characters[1]?.id ?? dialog.characters[0]?.id ?? 'lily');
    setRecordState(recordingPreset ? 'recording' : 'idle');
    setMicMessage(null);
    setSelectedOption(null);
    setChoiceStatus('idle');
    setPlayingLineId(null);
    sessionStartRef.current = nowIso();
  }, [dialog.characters, dialog.id, dialog.lines.length, paramMode, recordingPreset]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile || hasPreviewState) return;
      const existing = await recordingsRepo.listByRef(profile.id, 'dialog', dialog.id);
      if (cancelled) return;
      if (existing[0]?.blob) {
        const nextUrl = URL.createObjectURL(existing[0].blob);
        setRecordedBlobUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setRecordState('has-recording');
      } else {
        setRecordedBlobUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
        setRecordState('idle');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dialog.id, hasPreviewState, hydrate]);

  useEffect(() => {
    return () => {
      player.stop();
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
      if (recordedBlobUrl) {
        URL.revokeObjectURL(recordedBlobUrl);
      }
    };
  }, [recordedBlobUrl]);

  const activeLine = dialog.lines[activeLineIdx] ?? dialog.lines[0];
  const activeSpeaker = activeLine?.by ?? null;
  const activeChoice = dialog.choose?.[0] ?? null;

  const charMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const ch of dialog.characters) {
      map.set(ch.id, ch.name);
    }
    return map;
  }, [dialog.characters]);

  const roleplayTurnIndex = useMemo(() => {
    const found = dialog.lines.findIndex((line) => line.by === roleCharId);
    return found >= 0 ? found : Math.min(1, dialog.lines.length - 1);
  }, [dialog.lines, roleCharId]);

  const activeRoleLine =
    mode === 'roleplay'
      ? ((dialog.lines[activeLineIdx]?.by === roleCharId
          ? dialog.lines[activeLineIdx]
          : dialog.lines[roleplayTurnIndex]) ?? activeLine)
      : activeLine;

  const effectiveRate = slowSpeed ? 'slow' : preferredVoiceRate;

  const handlePlayLine = (lineId: string, text: string) => {
    if (playingLineId === lineId) {
      player.stop();
      setPlayingLineId(null);
      return;
    }
    setPlayingLineId(lineId);
    void player
      .play(`dialog_${dialog.id}_${lineId}`, {
        kind: 'dialog',
        lang: 'en-US',
        rate: effectiveRate,
        text,
        onEnd: () => setPlayingLineId(null),
        onError: () => setPlayingLineId(null),
      })
      .then((res) => {
        if (!res.ok) setPlayingLineId(null);
      });
  };

  const handlePlayAll = () => {
    const seqLines = dialog.lines;
    if (seqLines.length === 0) return;
    let index = 0;
    const playNext = () => {
      if (index >= seqLines.length) {
        setPlayingLineId(null);
        return;
      }
      const line = seqLines[index];
      setActiveLineIdx(index);
      setPlayingLineId(line.id);
      index += 1;
      void player
        .play(`dialog_${dialog.id}_${line.id}`, {
          kind: 'dialog',
          lang: 'en-US',
          rate: effectiveRate,
          text: line.en,
          onEnd: playNext,
          onError: () => setPlayingLineId(null),
        })
        .then((res) => {
          if (!res.ok) setPlayingLineId(null);
        });
    };
    playNext();
  };

  const persistDialogRecording = async (blob: Blob) => {
    const nextUrl = URL.createObjectURL(blob);
    setRecordedBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    if (activeProfile && !hasPreviewState) {
      await recordingsRepo.save({
        profileId: activeProfile.id,
        kind: 'dialog',
        refId: dialog.id,
        blob,
      });
    }
  };

  const handleRecordToggle = async () => {
    if (recordState === 'recording') {
      if (recorderRef.current) {
        try {
          const result = await recorderRef.current.stop();
          if (result.blob) {
            await persistDialogRecording(result.blob);
          }
        } catch {
          // Graceful fallback if recorder was in preview preset state
        }
      }
      setRecordState('has-recording');
      setMicMessage('Đã ghi âm lượt của bé! Bấm nghe lại hoặc chuyển sang bước tiếp theo.');
      return;
    }

    if (recordState === 'has-recording') {
      setRecordState('playing');
      if (recordedBlobUrl) {
        const audio = new Audio(recordedBlobUrl);
        audio.onended = () => setRecordState('has-recording');
        audio.onerror = () => setRecordState('has-recording');
        void audio.play().catch(() => setRecordState('has-recording'));
      } else {
        playbackTimerRef.current = window.setTimeout(() => {
          setRecordState('has-recording');
        }, 900);
      }
      return;
    }

    if (recordState === 'playing') {
      setRecordState('has-recording');
      return;
    }

    const controller = createAudioRecorder();
    recorderRef.current = controller;
    const started = await controller.start({
      kind: 'dialog',
      onAutoStop: (result) => {
        void persistDialogRecording(result.blob);
        setRecordState('has-recording');
        setMicMessage('Đã ghi đủ 30 giây lượt của bé! Bấm nghe lại nhé.');
      },
    });
    if (!started.ok) {
      setMicMessage(
        'Chưa bật được micro trên thiết bị này. Bé vẫn có thể đọc to và bấm Tiếp tục nhé!',
      );
      setRecordState('idle');
      return;
    }
    setMicMessage(null);
    setRecordState('recording');
  };

  const handleCompleteDialog = async () => {
    if (savingDone) return;
    setSavingDone(true);
    try {
      let stars = choiceStatus === 'correct' ? 2 : 1;
      if (activeProfile && !hasPreviewState) {
        const result = await completeStudySession({
          profileId: activeProfile.id,
          type: 'dialog',
          topicId: dialog.topic,
          startedAt: sessionStartRef.current,
          items: [{ correct: choiceStatus !== 'wrong', attempts: 1 }],
          starsOverride: stars,
          grantSticker: false,
        });
        stars = result.stars;
      }
      navigate(
        `/practice/${dialog.id}/done?topic=${encodeURIComponent(dialog.topic)}&stars=${stars}&state=star`,
      );
    } finally {
      setSavingDone(false);
    }
  };

  const handleSelectChoice = (idx: number) => {
    if (!activeChoice) return;
    setSelectedOption(idx);
    setChoiceStatus(idx === activeChoice.answer ? 'correct' : 'wrong');
    handlePlayLine(`opt_${idx}`, activeChoice.options[idx]);
  };

  const stepProgress = mode === 'watch' ? 1 : mode === 'roleplay' ? 2 : mode === 'choose' ? 3 : 4;

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title={dialog.title}
          subtitle={`Hội thoại · ${topic?.titleVi ?? dialog.topic.toUpperCase()}`}
          progressValue={stepProgress}
          progressMax={4}
          progressLabel="Tiến độ hội thoại"
          audioState={guideState}
          onBack={() => navigate(`/topic/${dialog.topic}`)}
          onAudioGuide={() =>
            playGuideVi(
              `s13_${dialog.id}`,
              'Bé hãy xem và nghe Ben cùng Lily nói chuyện, sau đó nhập vai nói theo và chọn câu đáp đúng nhé.',
              guideState,
              setGuideState,
            )
          }
          backAriaLabel={`Quay lại đảo ${topic?.title ?? dialog.topic}`}
        />

        <section className={styles.cardShell} aria-label="Khung học hội thoại">
          <div className={styles.topModeBar}>
            <div className={styles.modeTabs} role="tablist" aria-label="Chế độ hội thoại">
              {(
                [
                  ['watch', '1. Xem & nghe'],
                  ['roleplay', '2. Nhập vai'],
                  ['choose', '3. Chọn câu đáp'],
                  ['playback', '4. Nghe cả đoạn'],
                ] as const
              ).map(([tabKey, tabLabel]) => (
                <button
                  key={tabKey}
                  type="button"
                  role="tab"
                  aria-selected={mode === tabKey}
                  className={`${styles.modeTab} ${mode === tabKey ? styles.modeTabActive : ''}`}
                  onClick={() => setMode(tabKey)}
                >
                  {tabLabel}
                </button>
              ))}
            </div>

            <div className={styles.speedActions}>
              <select
                className={styles.dialogSelect}
                value={dialog.id}
                onChange={(e) => navigate(`/dialog/${e.target.value}`)}
                aria-label="Chọn đoạn hội thoại"
              >
                {allDialogs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.topic.toUpperCase()} · {item.title}
                  </option>
                ))}
              </select>
              <AudioButton
                mode="slow"
                state={slowSpeed ? 'playing' : 'idle'}
                onClick={() => setSlowSpeed((prev) => !prev)}
                ariaLabel={slowSpeed ? 'Tắt đọc chậm' : 'Đọc chậm'}
              />
            </div>
          </div>

          <div className={styles.mainGrid}>
            <div className={styles.stageCol}>
              <div className={styles.stageFrame}>
                <DialogSceneSvg
                  dialogId={dialog.id}
                  topicId={dialog.topic}
                  title={dialog.title}
                  activeSpeaker={
                    mode === 'roleplay'
                      ? activeRoleLine?.by
                      : mode === 'playback'
                        ? playingLineId
                          ? activeSpeaker
                          : 'lily'
                        : activeSpeaker
                  }
                  className={styles.stageSvg}
                />
              </div>

              <div className={styles.stageFooter}>
                <Button variant="secondary" onClick={handlePlayAll}>
                  Nghe cả đoạn
                </Button>
                {mode === 'roleplay' ? (
                  <div className={styles.roleSwitch}>
                    {dialog.characters.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        className={`${styles.rolePill} ${roleCharId === ch.id ? styles.rolePillActive : ''}`}
                        onClick={() => {
                          setRoleCharId(ch.id);
                          setActiveLineIdx(
                            Math.max(
                              0,
                              dialog.lines.findIndex((l) => l.by === ch.id),
                            ),
                          );
                        }}
                      >
                        Vai {ch.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className={styles.interactCol}>
              {mode === 'watch' ? (
                <div className={styles.linesPanel}>
                  <ul className={styles.lineList} aria-label="Các lượt hội thoại">
                    {dialog.lines.map((line, index) => {
                      const isCurrent = index === activeLineIdx;
                      const speakerName = charMap.get(line.by) ?? line.by;
                      return (
                        <li key={line.id}>
                          <div
                            className={`${styles.bubbleCard} ${isCurrent ? styles.bubbleActive : ''}`}
                            onClick={() => setActiveLineIdx(index)}
                          >
                            <CharacterAvatarSvg
                              characterId={line.by}
                              name={speakerName}
                              speaking={playingLineId === line.id}
                              className={styles.avatarMini}
                            />
                            <div className={styles.bubbleText}>
                              <span className={styles.speakerTag}>{speakerName}</span>
                              <p className={styles.lineEn} lang="en">
                                {line.en}
                              </p>
                              <p className={styles.lineVi}>{line.vi}</p>
                            </div>
                            <AudioButton
                              mode="normal"
                              state={playingLineId === line.id ? 'playing' : 'idle'}
                              onClick={() => {
                                setActiveLineIdx(index);
                                handlePlayLine(line.id, line.en);
                              }}
                              ariaLabel={`Nghe câu của ${speakerName}`}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className={styles.ctaRow}>
                    <Button
                      variant="primary"
                      onClick={() => {
                        if (activeLineIdx < dialog.lines.length - 1) {
                          setActiveLineIdx((idx) => idx + 1);
                        } else {
                          setMode('roleplay');
                        }
                      }}
                    >
                      {activeLineIdx < dialog.lines.length - 1
                        ? 'Câu tiếp theo'
                        : 'Sang bước Nhập vai'}
                    </Button>
                  </div>
                </div>
              ) : null}

              {mode === 'roleplay' ? (
                <div className={styles.roleplayPanel}>
                  <div className={styles.turnBanner}>
                    <CharacterAvatarSvg
                      characterId={roleCharId}
                      name={charMap.get(roleCharId) ?? roleCharId}
                      speaking={recordState === 'recording'}
                      className={styles.avatarTurn}
                    />
                    <div>
                      <p className={styles.turnEyebrow}>
                        Đến lượt bé ({charMap.get(roleCharId) ?? roleCharId})
                      </p>
                      <h2 className={styles.turnSentence} lang="en">
                        {activeRoleLine?.en}
                      </h2>
                      <p className={styles.turnVi}>{activeRoleLine?.vi}</p>
                    </div>
                  </div>

                  <div className={styles.recordControls}>
                    <AudioButton
                      mode="normal"
                      state={playingLineId === activeRoleLine?.id ? 'playing' : 'idle'}
                      onClick={() =>
                        activeRoleLine && handlePlayLine(activeRoleLine.id, activeRoleLine.en)
                      }
                      ariaLabel="Nghe mẫu câu của vai"
                    />
                    <RecordButton state={recordState} onClick={() => void handleRecordToggle()} />
                    <span className={styles.recordLabel}>
                      {recordState === 'recording'
                        ? 'Đang ghi âm... Chạm để dừng'
                        : recordState === 'has-recording'
                          ? 'Đã ghi! Chạm để nghe lại'
                          : recordState === 'playing'
                            ? 'Đang phát lại giọng của bé...'
                            : 'Chạm micro để nói câu này'}
                    </span>
                  </div>

                  {micMessage ? <FeedbackToast variant="hint" message={micMessage} /> : null}

                  <div className={styles.ctaRow}>
                    <Button variant="secondary" onClick={() => setMode('choose')}>
                      Sang Chọn câu đáp
                    </Button>
                  </div>
                </div>
              ) : null}

              {mode === 'choose' ? (
                <div className={styles.choosePanel}>
                  <div className={styles.promptBox}>
                    <span className={styles.speakerTag}>
                      {charMap.get(
                        dialog.lines.find((l) => l.id === activeChoice?.after)?.by ?? 'ben',
                      ) ?? 'Ben'}{' '}
                      hỏi:
                    </span>
                    <p className={styles.promptEn} lang="en">
                      {dialog.lines.find((l) => l.id === activeChoice?.after)?.en ??
                        dialog.lines[0]?.en}
                    </p>
                    <p className={styles.lineVi}>Bé chọn câu trả lời phù hợp nhất nhé:</p>
                  </div>

                  <div className={styles.optionsList} role="group" aria-label="Chọn câu đáp">
                    {(activeChoice?.options ?? []).map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isRight = isPicked && choiceStatus === 'correct';
                      const isWrong = isPicked && choiceStatus === 'wrong';
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`${styles.optionBtn} ${isRight ? styles.optionCorrect : ''} ${isWrong ? styles.optionWrong : ''}`}
                          onClick={() => handleSelectChoice(idx)}
                        >
                          <span className={styles.optionLetter}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className={styles.optionText} lang="en">
                            {opt}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {choiceStatus === 'correct' ? (
                    <FeedbackToast
                      variant="correct"
                      message="Tuyệt vời! Bé chọn đúng câu đáp rồi!"
                    />
                  ) : null}
                  {choiceStatus === 'wrong' ? (
                    <FeedbackToast
                      variant="try-again"
                      message="Chưa khớp câu hỏi rồi, bé thử chọn câu khác nhé!"
                    />
                  ) : null}

                  <div className={styles.ctaRow}>
                    <Button variant="primary" onClick={() => setMode('playback')}>
                      Nghe lại cả đoạn
                    </Button>
                  </div>
                </div>
              ) : null}

              {mode === 'playback' ? (
                <div className={styles.playbackPanel}>
                  <div className={styles.playbackHero}>
                    <Mascot pose="cheer" size="sm" />
                    <div>
                      <h2 className={styles.playbackTitle} lang="en">
                        Great dialog!
                      </h2>
                      <p className={styles.lineVi}>
                        Bé đã luyện xong hội thoại “{dialog.title}”. Nghe lại cả đoạn nhé!
                      </p>
                    </div>
                  </div>

                  <ul className={styles.summaryLines}>
                    {dialog.lines.map((line) => (
                      <li key={line.id} className={styles.summaryRow}>
                        <strong className={styles.summaryWho}>
                          {charMap.get(line.by) ?? line.by}:
                        </strong>
                        <span className={styles.summaryEn} lang="en">
                          {line.en}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.ctaRow}>
                    <Button
                      variant="primary"
                      disabled={savingDone}
                      onClick={() => void handleCompleteDialog()}
                    >
                      Hoàn thành bài
                    </Button>
                    {topicStories[0] ? (
                      <Button
                        variant="secondary"
                        onClick={() => navigate(`/story/${topicStories[0].id}`)}
                      >
                        Đọc truyện đảo này
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
