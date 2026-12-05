import type {
  VideoPlaybackState,
  VideoPlayerAdapter,
  VideoPlayerEvents,
  YouTubeErrorCode,
  YouTubePlayerError,
} from './types';

export const YOUTUBE_NOCOOKIE_HOST = 'https://www.youtube-nocookie.com';
export const YOUTUBE_WATCH_BASE_URL = 'https://www.youtube.com/watch';
export const YOUTUBE_IFRAME_API_URL = 'https://www.youtube.com/iframe_api';
export const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
export const DEFAULT_POLL_INTERVAL_MS = 100;
export const DEFAULT_API_TIMEOUT_MS = 10_000;

export const YTPlayerState = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

export interface YTPlayerVars {
  autoplay?: 0 | 1;
  cc_load_policy?: 0 | 1;
  controls?: 0 | 1;
  disablekb?: 0 | 1;
  enablejsapi?: 0 | 1;
  end?: number;
  fs?: 0 | 1;
  hl?: string;
  iv_load_policy?: 1 | 3;
  loop?: 0 | 1;
  modestbranding?: 0 | 1;
  origin?: string;
  playsinline?: 0 | 1;
  rel?: 0 | 1;
  start?: number;
}

export interface YTPlayerEvent<TData = unknown> {
  target: YTPlayerInstance;
  data: TData;
}

export interface YTPlayerOptions {
  host?: string;
  width?: number | string;
  height?: number | string;
  videoId?: string;
  playerVars?: YTPlayerVars;
  events?: {
    onReady?: (event: YTPlayerEvent<void>) => void;
    onStateChange?: (event: YTPlayerEvent<number>) => void;
    onError?: (event: YTPlayerEvent<number>) => void;
    onPlaybackRateChange?: (event: YTPlayerEvent<number>) => void;
  };
}

export interface YTPlayerInstance {
  loadVideoById(videoId: string, startSeconds?: number): void;
  cueVideoById?(videoId: string, startSeconds?: number): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead?: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  setPlaybackRate(suggestedRate: number): void;
  getPlaybackRate(): number;
  getAvailablePlaybackRates(): number[];
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  setVolume(volume: number): void;
  getVolume(): number;
  getPlayerState(): number;
  destroy(): void;
}

export interface YTNamespace {
  Player: new (elementOrId: HTMLElement | string, options: YTPlayerOptions) => YTPlayerInstance;
  PlayerState?: typeof YTPlayerState;
}

interface YTGlobalWindow extends Window {
  YT?: YTNamespace;
  onYouTubeIframeAPIReady?: () => void;
}

export interface LoadYouTubeApiOptions {
  timeoutMs?: number;
  win?: YTGlobalWindow;
  doc?: Document;
}

export interface EmbedUrlOptions {
  autoplay?: boolean;
  controls?: boolean;
  startSeconds?: number;
  playsInline?: boolean;
  enableJsApi?: boolean;
  origin?: string;
  hl?: string;
}

export interface CreateYouTubePlayerOptions {
  videoId: string;
  startSeconds?: number;
  playbackRate?: number;
  muted?: boolean;
  volume?: number;
  autoplay?: boolean;
  controls?: 0 | 1;
  width?: number | string;
  height?: number | string;
  hl?: string;
  pollIntervalMs?: number;
  onReady?: () => void;
  onStateChange?: (state: VideoPlaybackState) => void;
  onError?: (error: YouTubePlayerError) => void;
  onTimeUpdate?: (currentTimeSec: number) => void;
  apiLoader?: () => Promise<YTNamespace>;
  playerFactory?: (elementOrId: HTMLElement | string, options: YTPlayerOptions) => YTPlayerInstance;
}

const ERROR_MESSAGES_VI: Record<YouTubeErrorCode, string> = {
  invalid_video_id: 'Mã video YouTube chưa đúng định dạng.',
  invalid_param: 'Video chưa thể phát do thông số không hợp lệ.',
  html5_error: 'Trình phát video đang gặp trục trặc. Bé thử tải lại nhé.',
  not_found: 'Video này không còn tồn tại hoặc đang ở chế độ riêng tư.',
  embed_not_allowed: 'Video này chưa cho phép nhúng. Bé hoặc ba mẹ có thể mở trên YouTube.',
  api_load_failed: 'Không tải được trình phát YouTube. Cần kết nối mạng để xem video.',
  offline: 'Cần mạng để xem video.',
  unknown: 'Không thể phát video lúc này.',
};

