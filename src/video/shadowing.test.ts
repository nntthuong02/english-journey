import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  RecorderStartOptions,
  RecorderStartResult,
  RecorderStatus,
  RecordingResult,
} from '../audio/recorder';
import type { VideoItem } from '../content/types';
import {
  DEFAULT_REPEAT_PLAYBACK_RATE,
  buildKaraokeTokens,
  canEmbedVideo,
  computeWaitDurationMs,
  createBrowserClipPlayer,
  createShadowingController,
  findSegmentIndexAtTime,
  formatSubtitleText,
  getAvailableDubRoles,
  isSegmentDubTarget,
  normalizeVideoSegments,
  resolveDubRole,
  resolveSubtitleMode,
} from './shadowing';
import type {
  ClipPlayOptions,
  ShadowingClipPlayer,
  ShadowingRecorderAdapter,
  VideoPlaybackState,
  VideoPlayerAdapter,
  VideoPlayerEvents,
  YouTubePlayerError,
} from './types';

function createFakeVideoPlayer(): VideoPlayerAdapter & {
  emitTime: (timeSec: number) => void;
  emitState: (state: VideoPlaybackState) => void;
  emitError: (error: YouTubePlayerError) => void;
  spies: {
    play: ReturnType<typeof vi.fn>;
    pause: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    seekTo: ReturnType<typeof vi.fn>;
    setPlaybackRate: ReturnType<typeof vi.fn>;
    mute: ReturnType<typeof vi.fn>;
    unMute: ReturnType<typeof vi.fn>;
  };
} {
  let currentTime = 0;
  const duration = 30;
  let rate = 1;
  let muted = false;
  let volume = 100;
  let state: VideoPlaybackState = 'unstarted';
  const subscribers = new Set<VideoPlayerEvents>();

  const spies = {
    play: vi.fn(() => {
      state = 'playing';
      for (const s of subscribers) s.onStateChange?.('playing');
    }),
    pause: vi.fn(() => {
      state = 'paused';
      for (const s of subscribers) s.onStateChange?.('paused');
    }),
    stop: vi.fn(() => {
      state = 'ended';
      for (const s of subscribers) s.onStateChange?.('ended');
    }),
    seekTo: vi.fn((seconds: number) => {
      currentTime = seconds;
    }),
    setPlaybackRate: vi.fn((nextRate: number) => {
      rate = nextRate;
    }),
    mute: vi.fn(() => {
      muted = true;
    }),
    unMute: vi.fn(() => {
      muted = false;
    }),
  };

  return {
    spies,
    loadVideoById: vi.fn((_id: string, start = 0) => {
      currentTime = start;
    }),
    play: spies.play,
    pause: spies.pause,
    stop: spies.stop,
    seekTo: spies.seekTo,
    getCurrentTime: () => currentTime,
    getDuration: () => duration,
    setPlaybackRate: spies.setPlaybackRate,
    getPlaybackRate: () => rate,
    getAvailablePlaybackRates: () => [0.5, 0.75, 1, 1.25],
    mute: spies.mute,
    unMute: spies.unMute,
    isMuted: () => muted,
    setVolume: (v: number) => {
      volume = v;
    },
    getVolume: () => volume,
    getState: () => state,
    isReady: () => true,
    subscribe(events: VideoPlayerEvents) {
      subscribers.add(events);
      return () => {
        subscribers.delete(events);
      };
    },
    destroy: vi.fn(() => {
      subscribers.clear();
    }),
    emitTime(timeSec: number) {
      currentTime = timeSec;
      for (const s of subscribers) {
        s.onTimeUpdate?.(timeSec);
      }
    },
    emitState(nextState: VideoPlaybackState) {
      state = nextState;
      for (const s of subscribers) {
        s.onStateChange?.(nextState);
      }
    },
    emitError(error: YouTubePlayerError) {
      for (const s of subscribers) {
        s.onError?.(error);
      }
    },
  };
}

