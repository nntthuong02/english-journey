import type { RecorderError } from '../audio/recorder';
import type { VideoItem, VideoSegment } from '../content/types';
import type {
  ClipPlayOptions,
  KaraokeToken,
  RecordedSegmentClip,
  ShadowingClipPlayer,
  ShadowingController,
  ShadowingControllerOptions,
  ShadowingRecorderAdapter,
  ShadowingState,
  ShadowingStep,
  SubtitleDisplayMode,
  VideoPlaybackState,
  VideoPlayerAdapter,
  YouTubePlayerError,
} from './types';
import { extractYouTubeId } from './youtube';

export const SHADOWING_STEPS: readonly ShadowingStep[] = [
  'watch',
  'repeat',
  'speak_along',
  'dub',
] as const;

export const DEFAULT_WATCH_PLAYBACK_RATE = 1;
export const DEFAULT_REPEAT_PLAYBACK_RATE = 0.75;
export const DEFAULT_SPEAK_ALONG_PLAYBACK_RATE = 1;
export const DEFAULT_DUB_PLAYBACK_RATE = 1;
export const DEFAULT_WAIT_MULTIPLIER = 1.5;
export const DEFAULT_TICK_INTERVAL_MS = 100;

const WORD_OR_SEP_REGEX = /[A-Za-z0-9'’-]+|[^A-Za-z0-9'’-]+/g;
const WORD_CHECK_REGEX = /^[A-Za-z0-9'’-]+$/;

export function normalizeVideoSegments(segments: readonly VideoSegment[]): VideoSegment[] {
  return segments
    .filter(
      (seg) =>
        Number.isFinite(seg.start) &&
        Number.isFinite(seg.end) &&
        seg.start >= 0 &&
        seg.end > seg.start,
    )
    .map((seg) => ({ ...seg }))
    .sort((a, b) => (a.start !== b.start ? a.start - b.start : a.end - b.end));
}

export function computeWaitDurationMs(
  segment: Pick<VideoSegment, 'start' | 'end'>,
  multiplier = DEFAULT_WAIT_MULTIPLIER,
  minWaitMs = 0,
): number {
  const durationSec = Math.max(0, segment.end - segment.start);
  const safeMultiplier =
    Number.isFinite(multiplier) && multiplier > 0 ? multiplier : DEFAULT_WAIT_MULTIPLIER;
  return Math.max(minWaitMs, Math.round(durationSec * safeMultiplier * 1000));
}

export function findSegmentIndexAtTime(segments: readonly VideoSegment[], timeSec: number): number {
  if (!Number.isFinite(timeSec) || segments.length === 0) {
    return -1;
  }
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (timeSec >= seg.start && timeSec < seg.end) {
      return i;
    }
  }
  return -1;
}

export function getAvailableDubRoles(segments: readonly VideoSegment[]): string[] {
  const roles: string[] = [];
  const seen = new Set<string>();
  for (const seg of segments) {
    if (typeof seg.role === 'string') {
      const trimmed = seg.role.trim();
      if (trimmed.length > 0 && !seen.has(trimmed)) {
        seen.add(trimmed);
        roles.push(trimmed);
      }
    }
  }
  return roles;
}

export function resolveDubRole(
  video: Pick<VideoItem, 'dubRole' | 'segments'>,
  overrideRole?: string | null,
): string | null {
  if (overrideRole !== undefined) {
    return overrideRole;
  }
  if (typeof video.dubRole === 'string' && video.dubRole.trim().length > 0) {
    return video.dubRole.trim();
  }
  return getAvailableDubRoles(video.segments)[0] ?? null;
}

export function isSegmentDubTarget(
  segment: Pick<VideoSegment, 'role'> | null | undefined,
  dubRole: string | null,
): boolean {
  if (!segment || dubRole === null) return false;
  return segment.role === dubRole;
}

export function canEmbedVideo(video: Pick<VideoItem, 'youtubeId' | 'embeddable'>): boolean {
  return Boolean(video.embeddable && extractYouTubeId(video.youtubeId));
}

export function resolveSubtitleMode(
  step: ShadowingStep,
  speakAlongPass: 1 | 2 | 3 = 1,
): SubtitleDisplayMode {
  if (step === 'speak_along') {
    if (speakAlongPass === 1) return 'full';
    if (speakAlongPass === 2) return 'keywords';
    return 'hidden';
  }
  return 'full';
}

function normalizeTokenWord(raw: string): string {
  return raw.toLowerCase().replace(/^['’]+|['’]+$/g, '');
}

/**
 * Splits subtitle text into karaoke tokens and marks masked words according to mode
 * (`full` -> all visible, `keywords` -> only keyword words/phrases visible, `hidden` -> all masked).
 */