function createYouTubeError(
  code: YouTubeErrorCode,
  message: string,
  rawCode?: number,
  cause?: unknown,
): YouTubePlayerError {
  return {
    code,
    rawCode,
    embedBlocked: code === 'embed_not_allowed',
    notFound: code === 'not_found',
    message,
    messageVi: ERROR_MESSAGES_VI[code],
    cause,
  };
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * Extracts and validates an 11-character YouTube video ID from a raw ID or YouTube URL.
 * Returns null if the input is invalid or not a recognized YouTube URL.
 */
export function extractYouTubeId(input: string | null | undefined): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsedUrl.hostname.replace(/^www\./i, '').toLowerCase();
  if (host === 'youtu.be') {
    const candidate = parsedUrl.pathname.split('/').filter(Boolean)[0] ?? '';
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  }

  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    const vParam = parsedUrl.searchParams.get('v');
    if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
      return vParam;
    }

    const segments = parsedUrl.pathname.split('/').filter(Boolean);
    if (
      segments.length >= 2 &&
      (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
    ) {
      const candidate = segments[1] ?? '';
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }
  }

  return null;
}

/**
 * Builds a privacy-enhanced youtube-nocookie.com embed URL with rel=0 enforced.
 */
export function buildNoCookieEmbedUrl(
  videoIdOrUrl: string,
  options: EmbedUrlOptions = {},
): string | null {
  const id = extractYouTubeId(videoIdOrUrl);
  if (!id) return null;

  const params = new URLSearchParams();
  // D-009: enforce rel=0 (no cross-channel recommendations) and inline mobile playback.
  params.set('rel', '0');
  params.set('playsinline', options.playsInline === false ? '0' : '1');
  params.set('modestbranding', '1');
  params.set('iv_load_policy', '3');

  if (options.enableJsApi !== false) {
    params.set('enablejsapi', '1');
  }
  if (options.autoplay) {
    params.set('autoplay', '1');
  }
  if (options.controls === false) {
    params.set('controls', '0');
  }
  if (
    typeof options.startSeconds === 'number' &&
    Number.isFinite(options.startSeconds) &&
    options.startSeconds > 0
  ) {
    params.set('start', String(Math.floor(options.startSeconds)));
  }
  if (options.origin && /^https?:\/\//i.test(options.origin)) {
    params.set('origin', options.origin);
  }
  if (options.hl) {
    params.set('hl', options.hl);
  }

  return `${YOUTUBE_NOCOOKIE_HOST}/embed/${id}?${params.toString()}`;
}

export function buildYouTubeWatchUrl(videoIdOrUrl: string): string | null {
  const id = extractYouTubeId(videoIdOrUrl);
  if (!id) return null;
  return `${YOUTUBE_WATCH_BASE_URL}?v=${id}`;
}

export function mapYouTubeError(rawCode: number, cause?: unknown): YouTubePlayerError {
  switch (rawCode) {
    case 2:
      return createYouTubeError('invalid_param', 'Invalid YouTube video parameter (2)', 2, cause);
    case 5:
      return createYouTubeError('html5_error', 'YouTube HTML5 player error (5)', 5, cause);
    case 100:
      return createYouTubeError(
        'not_found',
        'YouTube video not found or private (100)',
        100,
        cause,
      );
    case 101:
    case 150:
      return createYouTubeError(
        'embed_not_allowed',
        `YouTube video embedding disabled by owner (${rawCode})`,
        rawCode,
        cause,
      );
    default:
      return createYouTubeError('unknown', `YouTube player error (${rawCode})`, rawCode, cause);
  }
}

export function isEmbeddableError(error: YouTubePlayerError | null | undefined): boolean {
  return Boolean(error && error.embedBlocked);
}

