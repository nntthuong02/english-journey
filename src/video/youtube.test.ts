import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  YOUTUBE_IFRAME_API_URL,
  YOUTUBE_NOCOOKIE_HOST,
  YTPlayerState,
  buildNoCookieEmbedUrl,
  buildYouTubePlayerOptions,
  buildYouTubeWatchUrl,
  createYouTubePlayer,
  extractYouTubeId,
  isEmbeddableError,
  loadYouTubeIFrameApi,
  mapYTPlayerState,
  mapYouTubeError,
  resetYouTubeIFrameApiCache,
  type YTNamespace,
  type YTPlayerInstance,
  type YTPlayerOptions,
} from './youtube';

function createFakeYTPlayer(initialTime = 0, duration = 60) {
  let currentTime = initialTime;
  let rate = 1;
  let muted = false;
  let volume = 100;
  let state: number = YTPlayerState.UNSTARTED;
  let capturedOptions: YTPlayerOptions | null = null;

  const instance: YTPlayerInstance = {
    loadVideoById: vi.fn((_id: string, start = 0) => {
      currentTime = start;
    }),
    playVideo: vi.fn(() => {
      state = YTPlayerState.PLAYING;
    }),
    pauseVideo: vi.fn(() => {
      state = YTPlayerState.PAUSED;
    }),
    stopVideo: vi.fn(() => {
      state = YTPlayerState.ENDED;
    }),
    seekTo: vi.fn((seconds: number) => {
      currentTime = seconds;
    }),
    getCurrentTime: vi.fn(() => currentTime),
    getDuration: vi.fn(() => duration),
    setPlaybackRate: vi.fn((nextRate: number) => {
      rate = nextRate;
    }),
    getPlaybackRate: vi.fn(() => rate),
    getAvailablePlaybackRates: vi.fn(() => [0.5, 0.75, 1, 1.25, 1.5]),
    mute: vi.fn(() => {
      muted = true;
    }),
    unMute: vi.fn(() => {
      muted = false;
    }),
    isMuted: vi.fn(() => muted),
    setVolume: vi.fn((nextVol: number) => {
      volume = nextVol;
    }),
    getVolume: vi.fn(() => volume),
    getPlayerState: vi.fn(() => state),
    destroy: vi.fn(),
  };

  const factory = (_target: HTMLElement | string, opts: YTPlayerOptions) => {
    capturedOptions = opts;
    return instance;
  };

  return {
    instance,
    factory,
    getOptions: () => capturedOptions,
    setTime: (t: number) => {
      currentTime = t;
    },
    triggerReady: () => {
      capturedOptions?.events?.onReady?.({ target: instance, data: undefined });
    },
    triggerState: (nextState: number) => {
      state = nextState;
      capturedOptions?.events?.onStateChange?.({ target: instance, data: nextState });
    },
    triggerError: (errorCode: number) => {
      capturedOptions?.events?.onError?.({ target: instance, data: errorCode });
    },
  };
}