function createFakeRecorder(
  options: { failPermission?: boolean } = {},
): ShadowingRecorderAdapter & {
  startCalls: number;
  stopCalls: number;
  cancelCalls: number;
  failPermission: boolean;
} {
  let status: RecorderStatus = 'idle';
  let seq = 0;

  const adapter = {
    startCalls: 0,
    stopCalls: 0,
    cancelCalls: 0,
    failPermission: options.failPermission ?? false,

    getStatus(): RecorderStatus {
      return status;
    },

    async start(startOptions?: RecorderStartOptions): Promise<RecorderStartResult> {
      adapter.startCalls += 1;
      if (adapter.failPermission) {
        status = 'error';
        const error = {
          code: 'permission_denied' as const,
          message: 'Denied',
          messageVi: 'Bé cần nhờ ba mẹ cho phép dùng micro để ghi âm nhé.',
        };
        startOptions?.onError?.(error);
        return { ok: false, error };
      }
      status = 'recording';
      return { ok: true, mimeType: 'audio/webm', maxDurationMs: 30_000 };
    },

    async stop(): Promise<RecordingResult> {
      adapter.stopCalls += 1;
      status = 'stopped';
      seq += 1;
      return {
        blob: new Blob([`clip-${seq}`], { type: 'audio/webm' }),
        mimeType: 'audio/webm',
        durationMs: 1800,
        reachedLimit: false,
      };
    },

    cancel(): void {
      adapter.cancelCalls += 1;
      status = 'idle';
    },
  };

  return adapter;
}

function createFakeClipPlayer(): ShadowingClipPlayer & {
  played: Array<{ blob: Blob; options?: ClipPlayOptions }>;
  stopCalls: number;
  triggerEnd: () => void;
} {
  let playing = false;
  let activeOptions: ClipPlayOptions | undefined;

  const player = {
    played: [] as Array<{ blob: Blob; options?: ClipPlayOptions }>,
    stopCalls: 0,

    playBlob(blob: Blob, options?: ClipPlayOptions): void {
      playing = true;
      activeOptions = options;
      player.played.push({ blob, options });
    },

    stop(): void {
      player.stopCalls += 1;
      playing = false;
      activeOptions = undefined;
    },

    isPlaying(): boolean {
      return playing;
    },

    triggerEnd(): void {
      playing = false;
      const cb = activeOptions?.onEnd;
      activeOptions = undefined;
      cb?.();
    },
  };

  return player;
}

const SAMPLE_VIDEO: VideoItem = {
  id: 'v_t12_broccoli',
  youtubeId: 'frN3nvhIHUk',
  channel: 'Super Simple Songs',
  title: 'Do You Like Broccoli Ice Cream?',
  topic: 't12',
  level: 1,
  embeddable: true,
  checkedAt: '2026-12-10',
  segments: [
    { id: 'g1', start: 2.0, end: 4.0, text: 'Do you like broccoli?', role: 'leo' },
    { id: 'g2', start: 5.0, end: 8.0, text: 'Yes, I do! Ice cream!', role: 'mia' },
    { id: 'g3', start: 9.0, end: 11.0, text: 'Yucky broccoli ice cream!', role: 'mia' },
  ],
  dubRole: 'mia',
  keywords: ['like', 'ice cream'],
};