export function mapYTPlayerState(stateCode: number): VideoPlaybackState {
  switch (stateCode) {
    case YTPlayerState.ENDED:
      return 'ended';
    case YTPlayerState.PLAYING:
      return 'playing';
    case YTPlayerState.PAUSED:
      return 'paused';
    case YTPlayerState.BUFFERING:
      return 'buffering';
    case YTPlayerState.CUED:
      return 'cued';
    case YTPlayerState.UNSTARTED:
    default:
      return 'unstarted';
  }
}

function resolveOrigin(win?: Window): string | undefined {
  const targetWin = win ?? (typeof window !== 'undefined' ? window : undefined);
  const origin = targetWin?.location?.origin;
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin;
  }
  return undefined;
}

/**
 * Builds YT.PlayerOptions strictly enforcing youtube-nocookie.com and rel=0 (D-009).
 */
export function buildYouTubePlayerOptions(
  config: Pick<
    CreateYouTubePlayerOptions,
    'videoId' | 'startSeconds' | 'autoplay' | 'controls' | 'width' | 'height' | 'hl'
  > & {
    events?: YTPlayerOptions['events'];
    origin?: string;
  },
): YTPlayerOptions {
  const normalizedId = extractYouTubeId(config.videoId);
  if (!normalizedId) {
    throw createYouTubeError('invalid_video_id', `Invalid YouTube video ID: "${config.videoId}"`);
  }

  const origin = config.origin ?? resolveOrigin();
  const playerVars: YTPlayerVars = {
    rel: 0,
    enablejsapi: 1,
    playsinline: 1,
    modestbranding: 1,
    iv_load_policy: 3,
    controls: config.controls ?? 1,
    autoplay: config.autoplay ? 1 : 0,
  };

  if (
    typeof config.startSeconds === 'number' &&
    Number.isFinite(config.startSeconds) &&
    config.startSeconds > 0
  ) {
    playerVars.start = Math.floor(config.startSeconds);
  }

  if (origin && /^https?:\/\//i.test(origin)) {
    playerVars.origin = origin;
  }

  if (config.hl) {
    playerVars.hl = config.hl;
  }

  return {
    host: YOUTUBE_NOCOOKIE_HOST,
    width: config.width,
    height: config.height,
    videoId: normalizedId,
    playerVars,
    events: config.events,
  };
}

let cachedApiPromise: Promise<YTNamespace> | null = null;

export function resetYouTubeIFrameApiCache(): void {
  cachedApiPromise = null;
}

/**
 * Loads the YouTube IFrame Player API script lazily and caches the promise.
 * Rejects cleanly with a structured YouTubePlayerError if offline, script fails, or times out.
 */
