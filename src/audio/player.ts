import { Howl, Howler } from 'howler';

export const TTS_DEFAULT_LANG = 'en-US';
export const TTS_RATE_NORMAL = 0.85;
export const TTS_RATE_SLOW = 0.6;

export type AudioRateOption = 'normal' | 'slow' | number;
export type AudioKind = 'word' | 'sentence' | 'dialog' | 'story' | 'sfx' | 'vi';

export interface PlayOptions {
  /** 'normal' (mp3 1.0 / TTS 0.85), 'slow' (_slow.mp3 / TTS 0.6), or numeric playback rate */
  rate?: AudioRateOption;
  /** Explicit audio file path or URL (e.g. 'audio/words/pencil_case.mp3') */
  src?: string;
  /** Spoken text used by Web Speech API fallback when mp3 is unavailable */
  text?: string;
  /** BCP-47 language tag for Web Speech fallback (default: 'en-US') */
  lang?: string;
  /** Category used to resolve path from id when src is omitted (default: 'word') */
  kind?: AudioKind;
  /** Allow overlapping playback without stopping active audio (useful for SFX) */
  overlap?: boolean;
  /** Allow automatic Web Speech fallback if mp3 fails to load/play (default: true) */
  allowFallback?: boolean;
  onEnd?: () => void;
  onError?: (error: unknown) => void;
}

export interface PlayResult {
  ok: boolean;
  source: 'howler' | 'tts' | 'none';
  rate: number;
  src?: string;
  stopped?: boolean;
  error?: unknown;
}

export interface AudioState {
  /** Force Web Speech API fallback instead of requesting mp3 files */
  fallbackTTS: boolean;
  /** Whether audio context has been unlocked after first user gesture (iOS/Safari) */
  unlocked: boolean;
  /** Backend used for the most recent playback */
  lastSource: 'howler' | 'tts' | null;
}

const KIND_DIR: Record<AudioKind, string> = {
  word: 'words',
  sentence: 'sentences',
  dialog: 'dialogs',
  story: 'stories',
  sfx: 'sfx',
  vi: 'vi',
};

function readInitialFallbackFlag(): boolean {
  try {
    return import.meta.env?.VITE_AUDIO_FALLBACK_TTS === 'true';
  } catch {
    return false;
  }
}

export const audio: AudioState = {
  fallbackTTS: readInitialFallbackFlag(),
  unlocked: false,
  lastSource: null,
};

const howlCache = new Map<string, Howl>();
const failedSrcs = new Set<string>();
let activeStop: (() => void) | null = null;
let unlockPromise: Promise<boolean> | null = null;
let mutedState = false;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getBaseUrl(): string {
  try {
    const base = import.meta.env?.BASE_URL;
    if (typeof base === 'string' && base.length > 0) {
      return base.endsWith('/') ? base : `${base}/`;
    }
  } catch {
    // ignore outside Vite
  }
  return '/';
}