describe('video/shadowing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('computes 1.5x wait duration, normalizes segments, and resolves dub roles', () => {
    expect(computeWaitDurationMs({ start: 2, end: 4 })).toBe(3000);
    expect(computeWaitDurationMs({ start: 12.4, end: 15.1 })).toBe(4050);

    const normalized = normalizeVideoSegments([
      { id: 'b', start: 5, end: 7, text: 'Two', role: 'mia' },
      { id: 'bad', start: 8, end: 8, text: 'Zero', role: null },
      { id: 'a', start: 1, end: 3, text: 'One', role: 'leo' },
    ]);
    expect(normalized.map((s) => s.id)).toEqual(['a', 'b']);

    expect(findSegmentIndexAtTime(normalized, 1.5)).toBe(0);
    expect(findSegmentIndexAtTime(normalized, 3.0)).toBe(-1);
    expect(findSegmentIndexAtTime(normalized, 5.0)).toBe(1);

    expect(getAvailableDubRoles(SAMPLE_VIDEO.segments)).toEqual(['leo', 'mia']);
    expect(resolveDubRole(SAMPLE_VIDEO)).toBe('mia');
    expect(resolveDubRole({ dubRole: null, segments: SAMPLE_VIDEO.segments })).toBe('leo');
    expect(isSegmentDubTarget(SAMPLE_VIDEO.segments[1], 'mia')).toBe(true);
    expect(isSegmentDubTarget(SAMPLE_VIDEO.segments[0], 'mia')).toBe(false);
    expect(canEmbedVideo(SAMPLE_VIDEO)).toBe(true);
    expect(canEmbedVideo({ youtubeId: null, embeddable: true })).toBe(false);
    expect(canEmbedVideo({ youtubeId: 'frN3nvhIHUk', embeddable: false })).toBe(false);
  });

  it('progressively hides karaoke subtitles across 3 speak-along passes', () => {
    expect(resolveSubtitleMode('watch', 1)).toBe('full');
    expect(resolveSubtitleMode('repeat', 2)).toBe('full');
    expect(resolveSubtitleMode('speak_along', 1)).toBe('full');
    expect(resolveSubtitleMode('speak_along', 2)).toBe('keywords');
    expect(resolveSubtitleMode('speak_along', 3)).toBe('hidden');

    const text = 'Do you like broccoli ice cream?';
    const fullTokens = buildKaraokeTokens(text, ['like', 'ice cream'], 'full');
    expect(formatSubtitleText(fullTokens)).toBe('Do you like broccoli ice cream?');

    const keywordTokens = buildKaraokeTokens(text, ['like', 'ice cream'], 'keywords');
    expect(formatSubtitleText(keywordTokens)).toBe('___ ___ like ___ ice cream?');

    const hiddenTokens = buildKaraokeTokens(text, ['like', 'ice cream'], 'hidden');
    expect(formatSubtitleText(hiddenTokens)).toBe('___ ___ ___ ___ ___ ___?');
  });

  it('Step 1 (watch): plays continuously, tracks active segment, and completes on end', () => {
    const player = createFakeVideoPlayer();
    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      options: { initialStep: 'watch' },
    });

    controller.start();
    expect(controller.getState().phase).toBe('playing');
    expect(controller.getState().playbackRate).toBe(1);
    expect(player.spies.seekTo).toHaveBeenCalledWith(0, true);
    expect(player.spies.play).toHaveBeenCalledTimes(1);

    player.emitTime(2.5);
    expect(controller.getState().activeSegment?.id).toBe('g1');

    player.emitTime(4.2);
    expect(player.spies.pause).not.toHaveBeenCalled();

    player.emitTime(6.0);
    expect(controller.getState().activeSegment?.id).toBe('g2');

    player.emitState('ended');
    expect(controller.getState().phase).toBe('completed');
    expect(controller.getState().completedSegments).toEqual(['g1', 'g2']);

    controller.destroy();
  });

  it('Step 2 (repeat): playing(segment) -> end -> pause -> waiting(1.5x) -> next -> completed', () => {
    const player = createFakeVideoPlayer();
    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      options: { initialStep: 'repeat', tickIntervalMs: 100 },
    });

    controller.start();
    expect(controller.getState().playbackRate).toBe(DEFAULT_REPEAT_PLAYBACK_RATE);
    expect(player.spies.setPlaybackRate).toHaveBeenCalledWith(0.75);
    expect(player.spies.seekTo).toHaveBeenCalledWith(2.0, true);
    expect(controller.getState().activeSegment?.id).toBe('g1');

    // Reach g1.end (4.0s) -> duration 2s -> wait 3000ms
    player.emitTime(4.0);
    expect(player.spies.pause).toHaveBeenCalledTimes(1);
    expect(controller.getState().phase).toBe('waiting');
    expect(controller.getState().waitTotalMs).toBe(3000);
    expect(controller.getState().waitRemainingMs).toBe(3000);

    // Advance halfway through countdown
    vi.advanceTimersByTime(1500);
    expect(controller.getState().phase).toBe('waiting');
    expect(controller.getState().waitRemainingMs).toBe(1500);

    // Finish countdown -> auto-advances to g2 (5.0s..8.0s)
    vi.advanceTimersByTime(1500);
    expect(controller.getState().phase).toBe('playing');
    expect(controller.getState().activeSegment?.id).toBe('g2');
    expect(player.spies.seekTo).toHaveBeenLastCalledWith(5.0, true);

    // Reach g2.end (8.0s) -> duration 3s -> wait 4500ms
    player.emitTime(8.0);
    expect(controller.getState().phase).toBe('waiting');
    expect(controller.getState().waitTotalMs).toBe(4500);

    // Repeat current segment g2 instead of waiting
    controller.repeatSegment();
    expect(controller.getState().phase).toBe('playing');
    expect(controller.getState().activeSegment?.id).toBe('g2');
    expect(player.spies.seekTo).toHaveBeenLastCalledWith(5.0, true);

    // Skip to g3 and finish g3
    controller.skipToNext();
    expect(controller.getState().activeSegment?.id).toBe('g3');
    player.emitTime(11.0);
    expect(controller.getState().phase).toBe('waiting');
    expect(controller.getState().waitTotalMs).toBe(3000);

    vi.advanceTimersByTime(3000);
    expect(controller.getState().phase).toBe('completed');

    controller.destroy();
  });

  it('Step 2 (repeat): supports recording during wait and comparing original vs child clip', async () => {
    const player = createFakeVideoPlayer();
    const recorder = createFakeRecorder();
    const clipPlayer = createFakeClipPlayer();

    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      recorder,
      clipPlayer,
      options: { initialStep: 'repeat', tickIntervalMs: 100 },
    });

    controller.start();
    player.emitTime(4.0);
    expect(controller.getState().phase).toBe('waiting');

    // Start recording while waiting -> countdown pauses while recording
    const started = await controller.startSegmentRecording();
    expect(started).toBe(true);
    expect(controller.getState().isRecording).toBe(true);

    vi.advanceTimersByTime(5000);
    expect(controller.getState().phase).toBe('waiting');
    expect(controller.getState().waitRemainingMs).toBe(3000);

    const saved = await controller.stopSegmentRecording();
    expect(saved?.segmentId).toBe('g1');
    expect(controller.getState().recordedSegments['g1']).toBeDefined();

    // Compare plays original g1 then plays child's recorded clip
    await controller.compareSegment('g1');
    expect(player.spies.seekTo).toHaveBeenLastCalledWith(2.0, true);
    player.emitTime(4.0);
    expect(player.spies.pause).toHaveBeenCalled();
    expect(clipPlayer.played).toHaveLength(1);
    expect(controller.getState().activeClipSegmentId).toBe('g1');

    clipPlayer.triggerEnd();
    expect(controller.getState().activeClipSegmentId).toBeNull();

    controller.destroy();
  });

  it('Step 3 (speak_along): advances through 3 passes with progressive subtitle hiding', () => {
    const player = createFakeVideoPlayer();
    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      options: { initialStep: 'speak_along', autoAdvanceSpeakAlong: true },
    });

    controller.start();
    expect(controller.getState().speakAlongPass).toBe(1);
    expect(controller.getState().subtitleMode).toBe('full');

    player.emitState('ended');
    expect(controller.getState().speakAlongPass).toBe(2);
    expect(controller.getState().subtitleMode).toBe('keywords');
    expect(controller.getState().phase).toBe('playing');

    player.emitState('ended');
    expect(controller.getState().speakAlongPass).toBe(3);
    expect(controller.getState().subtitleMode).toBe('hidden');
    expect(controller.getState().phase).toBe('playing');

    player.emitState('ended');
    expect(controller.getState().phase).toBe('completed');

    controller.destroy();
  });

  it('Step 4 (dub): mutes and records at role==dubRole segments, then replays video with synced child clips', async () => {
    const player = createFakeVideoPlayer();
    const recorder = createFakeRecorder();
    const clipPlayer = createFakeClipPlayer();

    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      recorder,
      clipPlayer,
      options: { initialStep: 'dub' },
    });

    controller.start();
    expect(controller.getState().dubRole).toBe('mia');
    expect(controller.getState().dubMode).toBe('record');

    // g1 is 'leo' -> unmuted, not recording
    player.emitTime(2.5);
    await Promise.resolve();
    expect(player.isMuted()).toBe(false);
    expect(controller.getState().isDubSegmentActive).toBe(false);
    expect(recorder.startCalls).toBe(0);

    // g2 is 'mia' (dubRole) -> mute + start recording
    player.emitTime(5.2);
    await vi.runAllTimersAsync();
    expect(player.isMuted()).toBe(true);
    expect(controller.getState().isDubSegmentActive).toBe(true);
    expect(controller.getState().isRecording).toBe(true);
    expect(recorder.startCalls).toBe(1);

    // Gap between g2 and g3 (8.2s) -> stop recording g2 & unmute
    player.emitTime(8.2);
    await vi.runAllTimersAsync();
    expect(player.isMuted()).toBe(false);
    expect(controller.getState().isRecording).toBe(false);
    expect(controller.getState().recordedSegments['g2']).toBeDefined();

    // g3 is also 'mia' -> mute + start recording g3
    player.emitTime(9.5);
    await vi.runAllTimersAsync();
    expect(player.isMuted()).toBe(true);
    expect(controller.getState().isRecording).toBe(true);
    expect(recorder.startCalls).toBe(2);

    // End of video -> stop recording g3, unmute, completed
    player.emitState('ended');
    await vi.runAllTimersAsync();
    expect(player.isMuted()).toBe(false);
    expect(controller.getState().phase).toBe('completed');
    expect(controller.getState().recordedSegments['g3']).toBeDefined();

    // Replay dubbed video ("phim do bé lồng tiếng")
    controller.playDubbedReplay();
    expect(controller.getState().phase).toBe('dub_replay');
    expect(controller.getState().dubMode).toBe('replay');
    expect(player.isMuted()).toBe(false);

    // During leo's g1: YouTube unmuted, no clip playing
    player.emitTime(2.5);
    expect(player.isMuted()).toBe(false);
    expect(clipPlayer.isPlaying()).toBe(false);

    // During mia's g2: YouTube muted, child's clip for g2 plays synced with offset
    player.emitTime(5.4);
    expect(player.isMuted()).toBe(true);
    expect(clipPlayer.isPlaying()).toBe(true);
    expect(controller.getState().activeClipSegmentId).toBe('g2');
    expect(clipPlayer.played[0].options?.offsetSec).toBeCloseTo(0.4, 2);

    // Exit g2: clip stops, YouTube unmutes
    player.emitTime(8.2);
    expect(player.isMuted()).toBe(false);
    expect(clipPlayer.isPlaying()).toBe(false);
    expect(controller.getState().activeClipSegmentId).toBeNull();

    // Enter g3: YouTube mutes, child's clip for g3 plays
    player.emitTime(9.0);
    expect(player.isMuted()).toBe(true);
    expect(controller.getState().activeClipSegmentId).toBe('g3');

    // End replay
    player.emitState('ended');
    expect(player.isMuted()).toBe(false);
    expect(clipPlayer.isPlaying()).toBe(false);
    expect(controller.getState().phase).toBe('completed');

    controller.destroy();
  });

  it('handles consecutive dub segments and denied mic permission without crashing', async () => {
    const player = createFakeVideoPlayer();
    const recorder = createFakeRecorder({ failPermission: true });

    const consecutiveVideo: VideoItem = {
      ...SAMPLE_VIDEO,
      segments: [
        { id: 'c1', start: 0, end: 2, text: 'Hi!', role: 'mia' },
        { id: 'c2', start: 2, end: 4, text: 'How are you?', role: 'mia' },
      ],
    };

    const controller = createShadowingController({
      video: consecutiveVideo,
      player,
      recorder,
      options: { initialStep: 'dub' },
    });

    controller.start();
    await vi.runAllTimersAsync();

    // Mic denied is captured cleanly in state without throwing
    expect(controller.getState().lastRecorderError?.code).toBe('permission_denied');
    expect(controller.getState().phase).toBe('playing');
    expect(player.isMuted()).toBe(true);

    // Transition to second consecutive dub segment works cleanly
    recorder.failPermission = false;
    player.emitTime(2.5);
    await vi.runAllTimersAsync();
    expect(controller.getState().activeSegment?.id).toBe('c2');
    expect(controller.getState().isRecording).toBe(true);

    controller.setStep('watch');
    expect(controller.getState().phase).toBe('idle');
    expect(controller.getState().isRecording).toBe(false);
    expect(player.isMuted()).toBe(false);

    controller.destroy();
  });

  it('supports pause, resume, stop, goToSegment, pass controls, clearRecording, and error state', async () => {
    const player = createFakeVideoPlayer();
    const recorder = createFakeRecorder();
    const clipPlayer = createFakeClipPlayer();
    const snapshots: string[] = [];

    const controller = createShadowingController({
      video: SAMPLE_VIDEO,
      player,
      recorder,
      clipPlayer,
      options: { initialStep: 'speak_along' },
    });
    const unsub = controller.subscribe((s) =>
      snapshots.push(`${s.step}:${s.phase}:${s.subtitleMode}`),
    );

    expect(controller.getVideo().id).toBe('v_t12_broccoli');
    controller.setSpeakAlongPass(2);
    expect(controller.getState().subtitleMode).toBe('keywords');
    controller.nextSpeakAlongPass();
    expect(controller.getState().subtitleMode).toBe('hidden');
    controller.nextSpeakAlongPass();
    expect(controller.getState().subtitleMode).toBe('full');

    controller.start();
    controller.goToSegment(1);
    expect(controller.getState().activeSegment?.id).toBe('g2');

    controller.pause();
    expect(controller.getState().phase).toBe('paused');
    controller.resume();
    expect(controller.getState().phase).toBe('playing');

    controller.setStep('dub');
    controller.setDubRole('leo');
    expect(controller.getState().dubRole).toBe('leo');

    controller.start();
    player.emitTime(2.5);
    await vi.runAllTimersAsync();
    expect(controller.getState().isRecording).toBe(true);
    await controller.stopSegmentRecording();
    expect(controller.getState().recordedSegments['g1']).toBeDefined();

    controller.playDubbedReplay();
    expect(controller.getState().phase).toBe('dub_replay');
    controller.stopDubbedReplay();
    expect(controller.getState().phase).toBe('paused');

    controller.clearRecording('g1');
    expect(controller.getState().recordedSegments['g1']).toBeUndefined();

    player.emitError({
      code: 'embed_not_allowed',
      rawCode: 101,
      embedBlocked: true,
      notFound: false,
      message: 'Blocked',
      messageVi: 'Video chưa cho phép nhúng',
    });
    expect(controller.getState().phase).toBe('error');
    expect(controller.getState().lastPlayerError?.embedBlocked).toBe(true);

    controller.stop();
    expect(controller.getState().phase).toBe('idle');
    expect(snapshots.length).toBeGreaterThan(3);

    unsub();
    controller.destroy();
  });

  it('plays and cleans up blobs in createBrowserClipPlayer', async () => {
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-clip');
    const revokeObjectUrlSpy = vi.fn();
    vi.stubGlobal('URL', {
      createObjectURL: createObjectUrlSpy,
      revokeObjectURL: revokeObjectUrlSpy,
    });

    const playSpy = vi.fn(async () => undefined);
    const pauseSpy = vi.fn();

    class MockAudio {
      static instances: MockAudio[] = [];
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: ((ev: unknown) => void) | null = null;
      play = playSpy;
      pause = pauseSpy;
      constructor() {
        MockAudio.instances.push(this);
      }
    }
    vi.stubGlobal('Audio', MockAudio);

    const clipPlayer = createBrowserClipPlayer();
    const onEnd = vi.fn();
    await clipPlayer.playBlob(new Blob(['hi'], { type: 'audio/webm' }), {
      offsetSec: 1.2,
      onEnd,
    });

    const audioInstance = MockAudio.instances[0];
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(clipPlayer.isPlaying()).toBe(true);
    expect(audioInstance?.currentTime).toBe(1.2);

    audioInstance?.onended?.();
    expect(clipPlayer.isPlaying()).toBe(false);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-clip');
    expect(onEnd).toHaveBeenCalledTimes(1);

    clipPlayer.dispose?.();
    vi.unstubAllGlobals();
  });
});