describe('video/youtube', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetYouTubeIFrameApiCache();
    Object.defineProperty(navigator, 'onLine', {
      value: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.head.innerHTML = '';
    delete (window as { YT?: YTNamespace }).YT;
    delete (window as { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady;
  });

  it('extracts valid 11-char YouTube IDs from raw IDs and URLs', () => {
    expect(extractYouTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12')).toBe(
      'dQw4w9WgXcQ',
    );
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?si=abc')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0')).toBe(
      'dQw4w9WgXcQ',
    );
    expect(extractYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');

    expect(extractYouTubeId(null)).toBeNull();
    expect(extractYouTubeId('too_short')).toBeNull();
    expect(extractYouTubeId('https://vimeo.com/12345678901')).toBeNull();
  });

  it('builds youtube-nocookie embed URLs with rel=0 enforced', () => {
    const url = buildNoCookieEmbedUrl('https://youtu.be/dQw4w9WgXcQ', {
      autoplay: true,
      controls: false,
      startSeconds: 12.8,
      hl: 'en',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe(YOUTUBE_NOCOOKIE_HOST);
    expect(parsed.pathname).toBe('/embed/dQw4w9WgXcQ');
    expect(parsed.searchParams.get('rel')).toBe('0');
    expect(parsed.searchParams.get('playsinline')).toBe('1');
    expect(parsed.searchParams.get('autoplay')).toBe('1');
    expect(parsed.searchParams.get('controls')).toBe('0');
    expect(parsed.searchParams.get('start')).toBe('12');
    expect(parsed.searchParams.get('hl')).toBe('en');

    expect(buildNoCookieEmbedUrl('bad')).toBeNull();
    expect(buildYouTubeWatchUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('builds YT.PlayerOptions with youtube-nocookie host and rel=0', () => {
    const options = buildYouTubePlayerOptions({
      videoId: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      startSeconds: 5,
      controls: 0,
    });

    expect(options.host).toBe(YOUTUBE_NOCOOKIE_HOST);
    expect(options.videoId).toBe('dQw4w9WgXcQ');
    expect(options.playerVars?.rel).toBe(0);
    expect(options.playerVars?.playsinline).toBe(1);
    expect(options.playerVars?.enablejsapi).toBe(1);
    expect(options.playerVars?.start).toBe(5);
    expect(options.playerVars?.controls).toBe(0);

    expect(() => buildYouTubePlayerOptions({ videoId: 'invalid' })).toThrow();
  });

  it('maps YouTube error codes and playback states cleanly', () => {
    const err101 = mapYouTubeError(101);
    expect(err101.code).toBe('embed_not_allowed');
    expect(err101.embedBlocked).toBe(true);
    expect(isEmbeddableError(err101)).toBe(true);

    const err150 = mapYouTubeError(150);
    expect(err150.code).toBe('embed_not_allowed');
    expect(isEmbeddableError(err150)).toBe(true);

    expect(mapYouTubeError(100).notFound).toBe(true);
    expect(mapYouTubeError(2).code).toBe('invalid_param');
    expect(mapYouTubeError(5).code).toBe('html5_error');
    expect(mapYouTubeError(999).code).toBe('unknown');

    expect(mapYTPlayerState(YTPlayerState.PLAYING)).toBe('playing');
    expect(mapYTPlayerState(YTPlayerState.PAUSED)).toBe('paused');
    expect(mapYTPlayerState(YTPlayerState.ENDED)).toBe('ended');
    expect(mapYTPlayerState(YTPlayerState.BUFFERING)).toBe('buffering');
    expect(mapYTPlayerState(YTPlayerState.CUED)).toBe('cued');
    expect(mapYTPlayerState(YTPlayerState.UNSTARTED)).toBe('unstarted');
  });

  it('loads YouTube IFrame API lazily and handles offline or timeout failures', async () => {
    // 1. Offline rejects immediately
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    await expect(loadYouTubeIFrameApi()).rejects.toMatchObject({ code: 'offline' });

    // 2. Online appends script once and resolves on global callback
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    const promise1 = loadYouTubeIFrameApi({ timeoutMs: 5000 });
    const promise2 = loadYouTubeIFrameApi({ timeoutMs: 5000 });
    expect(promise1).toBe(promise2);

    const scripts = document.querySelectorAll(`script[src="${YOUTUBE_IFRAME_API_URL}"]`);
    expect(scripts).toHaveLength(1);

    const fakeYT: YTNamespace = {
      Player: vi.fn() as unknown as YTNamespace['Player'],
    };
    (window as { YT?: YTNamespace }).YT = fakeYT;
    (window as { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady?.();

    await expect(promise1).resolves.toBe(fakeYT);

    // 3. Timeout resets cache and rejects with api_load_failed
    delete (window as { YT?: YTNamespace }).YT;
    document.head.innerHTML = '';
    resetYouTubeIFrameApiCache();
    const timeoutPromise = loadYouTubeIFrameApi({ timeoutMs: 1000 });
    vi.advanceTimersByTime(1000);
    await expect(timeoutPromise).rejects.toMatchObject({ code: 'api_load_failed' });
  });

  it('wraps fake YT.Player, queues pre-ready commands, and polls time updates while playing', async () => {
    const fake = createFakeYTPlayer(0, 45);
    const onReady = vi.fn();
    const onStateChange = vi.fn();
    const onTimeUpdate = vi.fn();
    const onError = vi.fn();

    const player = createYouTubePlayer('yt-container', {
      videoId: 'dQw4w9WgXcQ',
      playbackRate: 0.75,
      pollIntervalMs: 100,
      onReady,
      onStateChange,
      onTimeUpdate,
      onError,
      playerFactory: fake.factory,
    });

    await Promise.resolve();

    // Options enforce youtube-nocookie + rel=0
    expect(fake.getOptions()?.host).toBe(YOUTUBE_NOCOOKIE_HOST);
    expect(fake.getOptions()?.playerVars?.rel).toBe(0);

    // Commands called before ready are queued
    player.mute();
    player.seekTo(12.4);
    player.play();
    expect(player.isReady()).toBe(false);
    expect(fake.instance.playVideo).not.toHaveBeenCalled();

    // Trigger ready -> flushes rate, mute, seek, play
    fake.triggerReady();
    expect(player.isReady()).toBe(true);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(fake.instance.setPlaybackRate).toHaveBeenCalledWith(0.75);
    expect(fake.instance.mute).toHaveBeenCalledTimes(1);
    expect(fake.instance.seekTo).toHaveBeenCalledWith(12.4, true);
    expect(fake.instance.playVideo).toHaveBeenCalledTimes(1);

    // Playing starts time polling
    fake.setTime(13.0);
    fake.triggerState(YTPlayerState.PLAYING);
    expect(onStateChange).toHaveBeenCalledWith('playing');
    expect(onTimeUpdate).toHaveBeenCalledWith(13.0);

    fake.setTime(13.5);
    vi.advanceTimersByTime(100);
    expect(onTimeUpdate).toHaveBeenCalledWith(13.5);

    // Pausing stops polling
    player.unMute();
    expect(fake.instance.unMute).toHaveBeenCalledTimes(1);
    expect(player.isMuted()).toBe(false);

    fake.triggerState(YTPlayerState.PAUSED);
    const callCountAtPause = onTimeUpdate.mock.calls.length;
    vi.advanceTimersByTime(500);
    expect(onTimeUpdate.mock.calls.length).toBe(callCountAtPause);

    // Error 150 emits embed_not_allowed
    fake.triggerError(150);
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'embed_not_allowed',
        embedBlocked: true,
      }),
    );

    // Controls, volume, rate, duration, loadVideoById, stop, and subscribe
    const subTimeUpdate = vi.fn();
    const unsub = player.subscribe({ onTimeUpdate: subTimeUpdate });

    player.setPlaybackRate(1.25);
    expect(player.getPlaybackRate()).toBe(1.25);
    expect(player.getAvailablePlaybackRates()).toEqual([0.5, 0.75, 1, 1.25, 1.5]);

    player.setVolume(65);
    expect(player.getVolume()).toBe(65);
    expect(player.getDuration()).toBe(45);

    player.loadVideoById('https://youtu.be/oHg5SJYRHA0', 4);
    expect(fake.instance.loadVideoById).toHaveBeenCalledWith('oHg5SJYRHA0', 4);
    expect(player.getCurrentTime()).toBe(4);

    player.seekTo(10);
    expect(subTimeUpdate).toHaveBeenCalledWith(10);

    unsub();
    player.stop();
    expect(fake.instance.stopVideo).toHaveBeenCalledTimes(1);
    expect(player.getState()).toBe('ended');

    player.destroy();
    expect(fake.instance.destroy).toHaveBeenCalledTimes(1);
  });

  it('loads player via custom apiLoader and reports apiLoader rejection', async () => {
    const fake = createFakeYTPlayer(0, 30);
    const fakeConstructor = vi.fn(function (target: HTMLElement | string, opts: YTPlayerOptions) {
      return fake.factory(target, opts);
    });
    const apiLoader = vi.fn(async () => ({
      Player: fakeConstructor as unknown as YTNamespace['Player'],
    }));

    const player = createYouTubePlayer('yt-box', {
      videoId: 'dQw4w9WgXcQ',
      apiLoader,
    });
    await Promise.resolve();
    expect(apiLoader).toHaveBeenCalledTimes(1);
    expect(fakeConstructor).toHaveBeenCalledTimes(1);
    fake.triggerReady();
    expect(player.isReady()).toBe(true);
    player.destroy();

    const onError = vi.fn();
    const failingPlayer = createYouTubePlayer('yt-box-2', {
      videoId: 'dQw4w9WgXcQ',
      apiLoader: async () => {
        throw new Error('Network blocked');
      },
      onError,
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'api_load_failed',
      }),
    );
    failingPlayer.destroy();
  });

  it('emits invalid_video_id error when given malformed videoId', async () => {
    const onError = vi.fn();
    const player = createYouTubePlayer('yt-container', {
      videoId: 'not-valid',
      onError,
    });

    await Promise.resolve();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'invalid_video_id',
      }),
    );
    player.destroy();
  });
});