function normalizeAudioPath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${getBaseUrl()}${trimmed}`;
}

export function resolveTtsRate(rate: AudioRateOption = 'normal'): number {
  if (rate === 'slow') return TTS_RATE_SLOW;
  if (rate === 'normal') return TTS_RATE_NORMAL;
  if (!Number.isFinite(rate) || rate <= 0) return TTS_RATE_NORMAL;
  return clamp(rate, 0.1, 4.0);
}

export function resolveHowlerRate(rate: AudioRateOption = 'normal', src = ''): number {
  if (typeof rate === 'number') {
    if (!Number.isFinite(rate) || rate <= 0) return 1.0;
    return clamp(rate, 0.5, 4.0);
  }
  if (rate === 'slow') {
    // Dedicated *_slow.mp3 files are already recorded slowly; play them at 1.0x.
    return /_slow\.[a-z0-9]+$/i.test(src) ? 1.0 : 0.7;
  }
  return 1.0;
}

export function resolveAudioSrc(
  id: string,
  options?: Pick<PlayOptions, 'src' | 'rate' | 'kind'>,
): string {
  if (options?.src && options.src.trim().length > 0) {
    return normalizeAudioPath(options.src);
  }

  const trimmedId = id.trim();
  if (
    trimmedId.startsWith('/') ||
    trimmedId.startsWith('http://') ||
    trimmedId.startsWith('https://') ||
    trimmedId.startsWith('blob:') ||
    trimmedId.startsWith('data:') ||
    trimmedId.includes('/') ||
    /\.(mp3|wav|ogg|m4a|webm)$/i.test(trimmedId)
  ) {
    return normalizeAudioPath(trimmedId);
  }

  const kind: AudioKind = options?.kind ?? 'word';
  const dir = KIND_DIR[kind];
  const useSlowSuffix = options?.rate === 'slow' && (kind === 'word' || kind === 'sentence');
  const fileName = useSlowSuffix ? `${trimmedId}_slow.mp3` : `${trimmedId}.mp3`;
  return normalizeAudioPath(`audio/${dir}/${fileName}`);
}

export function deriveTtsText(id: string, explicitText?: string): string {
  if (explicitText && explicitText.trim().length > 0) {
    return explicitText.trim();
  }
  const baseName = id
    .trim()
    .split('/')
    .pop()
    ?.replace(/\.[a-z0-9]+$/i, '')
    .replace(/_slow$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  return baseName && baseName.length > 0 ? baseName : id.trim();
}

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis ?? null;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Unlocks Web Audio (Howler) and Web Speech on iOS/Safari after the first user tap.
 * Safe to call from S00 "Bắt đầu" button click handler or automatically on first interaction.
 */
export async function unlockAudio(): Promise<boolean> {
  if (audio.unlocked) return true;
  if (unlockPromise) return unlockPromise;

  unlockPromise = (async () => {
    try {
      const ctx = Howler.ctx as AudioContext | undefined;
      let activeCtx = ctx;

      if (!activeCtx) {
        const Ctor = getAudioContextConstructor();
        if (Ctor) {
          activeCtx = new Ctor();
        }
      }

      if (activeCtx) {
        if (activeCtx.state === 'suspended' && typeof activeCtx.resume === 'function') {
          await activeCtx.resume().catch(() => undefined);
        }
        // Playing a 1-sample silent buffer unlocks iOS Safari Web Audio output.
        if (
          typeof activeCtx.createBuffer === 'function' &&
          typeof activeCtx.createBufferSource === 'function'
        ) {
          const buffer = activeCtx.createBuffer(1, 1, 22050);
          const source = activeCtx.createBufferSource();
          source.buffer = buffer;
          source.connect(activeCtx.destination);
          source.start(0);
        }
      }

      const synth = getSpeechSynthesis();
      if (synth) {
        if (typeof synth.resume === 'function') {
          synth.resume();
        }
        if (typeof SpeechSynthesisUtterance !== 'undefined' && !synth.speaking) {
          const silentUtterance = new SpeechSynthesisUtterance('');
          silentUtterance.lang = TTS_DEFAULT_LANG;
          silentUtterance.volume = 0;
          synth.speak(silentUtterance);
        }
      }

      audio.unlocked = true;
      return true;
    } catch {
      return false;
    } finally {
      unlockPromise = null;
    }
  })();

  return unlockPromise;
}

/**
 * Attaches one-time global gesture listeners to unlock iOS/Safari audio on first tap.
 * Returns a cleanup function to remove listeners.
 */
export function setupIOSAudioUnlock(
  target: Pick<EventTarget, 'addEventListener' | 'removeEventListener'> | null = typeof window !==
  'undefined'
    ? window
    : null,
): () => void {
  if (!target || audio.unlocked) {
    return () => undefined;
  }

  const events = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'] as const;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    for (const eventName of events) {
      target.removeEventListener(eventName, handleFirstGesture, true);
    }
  };

  const handleFirstGesture = () => {
    cleanup();
    void unlockAudio();
  };

  for (const eventName of events) {
    target.addEventListener(eventName, handleFirstGesture, {
      capture: true,
      passive: true,
    });
  }

  return cleanup;
}

function stopActivePlayback(): void {
  if (activeStop) {
    const stopFn = activeStop;
    activeStop = null;
    stopFn();
  }
  const synth = getSpeechSynthesis();
  if (synth && typeof synth.cancel === 'function') {
    synth.cancel();
  }
}

function getOrCreateHowl(src: string): Howl {
  const existing = howlCache.get(src);
  if (existing) return existing;

  const created = new Howl({
    src: [src],
    preload: true,
  });
  howlCache.set(src, created);
  return created;
}

function playWithHowler(
  src: string,
  rateOption: AudioRateOption,
  overlap: boolean,
  onEnd?: () => void,
): Promise<PlayResult> {
  const rate = resolveHowlerRate(rateOption, src);

  if (failedSrcs.has(src)) {
    return Promise.resolve({
      ok: false,
      source: 'howler',
      rate,
      src,
      error: new Error(`Audio source previously failed to load: ${src}`),
    });
  }

  const howl = getOrCreateHowl(src);

  return new Promise<PlayResult>((resolve) => {
    let settled = false;
    const playback: { soundId: number | undefined } = { soundId: undefined };

    const cleanup = () => {
      howl.off('end', handleEnd);
      howl.off('stop', handleStop);
      howl.off('loaderror', handleLoadError);
      howl.off('playerror', handlePlayError);
      if (activeStop === stopCurrent) {
        activeStop = null;
      }
    };

    const finish = (result: PlayResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const handleEnd = (id: number) => {
      if (playback.soundId !== undefined && id !== playback.soundId) return;
      audio.lastSource = 'howler';
      onEnd?.();
      finish({ ok: true, source: 'howler', rate, src });
    };

    const handleStop = (id: number) => {
      if (playback.soundId !== undefined && id !== playback.soundId) return;
      finish({ ok: false, source: 'howler', rate, src, stopped: true });
    };

    const handleLoadError = (_id: number, error: unknown) => {
      failedSrcs.add(src);
      howlCache.delete(src);
      if (typeof howl.unload === 'function') {
        howl.unload();
      }
      finish({ ok: false, source: 'howler', rate, src, error });
    };

    const handlePlayError = (id: number, error: unknown) => {
      if (playback.soundId !== undefined && id !== playback.soundId) return;
      finish({ ok: false, source: 'howler', rate, src, error });
    };

    const stopCurrent = () => {
      howl.stop(playback.soundId);
      finish({ ok: false, source: 'howler', rate, src, stopped: true });
    };

    if (!overlap) {
      activeStop = stopCurrent;
    }

    howl.on('end', handleEnd);
    howl.on('stop', handleStop);
    howl.on('loaderror', handleLoadError);
    howl.on('playerror', handlePlayError);

    playback.soundId = howl.play();
    if (typeof howl.rate === 'function') {
      howl.rate(rate, playback.soundId);
    }
  });
}

function playWithSpeech(
  text: string,
  rateOption: AudioRateOption,
  lang: string,
  onEnd?: () => void,
  onError?: (error: unknown) => void,
): Promise<PlayResult> {
  const ttsRate = resolveTtsRate(rateOption);
  const synth = getSpeechSynthesis();

  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    const err = new Error('Web Speech API is not supported in this environment');
    onError?.(err);
    return Promise.resolve({
      ok: false,
      source: 'none',
      rate: ttsRate,
      error: err,
    });
  }

  return new Promise<PlayResult>((resolve) => {
    let settled = false;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = ttsRate;

    const cleanup = () => {
      utterance.onend = null;
      utterance.onerror = null;
      if (activeStop === stopCurrent) {
        activeStop = null;
      }
    };

    const finish = (result: PlayResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const stopCurrent = () => {
      synth.cancel();
      finish({ ok: false, source: 'tts', rate: ttsRate, stopped: true });
    };

    activeStop = stopCurrent;

    utterance.onend = () => {
      audio.lastSource = 'tts';
      onEnd?.();
      finish({ ok: true, source: 'tts', rate: ttsRate });
    };

    utterance.onerror = (event) => {
      const error = event instanceof Error ? event : (event ?? new Error('Speech synthesis error'));
      onError?.(error);
      finish({ ok: false, source: 'tts', rate: ttsRate, error });
    };

    if (typeof synth.cancel === 'function') {
      synth.cancel();
    }
    if (typeof synth.resume === 'function') {
      synth.resume();
    }
    synth.speak(utterance);
  });
}

export const player = {
  /**
   * Plays audio for an id/path via Howler mp3, falling back to Web Speech API (en-US, 0.85 / slow 0.6)
   * when mp3 is missing or `audio.fallbackTTS` is enabled.
   */
  async play(id: string, options: PlayOptions = {}): Promise<PlayResult> {
    const {
      rate = 'normal',
      text,
      lang = TTS_DEFAULT_LANG,
      kind,
      overlap = false,
      allowFallback = kind !== 'sfx',
      onEnd,
      onError,
    } = options;

    if (!audio.unlocked) {
      void unlockAudio();
    }

    if (!overlap) {
      stopActivePlayback();
    }

    const spokenText = deriveTtsText(id, text);

    if (audio.fallbackTTS) {
      return playWithSpeech(spokenText, rate, lang, onEnd, onError);
    }

    const src = resolveAudioSrc(id, options);
    const howlerResult = await playWithHowler(src, rate, overlap, onEnd);

    if (howlerResult.ok || howlerResult.stopped) {
      return howlerResult;
    }

    if (!allowFallback) {
      onError?.(howlerResult.error);
      return howlerResult;
    }

    return playWithSpeech(spokenText, rate, lang, onEnd, onError);
  },

  stop(): void {
    stopActivePlayback();
    Howler.stop();
  },

  preload(idsOrSrcs: string[], kind: AudioKind = 'word'): void {
    if (audio.fallbackTTS) return;
    for (const item of idsOrSrcs) {
      const src = resolveAudioSrc(item, { kind });
      if (!failedSrcs.has(src)) {
        getOrCreateHowl(src);
      }
    }
  },

  setMuted(muted: boolean): void {
    mutedState = muted;
    Howler.mute(muted);
  },

  isMuted(): boolean {
    return mutedState;
  },

  setVolume(volume: number): void {
    Howler.volume(clamp(volume, 0, 1));
  },

  setFallbackTTS(enabled: boolean): void {
    audio.fallbackTTS = enabled;
  },

  isFallbackTTS(): boolean {
    return audio.fallbackTTS;
  },

  unlock: unlockAudio,

  isUnlocked(): boolean {
    return audio.unlocked;
  },

  clearCache(): void {
    stopActivePlayback();
    for (const howl of howlCache.values()) {
      if (typeof howl.unload === 'function') {
        howl.unload();
      }
    }
    howlCache.clear();
    failedSrcs.clear();
  },
};