export function loadYouTubeIFrameApi(options: LoadYouTubeApiOptions = {}): Promise<YTNamespace> {
  const win =
    options.win ?? (typeof window !== 'undefined' ? (window as YTGlobalWindow) : undefined);
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined);

  if (!win || !doc) {
    return Promise.reject(
      createYouTubeError('api_load_failed', 'Window/Document is not available to load YouTube API'),
    );
  }

  if (win.YT?.Player) {
    return Promise.resolve(win.YT);
  }

  if (isOffline()) {
    return Promise.reject(
      createYouTubeError('offline', 'Cannot load YouTube IFrame API while offline'),
    );
  }

  if (cachedApiPromise) {
    return cachedApiPromise;
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;

  cachedApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    let settled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const previousReady = win.onYouTubeIframeAPIReady;

    const cleanup = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (win.onYouTubeIframeAPIReady === handleReady) {
        win.onYouTubeIframeAPIReady = previousReady;
      }
    };

    const fail = (error: YouTubePlayerError) => {
      if (settled) return;
      settled = true;
      cleanup();
      cachedApiPromise = null;
      reject(error);
    };

    const handleReady = () => {
      if (typeof previousReady === 'function') {
        try {
          previousReady();
        } catch {
          // ignore error from pre-existing callback
        }
      }
      if (settled) return;
      if (win.YT?.Player) {
        settled = true;
        cleanup();
        resolve(win.YT);
      } else {
        fail(
          createYouTubeError(
            'api_load_failed',
            'onYouTubeIframeAPIReady fired without window.YT.Player',
          ),
        );
      }
    };

    win.onYouTubeIframeAPIReady = handleReady;

    timerId = setTimeout(() => {
      fail(
        createYouTubeError(
          'api_load_failed',
          `Timed out waiting for YouTube IFrame API after ${timeoutMs}ms`,
        ),
      );
    }, timeoutMs);

    const existingScript = doc.querySelector<HTMLScriptElement>(
      `script[src="${YOUTUBE_IFRAME_API_URL}"]`,
    );

    if (existingScript) {
      existingScript.addEventListener(
        'error',
        (ev) => {
          fail(
            createYouTubeError(
              'api_load_failed',
              'YouTube IFrame API script failed to load',
              undefined,
              ev,
            ),
          );
        },
        { once: true },
      );
      return;
    }

    const script = doc.createElement('script');
    script.src = YOUTUBE_IFRAME_API_URL;
    script.async = true;
    script.onerror = (ev) => {
      fail(
        createYouTubeError(
          isOffline() ? 'offline' : 'api_load_failed',
          'Failed to load YouTube IFrame API script',
          undefined,
          ev,
        ),
      );
    };

    const parent = doc.head ?? doc.body ?? doc.documentElement;
    if (!parent) {
      fail(createYouTubeError('api_load_failed', 'Document has no root element for script tag'));
      return;
    }
    parent.appendChild(script);
  });

  return cachedApiPromise;
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 100;
  return Math.min(100, Math.max(0, Math.round(volume)));
}

/**
 * Creates a YouTube player wrapper implementing VideoPlayerAdapter.
 * Enforces youtube-nocookie.com host and rel=0, queues commands before ready,
 * and polls currentTime during playback for segment synchronization.
 */