export function buildKaraokeTokens(
  text: string,
  keywords: readonly string[],
  mode: SubtitleDisplayMode,
): KaraokeToken[] {
  const rawParts = text.match(WORD_OR_SEP_REGEX) ?? [];
  const tokens: KaraokeToken[] = rawParts.map((part) => {
    const isWord = WORD_CHECK_REGEX.test(part);
    return {
      text: part,
      normalized: isWord ? normalizeTokenWord(part) : '',
      isWord,
      isKeyword: false,
      masked: false,
    };
  });

  const wordIndices: number[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    if (tokens[i].isWord && tokens[i].normalized.length > 0) {
      wordIndices.push(i);
    }
  }

  const keywordPhrases = keywords
    .map((kw) =>
      kw
        .split(/\s+/)
        .map((part) => normalizeTokenWord(part.replace(/[^A-Za-z0-9'’-]/g, '')))
        .filter((part) => part.length > 0),
    )
    .filter((phrase) => phrase.length > 0);

  for (const phrase of keywordPhrases) {
    if (phrase.length > wordIndices.length) continue;
    for (let pos = 0; pos <= wordIndices.length - phrase.length; pos += 1) {
      let allMatch = true;
      for (let offset = 0; offset < phrase.length; offset += 1) {
        const tokenIdx = wordIndices[pos + offset];
        if (tokens[tokenIdx].normalized !== phrase[offset]) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        for (let offset = 0; offset < phrase.length; offset += 1) {
          tokens[wordIndices[pos + offset]].isKeyword = true;
        }
      }
    }
  }

  for (const token of tokens) {
    if (!token.isWord) {
      token.masked = false;
    } else if (mode === 'full') {
      token.masked = false;
    } else if (mode === 'keywords') {
      token.masked = !token.isKeyword;
    } else {
      token.masked = true;
    }
  }

  return tokens;
}

export function formatSubtitleText(
  tokens: readonly KaraokeToken[],
  maskPlaceholder = '___',
): string {
  return tokens.map((token) => (token.masked ? maskPlaceholder : token.text)).join('');
}

export function createBrowserClipPlayer(): ShadowingClipPlayer {
  let activeAudio: HTMLAudioElement | null = null;
  let activeObjectUrl: string | null = null;
  let playing = false;

  const cleanup = () => {
    if (activeAudio) {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      try {
        activeAudio.pause();
      } catch {
        // ignore pause errors
      }
      activeAudio = null;
    }
    if (
      activeObjectUrl &&
      typeof URL !== 'undefined' &&
      typeof URL.revokeObjectURL === 'function'
    ) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
    playing = false;
  };

  return {
    async playBlob(blob: Blob, options: ClipPlayOptions = {}): Promise<void> {
      cleanup();
      if (
        typeof Audio === 'undefined' ||
        typeof URL === 'undefined' ||
        typeof URL.createObjectURL !== 'function'
      ) {
        options.onEnd?.();
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const audio = new Audio(objectUrl);
      activeObjectUrl = objectUrl;
      activeAudio = audio;
      playing = true;

      if (typeof options.offsetSec === 'number' && options.offsetSec > 0) {
        try {
          audio.currentTime = options.offsetSec;
        } catch {
          // ignore if metadata not loaded yet
        }
      }

      audio.onended = () => {
        cleanup();
        options.onEnd?.();
      };
      audio.onerror = (ev) => {
        cleanup();
        options.onError?.(ev);
      };

      try {
        await audio.play();
      } catch (error) {
        cleanup();
        options.onError?.(error);
      }
    },

    stop(): void {
      cleanup();
    },

    isPlaying(): boolean {
      return playing;
    },

    dispose(): void {
      cleanup();
    },
  };
}

export interface ShadowingControllerDependencies {
  video: VideoItem;
  player: VideoPlayerAdapter;
  recorder?: ShadowingRecorderAdapter;
  clipPlayer?: ShadowingClipPlayer;
  options?: ShadowingControllerOptions;
}

/**
 * Creates the 4-step Shadowing & Dubbing state machine controller (docs/07 §3.5).
 * Steps:
 * 1. 'watch'       - Xem vui (continuous playback, full subtitles)
 * 2. 'repeat'      - Nghe và nhắc lại (0.75x default, auto-pause at segment.end -> wait 1.5x -> next)
 * 3. 'speak_along' - Nói cùng (3 passes with progressive subtitle hiding: full -> keywords -> hidden)
 * 4. 'dub'         - Lồng tiếng (mute & record on role == dubRole, then synchronized dubbed replay)
 */
export function createShadowingController(
  deps: ShadowingControllerDependencies,
): ShadowingController {
  const { video, player, recorder } = deps;
  const clipPlayer = deps.clipPlayer ?? createBrowserClipPlayer();
  const ownClipPlayer = !deps.clipPlayer;
  const opts = deps.options ?? {};

  const watchRate = opts.watchPlaybackRate ?? DEFAULT_WATCH_PLAYBACK_RATE;
  const repeatRate = opts.repeatPlaybackRate ?? DEFAULT_REPEAT_PLAYBACK_RATE;
  const speakAlongRate = opts.speakAlongPlaybackRate ?? DEFAULT_SPEAK_ALONG_PLAYBACK_RATE;
  const dubRate = opts.dubPlaybackRate ?? DEFAULT_DUB_PLAYBACK_RATE;
  const waitMultiplier = opts.waitMultiplier ?? DEFAULT_WAIT_MULTIPLIER;
  const minWaitMs = opts.minWaitMs ?? 0;
  const tickIntervalMs = Math.max(25, opts.tickIntervalMs ?? DEFAULT_TICK_INTERVAL_MS);
  const pauseWaitCountdownOnRecord = opts.pauseWaitCountdownOnRecord ?? true;
  const autoRecordOnRepeatWait = opts.autoRecordOnRepeatWait ?? false;
  const autoAdvanceSpeakAlong = opts.autoAdvanceSpeakAlong ?? false;

  const segments = normalizeVideoSegments(video.segments);
  const listeners = new Set<(state: ShadowingState) => void>();

  let destroyed = false;
  let waitInterval: ReturnType<typeof setInterval> | null = null;
  let waitCompletionTimer: ReturnType<typeof setTimeout> | null = null;
  let lastWaitTickAt = 0;

  let activeRecordingSegmentId: string | null = null;
  let activeDubRecordingSegmentId: string | null = null;
  let compareTargetSegmentId: string | null = null;
  let recorderQueue: Promise<void> = Promise.resolve();

  const getRateForStep = (step: ShadowingStep): number => {
    switch (step) {
      case 'watch':
        return watchRate;
      case 'repeat':
        return repeatRate;
      case 'speak_along':
        return speakAlongRate;
      case 'dub':
        return dubRate;
    }
  };

  const initialStep: ShadowingStep = opts.initialStep ?? 'watch';
  const initialIndex = segments.length > 0 ? 0 : -1;

  const state: ShadowingState = {
    videoId: video.id,
    step: initialStep,
    phase: 'idle',
    segments,
    activeSegmentIndex: initialIndex,
    activeSegment: initialIndex >= 0 ? segments[initialIndex] : null,
    currentTimeSec: 0,
    playbackRate: getRateForStep(initialStep),
    isMuted: false,
    isRecording: false,
    speakAlongPass: 1,
    subtitleMode: resolveSubtitleMode(initialStep, 1),
    waitTotalMs: 0,
    waitElapsedMs: 0,
    waitRemainingMs: 0,
    dubRole: resolveDubRole(video, opts.dubRole),
    dubMode: 'record',
    isDubSegmentActive: false,
    activeClipSegmentId: null,
    recordedSegments: {},
    completedSegments: [],
    lastRecorderError: null,
    lastPlayerError: null,
  };

  const cloneState = (): ShadowingState => ({
    ...state,
    segments: [...state.segments],
    recordedSegments: { ...state.recordedSegments },
    completedSegments: [...state.completedSegments],
  });

  const notify = () => {
    if (destroyed) return;
    const snapshot = cloneState();
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const markSegmentCompleted = (segmentId: string) => {
    if (!state.completedSegments.includes(segmentId)) {
      state.completedSegments = [...state.completedSegments, segmentId];
    }
  };

  const clearWaitTimers = () => {
    if (waitInterval !== null) {
      clearInterval(waitInterval);
      waitInterval = null;
    }
    if (waitCompletionTimer !== null) {
      clearTimeout(waitCompletionTimer);
      waitCompletionTimer = null;
    }
  };

  const setActiveSegmentByIndex = (index: number) => {
    if (index >= 0 && index < segments.length) {
      state.activeSegmentIndex = index;
      state.activeSegment = segments[index];
    } else {
      state.activeSegmentIndex = -1;
      state.activeSegment = null;
    }
  };

  const enqueueRecorderTask = <T>(task: () => Promise<T>): Promise<T> => {
    const run = recorderQueue.then(task, task);
    recorderQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  };

  const saveClip = (segment: VideoSegment, blob: Blob, mimeType: string, durationMs: number) => {
    const clip: RecordedSegmentClip = {
      segmentId: segment.id,
      start: segment.start,
      end: segment.end,
      blob,
      mimeType,
      durationMs,
    };
    state.recordedSegments = {
      ...state.recordedSegments,
      [segment.id]: clip,
    };
    return clip;
  };

  const startRecordingForSegment = async (segment: VideoSegment): Promise<boolean> => {
    if (!recorder || destroyed) {
      return false;
    }

    return enqueueRecorderTask(async () => {
      if (destroyed) return false;
      if (recorder.getStatus() === 'recording') {
        try {
          await recorder.stop();
        } catch {
          recorder.cancel();
        }
      }

      const startResult = await recorder.start({
        kind: 'shadow',
        mode: 'standard',
        onError: (error: RecorderError) => {
          state.isRecording = false;
          activeRecordingSegmentId = null;
          activeDubRecordingSegmentId = null;
          state.lastRecorderError = error;
          notify();
        },
      });

      if (!startResult.ok) {
        state.isRecording = false;
        state.lastRecorderError = startResult.error;
        activeRecordingSegmentId = null;
        activeDubRecordingSegmentId = null;
        notify();
        return false;
      }

      state.isRecording = true;
      state.lastRecorderError = null;
      activeRecordingSegmentId = segment.id;
      pauseWaitCompletionForRecording();
      notify();
      return true;
    });
  };

  const stopRecordingInternal = async (): Promise<RecordedSegmentClip | null> => {
    if (!recorder) {
      state.isRecording = false;
      activeRecordingSegmentId = null;
      activeDubRecordingSegmentId = null;
      return null;
    }

    return enqueueRecorderTask(async () => {
      const targetSegId = activeRecordingSegmentId ?? activeDubRecordingSegmentId;
      if (recorder.getStatus() !== 'recording') {
        state.isRecording = false;
        activeRecordingSegmentId = null;
        activeDubRecordingSegmentId = null;
        return null;
      }

      try {
        const result = await recorder.stop();
        state.isRecording = false;
        activeRecordingSegmentId = null;
        activeDubRecordingSegmentId = null;

        const targetSeg = targetSegId
          ? (segments.find((s) => s.id === targetSegId) ?? state.activeSegment)
          : state.activeSegment;

        let saved: RecordedSegmentClip | null = null;
        if (targetSeg) {
          saved = saveClip(targetSeg, result.blob, result.mimeType, result.durationMs);
        }
        resumeWaitCompletionAfterRecording();
        notify();
        return saved;
      } catch (error) {
        state.isRecording = false;
        activeRecordingSegmentId = null;
        activeDubRecordingSegmentId = null;
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          'messageVi' in error
        ) {
          state.lastRecorderError = error as RecorderError;
        }
        resumeWaitCompletionAfterRecording();
        notify();
        return null;
      }
    });
  };

  const cancelAllRecordings = () => {
    if (recorder && recorder.getStatus() !== 'idle') {
      recorder.cancel();
    }
    state.isRecording = false;
    activeRecordingSegmentId = null;
    activeDubRecordingSegmentId = null;
  };

  const advanceAfterRepeatWait = () => {
    clearWaitTimers();
    if (destroyed || state.step !== 'repeat' || state.phase !== 'waiting') {
      return;
    }

    state.waitElapsedMs = state.waitTotalMs;
    state.waitRemainingMs = 0;

    const nextIndex = state.activeSegmentIndex + 1;
    if (nextIndex >= segments.length) {
      state.phase = 'completed';
      notify();
      return;
    }

    const nextSegment = segments[nextIndex];
    setActiveSegmentByIndex(nextIndex);
    state.phase = 'playing';
    state.waitTotalMs = 0;
    state.waitElapsedMs = 0;
    state.waitRemainingMs = 0;
    state.currentTimeSec = nextSegment.start;

    player.setPlaybackRate(state.playbackRate);
    player.seekTo(nextSegment.start, true);
    player.play();
    notify();
  };

  const scheduleWaitCompletion = (remainingMs: number) => {
    if (waitCompletionTimer !== null) {
      clearTimeout(waitCompletionTimer);
      waitCompletionTimer = null;
    }
    if (remainingMs <= 0) {
      advanceAfterRepeatWait();
      return;
    }
    waitCompletionTimer = setTimeout(() => {
      advanceAfterRepeatWait();
    }, remainingMs);
  };

  function pauseWaitCompletionForRecording() {
    if (state.phase !== 'waiting' || !pauseWaitCountdownOnRecord) return;
    if (waitCompletionTimer !== null) {
      clearTimeout(waitCompletionTimer);
      waitCompletionTimer = null;
    }
  }

  function resumeWaitCompletionAfterRecording() {
    if (destroyed || state.phase !== 'waiting' || !pauseWaitCountdownOnRecord) return;
    if (!state.isRecording) {
      lastWaitTickAt = Date.now();
      scheduleWaitCompletion(state.waitRemainingMs);
    }
  }

  const enterRepeatWaiting = (segmentIndex: number) => {
    const segment = segments[segmentIndex];
    if (!segment) return;

    clearWaitTimers();
    player.pause();
    markSegmentCompleted(segment.id);

    const waitTotalMs = computeWaitDurationMs(segment, waitMultiplier, minWaitMs);
    state.phase = 'waiting';
    state.waitTotalMs = waitTotalMs;
    state.waitElapsedMs = 0;
    state.waitRemainingMs = waitTotalMs;
    notify();

    if (autoRecordOnRepeatWait && recorder) {
      void startRecordingForSegment(segment);
    }

    if (waitTotalMs <= 0) {
      advanceAfterRepeatWait();
      return;
    }

    lastWaitTickAt = Date.now();
    if (!(pauseWaitCountdownOnRecord && state.isRecording)) {
      scheduleWaitCompletion(waitTotalMs);
    }

    waitInterval = setInterval(() => {
      if (destroyed || state.phase !== 'waiting') {
        clearWaitTimers();
        return;
      }

      const now = Date.now();
      if (pauseWaitCountdownOnRecord && state.isRecording) {
        lastWaitTickAt = now;
        return;
      }

      const delta = Math.max(0, now - lastWaitTickAt);
      lastWaitTickAt = now;
      state.waitElapsedMs = Math.min(state.waitTotalMs, state.waitElapsedMs + delta);
      state.waitRemainingMs = Math.max(0, state.waitTotalMs - state.waitElapsedMs);
      notify();

      if (state.waitRemainingMs <= 0) {
        advanceAfterRepeatWait();
      }
    }, tickIntervalMs);
  };

  const syncDubRecordingAtTime = (timeSec: number) => {
    const segIdx = findSegmentIndexAtTime(segments, timeSec);
    const currentSeg = segIdx >= 0 ? segments[segIdx] : null;
    const isDubTarget = isSegmentDubTarget(currentSeg, state.dubRole);

    if (
      activeDubRecordingSegmentId !== null &&
      (!isDubTarget || !currentSeg || currentSeg.id !== activeDubRecordingSegmentId)
    ) {
      const finishedSegId = activeDubRecordingSegmentId;
      activeDubRecordingSegmentId = null;
      markSegmentCompleted(finishedSegId);
      void stopRecordingInternal();

      if (!isDubTarget) {
        state.isDubSegmentActive = false;
        if (state.isMuted) {
          player.unMute();
          state.isMuted = false;
        }
      }
    }

    if (isDubTarget && currentSeg && currentSeg.id !== activeDubRecordingSegmentId) {
      activeDubRecordingSegmentId = currentSeg.id;
      state.isDubSegmentActive = true;
      if (!state.isMuted) {
        player.mute();
        state.isMuted = true;
      }
      void startRecordingForSegment(currentSeg);
    } else if (!isDubTarget) {
      state.isDubSegmentActive = false;
      if (state.isMuted) {
        player.unMute();
        state.isMuted = false;
      }
    }

    if (segIdx >= 0) {
      setActiveSegmentByIndex(segIdx);
    }
  };

  const syncDubReplayAtTime = (timeSec: number) => {
    const segIdx = findSegmentIndexAtTime(segments, timeSec);
    const currentSeg = segIdx >= 0 ? segments[segIdx] : null;
    const isDubTarget = isSegmentDubTarget(currentSeg, state.dubRole);
    const clip = isDubTarget && currentSeg ? state.recordedSegments[currentSeg.id] : undefined;

    if (clip && currentSeg) {
      state.isDubSegmentActive = true;
      if (!state.isMuted) {
        player.mute();
        state.isMuted = true;
      }
      if (state.activeClipSegmentId !== currentSeg.id) {
        if (state.activeClipSegmentId !== null) {
          clipPlayer.stop();
        }
        state.activeClipSegmentId = currentSeg.id;
        const offsetSec = Math.max(0, timeSec - currentSeg.start);
        void clipPlayer.playBlob(clip.blob, {
          offsetSec,
          onEnd: () => {
            if (state.activeClipSegmentId === currentSeg.id) {
              state.activeClipSegmentId = null;
              notify();
            }
          },
          onError: () => {
            if (state.activeClipSegmentId === currentSeg.id) {
              state.activeClipSegmentId = null;
              notify();
            }
          },
        });
      }
    } else {
      state.isDubSegmentActive = false;
      if (state.activeClipSegmentId !== null) {
        clipPlayer.stop();
        state.activeClipSegmentId = null;
      }
      if (state.isMuted) {
        player.unMute();
        state.isMuted = false;
      }
    }

    if (segIdx >= 0) {
      setActiveSegmentByIndex(segIdx);
    }
  };

  const resetPlaybackEffects = (unmute = true) => {
    clearWaitTimers();
    compareTargetSegmentId = null;
    clipPlayer.stop();
    state.activeClipSegmentId = null;
    state.isDubSegmentActive = false;
    if (activeRecordingSegmentId || activeDubRecordingSegmentId || state.isRecording) {
      cancelAllRecordings();
    }
    if (unmute && state.isMuted) {
      player.unMute();
      state.isMuted = false;
    }
  };

  const handleTimeUpdate = (timeSec: number) => {
    if (destroyed) return;
    state.currentTimeSec = timeSec;

    if (compareTargetSegmentId) {
      const targetSeg = segments.find((s) => s.id === compareTargetSegmentId);
      if (targetSeg && timeSec >= targetSeg.end) {
        const segId = compareTargetSegmentId;
        compareTargetSegmentId = null;
        player.pause();
        const clip = state.recordedSegments[segId];
        if (clip) {
          state.activeClipSegmentId = segId;
          notify();
          void clipPlayer.playBlob(clip.blob, {
            onEnd: () => {
              state.activeClipSegmentId = null;
              notify();
            },
          });
          return;
        }
      }
      notify();
      return;
    }

    if (state.phase === 'dub_replay' && state.step === 'dub') {
      syncDubReplayAtTime(timeSec);
      notify();
      return;
    }

    if (state.phase !== 'playing') {
      notify();
      return;
    }

    if (state.step === 'repeat') {
      if (state.activeSegment && timeSec >= state.activeSegment.end) {
        enterRepeatWaiting(state.activeSegmentIndex);
        return;
      }
      notify();
      return;
    }

    if (state.step === 'watch' || state.step === 'speak_along') {
      const segIdx = findSegmentIndexAtTime(segments, timeSec);
      if (segIdx >= 0) {
        setActiveSegmentByIndex(segIdx);
        markSegmentCompleted(segments[segIdx].id);
      }
      notify();
      return;
    }

    if (state.step === 'dub') {
      syncDubRecordingAtTime(timeSec);
      notify();
    }
  };

  const handlePlayerStateChange = (playerState: VideoPlaybackState) => {
    if (destroyed) return;

    if (playerState === 'ended') {
      clearWaitTimers();
      compareTargetSegmentId = null;

      if (state.step === 'dub' && state.phase === 'dub_replay') {
        clipPlayer.stop();
        state.activeClipSegmentId = null;
        state.isDubSegmentActive = false;
        if (state.isMuted) {
          player.unMute();
          state.isMuted = false;
        }
        state.phase = 'completed';
        notify();
        return;
      }

      if (state.step === 'dub' && state.phase === 'playing') {
        if (activeDubRecordingSegmentId !== null) {
          markSegmentCompleted(activeDubRecordingSegmentId);
          activeDubRecordingSegmentId = null;
          void stopRecordingInternal();
        }
        state.isDubSegmentActive = false;
        if (state.isMuted) {
          player.unMute();
          state.isMuted = false;
        }
        state.phase = 'completed';
        notify();
        return;
      }

      if (state.step === 'speak_along' && state.phase === 'playing') {
        if (autoAdvanceSpeakAlong && state.speakAlongPass < 3) {
          const nextPass = (state.speakAlongPass + 1) as 1 | 2 | 3;
          state.speakAlongPass = nextPass;
          state.subtitleMode = resolveSubtitleMode('speak_along', nextPass);
          const startSec = segments[0]?.start ?? 0;
          setActiveSegmentByIndex(segments.length > 0 ? 0 : -1);
          state.currentTimeSec = startSec;
          player.seekTo(startSec, true);
          player.play();
          notify();
          return;
        }
        state.phase = 'completed';
        notify();
        return;
      }

      if (state.step === 'repeat' && state.phase === 'playing' && state.activeSegment) {
        enterRepeatWaiting(state.activeSegmentIndex);
        return;
      }

      if (state.phase === 'playing') {
        state.phase = 'completed';
        notify();
      }
    }
  };

  const handlePlayerError = (error: YouTubePlayerError) => {
    if (destroyed) return;
    resetPlaybackEffects(true);
    state.lastPlayerError = error;
    state.phase = 'error';
    notify();
  };

  const unsubscribePlayer = player.subscribe({
    onTimeUpdate: handleTimeUpdate,
    onStateChange: handlePlayerStateChange,
    onError: handlePlayerError,
  });

  return {
    getState: cloneState,
    getVideo: () => video,

    subscribe(listener: (snapshot: ShadowingState) => void): () => void {
      listeners.add(listener);
      listener(cloneState());
      return () => {
        listeners.delete(listener);
      };
    },

    setStep(step: ShadowingStep): void {
      if (destroyed) return;
      resetPlaybackEffects(true);
      player.pause();

      state.step = step;
      state.phase = 'idle';
      state.playbackRate = getRateForStep(step);
      state.subtitleMode = resolveSubtitleMode(step, state.speakAlongPass);
      state.dubMode = 'record';
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;
      state.lastPlayerError = null;
      setActiveSegmentByIndex(segments.length > 0 ? 0 : -1);
      state.currentTimeSec =
        step === 'repeat' && state.activeSegment ? state.activeSegment.start : 0;

      player.setPlaybackRate(state.playbackRate);
      notify();
    },

    setSpeakAlongPass(pass: 1 | 2 | 3): void {
      if (destroyed) return;
      state.speakAlongPass = pass;
      state.subtitleMode = resolveSubtitleMode(state.step, pass);
      notify();
    },

    nextSpeakAlongPass(): void {
      if (destroyed) return;
      const nextPass = (state.speakAlongPass < 3 ? state.speakAlongPass + 1 : 1) as 1 | 2 | 3;
      state.speakAlongPass = nextPass;
      state.subtitleMode = resolveSubtitleMode(state.step, nextPass);
      notify();
    },

    setDubRole(role: string | null): void {
      if (destroyed) return;
      state.dubRole = role;
      notify();
    },

    start(): void {
      if (destroyed) return;
      resetPlaybackEffects(true);

      state.dubMode = 'record';
      state.lastPlayerError = null;
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;

      const startIndex = segments.length > 0 ? 0 : -1;
      setActiveSegmentByIndex(startIndex);
      const startSec = state.step === 'repeat' && segments[0] ? segments[0].start : 0;
      state.currentTimeSec = startSec;
      state.playbackRate = getRateForStep(state.step);
      state.subtitleMode = resolveSubtitleMode(state.step, state.speakAlongPass);
      state.phase = 'playing';

      player.setPlaybackRate(state.playbackRate);
      player.unMute();
      state.isMuted = false;
      player.seekTo(startSec, true);
      player.play();

      if (state.step === 'dub') {
        syncDubRecordingAtTime(startSec);
      }

      notify();
    },

    pause(): void {
      if (destroyed) return;
      if (state.phase === 'playing' || state.phase === 'dub_replay') {
        player.pause();
        if (state.phase === 'dub_replay' && state.activeClipSegmentId !== null) {
          clipPlayer.stop();
          state.activeClipSegmentId = null;
        }
        if (state.step === 'dub' && state.isRecording) {
          void stopRecordingInternal();
        }
        state.phase = 'paused';
        notify();
      } else if (state.phase === 'waiting') {
        clearWaitTimers();
        state.phase = 'paused';
        notify();
      }
    },

    resume(): void {
      if (destroyed) return;
      if (state.phase !== 'paused') return;

      if (state.step === 'dub' && state.dubMode === 'replay') {
        state.phase = 'dub_replay';
        player.play();
        syncDubReplayAtTime(state.currentTimeSec);
        notify();
        return;
      }

      state.phase = 'playing';
      player.setPlaybackRate(state.playbackRate);
      player.play();
      if (state.step === 'dub') {
        syncDubRecordingAtTime(state.currentTimeSec);
      }
      notify();
    },

    stop(): void {
      if (destroyed) return;
      resetPlaybackEffects(true);
      player.stop();
      state.phase = 'idle';
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;
      setActiveSegmentByIndex(segments.length > 0 ? 0 : -1);
      state.currentTimeSec = 0;
      notify();
    },

    repeatSegment(): void {
      if (destroyed || segments.length === 0) return;
      const targetIndex =
        state.activeSegmentIndex >= 0 && state.activeSegmentIndex < segments.length
          ? state.activeSegmentIndex
          : 0;
      const seg = segments[targetIndex];
      if (!seg) return;

      resetPlaybackEffects(true);
      setActiveSegmentByIndex(targetIndex);
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;
      state.currentTimeSec = seg.start;
      state.phase = 'playing';

      player.setPlaybackRate(state.playbackRate);
      player.seekTo(seg.start, true);
      player.play();
      notify();
    },

    skipToNext(): void {
      if (destroyed || segments.length === 0) return;
      resetPlaybackEffects(true);

      const nextIndex = state.activeSegmentIndex + 1;
      if (nextIndex >= segments.length) {
        player.pause();
        state.phase = 'completed';
        state.waitTotalMs = 0;
        state.waitElapsedMs = 0;
        state.waitRemainingMs = 0;
        notify();
        return;
      }

      const nextSeg = segments[nextIndex];
      setActiveSegmentByIndex(nextIndex);
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;
      state.currentTimeSec = nextSeg.start;
      state.phase = 'playing';

      player.setPlaybackRate(state.playbackRate);
      player.seekTo(nextSeg.start, true);
      player.play();
      if (state.step === 'dub' && state.dubMode === 'record') {
        syncDubRecordingAtTime(nextSeg.start);
      }
      notify();
    },

    goToSegment(index: number): void {
      if (destroyed || index < 0 || index >= segments.length) return;
      const seg = segments[index];
      resetPlaybackEffects(true);
      setActiveSegmentByIndex(index);
      state.waitTotalMs = 0;
      state.waitElapsedMs = 0;
      state.waitRemainingMs = 0;
      state.currentTimeSec = seg.start;
      state.phase = state.dubMode === 'replay' && state.step === 'dub' ? 'dub_replay' : 'playing';

      player.setPlaybackRate(state.playbackRate);
      player.seekTo(seg.start, true);
      player.play();

      if (state.step === 'dub' && state.dubMode === 'record') {
        syncDubRecordingAtTime(seg.start);
      } else if (state.step === 'dub' && state.dubMode === 'replay') {
        syncDubReplayAtTime(seg.start);
      }

      notify();
    },

    async startSegmentRecording(): Promise<boolean> {
      if (destroyed) return false;
      const targetSeg = state.activeSegment ?? segments[0] ?? null;
      if (!targetSeg) return false;
      return startRecordingForSegment(targetSeg);
    },

    async stopSegmentRecording(): Promise<RecordedSegmentClip | null> {
      if (destroyed) return null;
      return stopRecordingInternal();
    },

    async playRecordedSegment(segmentId: string): Promise<boolean> {
      if (destroyed) return false;
      const clip = state.recordedSegments[segmentId];
      if (!clip) return false;

      clearWaitTimers();
      player.pause();
      clipPlayer.stop();
      state.activeClipSegmentId = segmentId;
      notify();

      await clipPlayer.playBlob(clip.blob, {
        onEnd: () => {
          if (state.activeClipSegmentId === segmentId) {
            state.activeClipSegmentId = null;
            notify();
          }
        },
        onError: () => {
          if (state.activeClipSegmentId === segmentId) {
            state.activeClipSegmentId = null;
            notify();
          }
        },
      });
      return true;
    },

    async compareSegment(segmentId?: string): Promise<void> {
      if (destroyed) return;
      const targetId = segmentId ?? state.activeSegment?.id;
      if (!targetId) return;
      const segIndex = segments.findIndex((s) => s.id === targetId);
      if (segIndex < 0) return;

      const seg = segments[segIndex];
      resetPlaybackEffects(true);
      setActiveSegmentByIndex(segIndex);
      compareTargetSegmentId = seg.id;
      state.phase = 'playing';
      state.currentTimeSec = seg.start;

      player.setPlaybackRate(state.playbackRate);
      player.seekTo(seg.start, true);
      player.play();
      notify();
    },

    playDubbedReplay(): void {
      if (destroyed) return;
      resetPlaybackEffects(true);

      state.step = 'dub';
      state.dubMode = 'replay';
      state.phase = 'dub_replay';
      state.playbackRate = dubRate;
      state.subtitleMode = resolveSubtitleMode('dub', state.speakAlongPass);
      setActiveSegmentByIndex(segments.length > 0 ? 0 : -1);
      state.currentTimeSec = 0;

      player.setPlaybackRate(dubRate);
      player.unMute();
      state.isMuted = false;
      player.seekTo(0, true);
      player.play();
      syncDubReplayAtTime(0);
      notify();
    },

    stopDubbedReplay(): void {
      if (destroyed) return;
      if (state.phase === 'dub_replay') {
        clipPlayer.stop();
        state.activeClipSegmentId = null;
        state.isDubSegmentActive = false;
        if (state.isMuted) {
          player.unMute();
          state.isMuted = false;
        }
        player.pause();
        state.phase = 'paused';
        notify();
      }
    },

    clearRecording(segmentId?: string): void {
      if (destroyed) return;
      if (segmentId) {
        const rest = { ...state.recordedSegments };
        delete rest[segmentId];
        state.recordedSegments = rest;
      } else {
        state.recordedSegments = {};
      }
      notify();
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      resetPlaybackEffects(true);
      unsubscribePlayer();
      if (ownClipPlayer) {
        clipPlayer.dispose?.();
      }
      listeners.clear();
    },
  };
}