export function createYouTubePlayer(
  target: HTMLElement | string,
  options: CreateYouTubePlayerOptions,
): VideoPlayerAdapter {
  const subscribers = new Set<VideoPlayerEvents>();
  if (options.onReady || options.onStateChange || options.onError || options.onTimeUpdate) {
    subscribers.add({
      onReady: options.onReady,
      onStateChange: options.onStateChange,
      onError: options.onError,
      onTimeUpdate: options.onTimeUpdate,
    });
  }

  let ytPlayer: YTPlayerInstance | null = null;
  let destroyed = false;
  let ready = false;
  let playbackState: VideoPlaybackState = 'unstarted';
  let currentRate = options.playbackRate ?? 1;
  let muted = options.muted ?? false;
  let volume = clampVolume(options.volume ?? 100);
  let lastKnownTimeSec = options.startSeconds ?? 0;
  let pollTimer: ReturnType<typeof setInterval> | null = null;

  let pendingLoad: { videoId: string; startSeconds?: number } | null = null;
  let pendingSeekSeconds: number | null = null;
  let pendingAction: 'play' | 'pause' | 'stop' | null = null;

  const pollIntervalMs = Math.max(20, options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS);

  const emitReady = () => {
    for (const sub of subscribers) {
      sub.onReady?.();
    }
  };

  const emitStateChange = (state: VideoPlaybackState) => {
    for (const sub of subscribers) {
      sub.onStateChange?.(state);
    }
  };

  const emitError = (error: YouTubePlayerError) => {
    for (const sub of subscribers) {
      sub.onError?.(error);
    }
  };

  const emitTimeUpdate = (timeSec: number) => {
    for (const sub of subscribers) {
      sub.onTimeUpdate?.(timeSec);
    }
  };

  const stopPolling = () => {
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  const pollOnce = () => {
    if (destroyed || !ready || !ytPlayer) return;
    try {
      const current = ytPlayer.getCurrentTime();
      if (typeof current === 'number' && Number.isFinite(current)) {
        lastKnownTimeSec = current;
        emitTimeUpdate(current);
      }
    } catch {
      // ignore transient player read errors
    }
  };

  const startPolling = () => {
    stopPolling();
    pollTimer = setInterval(pollOnce, pollIntervalMs);
  };

  const flushPendingCommands = () => {
    if (!ytPlayer || !ready || destroyed) return;

    if (pendingLoad) {
      const { videoId, startSeconds } = pendingLoad;
      pendingLoad = null;
      ytPlayer.loadVideoById(videoId, startSeconds);
    }

    if (typeof currentRate === 'number' && Number.isFinite(currentRate)) {
      ytPlayer.setPlaybackRate(currentRate);
    }

    ytPlayer.setVolume(volume);
    if (muted) {
      ytPlayer.mute();
    } else {
      ytPlayer.unMute();
    }

    if (pendingSeekSeconds !== null) {
      const seekSec = pendingSeekSeconds;
      pendingSeekSeconds = null;
      lastKnownTimeSec = seekSec;
      ytPlayer.seekTo(seekSec, true);
    }

    if (pendingAction === 'play') {
      pendingAction = null;
      ytPlayer.playVideo();
    } else if (pendingAction === 'pause') {
      pendingAction = null;
      ytPlayer.pauseVideo();
    } else if (pendingAction === 'stop') {
      pendingAction = null;
      ytPlayer.stopVideo();
    }
  };

  let builtOptions: YTPlayerOptions;
  try {
    builtOptions = buildYouTubePlayerOptions({
      videoId: options.videoId,
      startSeconds: options.startSeconds,
      autoplay: options.autoplay,
      controls: options.controls,
      width: options.width,
      height: options.height,
      hl: options.hl,
      events: {
        onReady: () => {
          if (destroyed) return;
          ready = true;
          flushPendingCommands();
          emitReady();
        },
        onStateChange: (event) => {
          if (destroyed) return;
          const nextState = mapYTPlayerState(event.data);
          playbackState = nextState;
          if (nextState === 'playing') {
            startPolling();
            pollOnce();
          } else {
            stopPolling();
            if (nextState === 'paused' || nextState === 'ended') {
              pollOnce();
            }
          }
          emitStateChange(nextState);
        },
        onError: (event) => {
          if (destroyed) return;
          stopPolling();
          emitError(mapYouTubeError(event.data, event));
        },
      },
    });
  } catch (error) {
    const mapped =
      typeof error === 'object' && error !== null && 'code' in error && 'embedBlocked' in error
        ? (error as YouTubePlayerError)
        : createYouTubeError('invalid_video_id', 'Invalid YouTube video ID', undefined, error);
    queueMicrotask(() => {
      if (!destroyed) {
        emitError(mapped);
      }
    });
    builtOptions = {
      host: YOUTUBE_NOCOOKIE_HOST,
      playerVars: { rel: 0 },
    };
  }

  const init = async () => {
    if (destroyed || !builtOptions.videoId) return;

    try {
      if (options.playerFactory) {
        ytPlayer = options.playerFactory(target, builtOptions);
        return;
      }

      const loader = options.apiLoader ?? (() => loadYouTubeIFrameApi());
      const yt = await loader();
      if (destroyed) return;
      ytPlayer = new yt.Player(target, builtOptions);
    } catch (error) {
      if (destroyed) return;
      const mapped =
        typeof error === 'object' && error !== null && 'code' in error && 'embedBlocked' in error
          ? (error as YouTubePlayerError)
          : createYouTubeError(
              isOffline() ? 'offline' : 'api_load_failed',
              error instanceof Error ? error.message : 'Failed to initialize YouTube player',
              undefined,
              error,
            );
      emitError(mapped);
    }
  };

  void init();

  return {
    loadVideoById(videoId: string, startSeconds?: number): void {
      if (destroyed) return;
      const normalized = extractYouTubeId(videoId);
      if (!normalized) {
        emitError(createYouTubeError('invalid_video_id', `Invalid YouTube video ID: "${videoId}"`));
        return;
      }
      lastKnownTimeSec = startSeconds ?? 0;
      if (ready && ytPlayer) {
        ytPlayer.loadVideoById(normalized, startSeconds);
      } else {
        pendingLoad = { videoId: normalized, startSeconds };
      }
    },

    play(): void {
      if (destroyed) return;
      if (ready && ytPlayer) {
        ytPlayer.playVideo();
      } else {
        pendingAction = 'play';
      }
    },

    pause(): void {
      if (destroyed) return;
      if (ready && ytPlayer) {
        ytPlayer.pauseVideo();
      } else {
        pendingAction = 'pause';
      }
    },

    stop(): void {
      if (destroyed) return;
      stopPolling();
      if (ready && ytPlayer) {
        ytPlayer.stopVideo();
      } else {
        pendingAction = 'stop';
      }
    },

    seekTo(seconds: number, allowSeekAhead = true): void {
      if (destroyed) return;
      const safeSec = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
      lastKnownTimeSec = safeSec;
      if (ready && ytPlayer) {
        ytPlayer.seekTo(safeSec, allowSeekAhead);
        emitTimeUpdate(safeSec);
      } else {
        pendingSeekSeconds = safeSec;
      }
    },

    getCurrentTime(): number {
      if (ready && ytPlayer) {
        try {
          const current = ytPlayer.getCurrentTime();
          if (typeof current === 'number' && Number.isFinite(current)) {
            lastKnownTimeSec = current;
            return current;
          }
        } catch {
          // fallback to lastKnownTimeSec
        }
      }
      return lastKnownTimeSec;
    },

    getDuration(): number {
      if (ready && ytPlayer) {
        try {
          const duration = ytPlayer.getDuration();
          return typeof duration === 'number' && Number.isFinite(duration) ? duration : 0;
        } catch {
          return 0;
        }
      }
      return 0;
    },

    setPlaybackRate(rate: number): void {
      if (destroyed || !Number.isFinite(rate) || rate <= 0) return;
      currentRate = rate;
      if (ready && ytPlayer) {
        ytPlayer.setPlaybackRate(rate);
      }
    },

    getPlaybackRate(): number {
      if (ready && ytPlayer && typeof ytPlayer.getPlaybackRate === 'function') {
        try {
          const rate = ytPlayer.getPlaybackRate();
          if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
            return rate;
          }
        } catch {
          // fallback to currentRate
        }
      }
      return currentRate;
    },

    getAvailablePlaybackRates(): number[] {
      if (ready && ytPlayer && typeof ytPlayer.getAvailablePlaybackRates === 'function') {
        try {
          return ytPlayer.getAvailablePlaybackRates();
        } catch {
          return [0.5, 0.75, 1, 1.25, 1.5];
        }
      }
      return [0.5, 0.75, 1, 1.25, 1.5];
    },

    mute(): void {
      if (destroyed) return;
      muted = true;
      if (ready && ytPlayer) {
        ytPlayer.mute();
      }
    },

    unMute(): void {
      if (destroyed) return;
      muted = false;
      if (ready && ytPlayer) {
        ytPlayer.unMute();
      }
    },

    isMuted(): boolean {
      if (ready && ytPlayer && typeof ytPlayer.isMuted === 'function') {
        try {
          return ytPlayer.isMuted();
        } catch {
          return muted;
        }
      }
      return muted;
    },

    setVolume(nextVolume: number): void {
      if (destroyed) return;
      volume = clampVolume(nextVolume);
      if (ready && ytPlayer) {
        ytPlayer.setVolume(volume);
      }
    },

    getVolume(): number {
      if (ready && ytPlayer && typeof ytPlayer.getVolume === 'function') {
        try {
          return ytPlayer.getVolume();
        } catch {
          return volume;
        }
      }
      return volume;
    },

    getState(): VideoPlaybackState {
      if (ready && ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
        try {
          return mapYTPlayerState(ytPlayer.getPlayerState());
        } catch {
          return playbackState;
        }
      }
      return playbackState;
    },

    isReady(): boolean {
      return ready;
    },

    subscribe(events: VideoPlayerEvents): () => void {
      subscribers.add(events);
      return () => {
        subscribers.delete(events);
      };
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      ready = false;
      stopPolling();
      subscribers.clear();
      if (ytPlayer) {
        try {
          ytPlayer.destroy();
        } catch {
          // ignore destroy errors
        }
        ytPlayer = null;
      }
    },
  };
}
