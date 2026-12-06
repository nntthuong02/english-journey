import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type HowlListener = (...args: unknown[]) => void;

interface MockHowlInstance {
  src: string[];
  rateCalls: Array<{ rate: number; id?: number }>;
  stoppedIds: Array<number | undefined>;
  unloaded: boolean;
  listeners: Map<string, Set<HowlListener>>;
  play: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  rate: ReturnType<typeof vi.fn>;
  unload: ReturnType<typeof vi.fn>;
  on: (event: string, cb: HowlListener) => MockHowlInstance;
  off: (event: string, cb?: HowlListener) => MockHowlInstance;
  emit: (event: string, ...args: unknown[]) => void;
}

const howlMocks = vi.hoisted(() => {
  const instances: MockHowlInstance[] = [];
  let nextSoundId = 1;
  let behavior: 'end' | 'loaderror' | 'playerror' | 'manual' = 'end';

  const MockHowl = vi.fn().mockImplementation(function (
    this: MockHowlInstance,
    options: { src: string[] },
  ) {
    const listeners = new Map<string, Set<HowlListener>>();
    const instance: MockHowlInstance = {
      src: options.src,
      rateCalls: [],
      stoppedIds: [],
      unloaded: false,
      listeners,
      on(event: string, cb: HowlListener) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(cb);
        return instance;
      },
      off(event: string, cb?: HowlListener) {
        if (!cb) {
          listeners.delete(event);
        } else {
          listeners.get(event)?.delete(cb);
        }
        return instance;
      },
      emit(event: string, ...args: unknown[]) {
        for (const cb of [...(listeners.get(event) ?? [])]) {
          cb(...args);
        }
      },
      play: vi.fn(() => {
        const id = nextSoundId++;
        if (behavior === 'end') {
          queueMicrotask(() => instance.emit('end', id));
        } else if (behavior === 'loaderror') {
          queueMicrotask(() => instance.emit('loaderror', id, new Error('404 Not Found')));
        } else if (behavior === 'playerror') {
          queueMicrotask(() => instance.emit('playerror', id, new Error('Decode failed')));
        }
        return id;
      }),
      stop: vi.fn((id?: number) => {
        instance.stoppedIds.push(id);
        instance.emit('stop', id ?? 0);
        return instance;
      }),
      rate: vi.fn((rate: number, id?: number) => {
        instance.rateCalls.push({ rate, id });
        return instance;
      }),
      unload: vi.fn(() => {
        instance.unloaded = true;
        return null;
      }),
    };
    instances.push(instance);
    return instance;
  });

  const mockCtx = {
    state: 'suspended' as AudioContextState,
    destination: {} as AudioDestinationNode,
    resume: vi.fn(async () => {
      mockCtx.state = 'running';
    }),
    createBuffer: vi.fn(() => ({}) as AudioBuffer),
    createBufferSource: vi.fn(() => ({
      buffer: null as AudioBuffer | null,
      connect: vi.fn(),
      start: vi.fn(),
    })),
  };

  const MockHowler = {
    ctx: mockCtx,
    mute: vi.fn(),
    stop: vi.fn(),
    volume: vi.fn(() => 1),
  };

  return {
    instances,
    MockHowl,
    MockHowler,
    mockCtx,
    setBehavior: (next: 'end' | 'loaderror' | 'playerror' | 'manual') => {
      behavior = next;
    },
    reset: () => {
      instances.length = 0;
      nextSoundId = 1;
      behavior = 'end';
      MockHowl.mockClear();
      MockHowler.mute.mockClear();
      MockHowler.stop.mockClear();
      MockHowler.volume.mockClear();
      mockCtx.state = 'suspended';
      mockCtx.resume.mockClear();
      mockCtx.createBuffer.mockClear();
      mockCtx.createBufferSource.mockClear();
    },
  };
});

vi.mock('howler', () => ({
  Howl: howlMocks.MockHowl,
  Howler: howlMocks.MockHowler,
}));

import {
  TTS_DEFAULT_LANG,
  TTS_RATE_NORMAL,
  TTS_RATE_SLOW,
  audio,
  deriveTtsText,
  player,
  resolveAudioSrc,
  resolveHowlerRate,
  resolveTtsRate,
  setupIOSAudioUnlock,
  unlockAudio,
} from './player';

interface MockUtterance {
  text: string;
  lang: string;
  rate: number;
  volume: number;
  onend: (() => void) | null;
  onerror: ((event: unknown) => void) | null;
}

describe('audio/player', () => {
  let spokenUtterances: MockUtterance[];
  let mockSynth: {
    speaking: boolean;
    speak: ReturnType<typeof vi.fn>;
    cancel: ReturnType<typeof vi.fn>;
    resume: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    howlMocks.reset();
    audio.fallbackTTS = false;
    audio.unlocked = false;
    audio.lastSource = null;
    player.clearCache();

    spokenUtterances = [];
    mockSynth = {
      speaking: false,
      speak: vi.fn((utterance: MockUtterance) => {
        spokenUtterances.push(utterance);
        if (utterance.text !== '') {
          queueMicrotask(() => {
            utterance.onend?.();
          });
        }
      }),
      cancel: vi.fn(),
      resume: vi.fn(),
    };

    class MockSpeechSynthesisUtterance implements MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      volume = 1;
      onend: (() => void) | null = null;
      onerror: ((event: unknown) => void) | null = null;

      constructor(text = '') {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      value: mockSynth,
      configurable: true,
      writable: true,
    });
    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);
  });

  afterEach(() => {
    player.clearCache();
    vi.unstubAllGlobals();
  });

  it('resolves audio paths, rates, and fallback text cleanly', () => {
    expect(resolveAudioSrc('pencil_case')).toBe('/audio/words/pencil_case.mp3');
    expect(resolveAudioSrc('pencil_case', { rate: 'slow' })).toBe(
      '/audio/words/pencil_case_slow.mp3',
    );
    expect(resolveAudioSrc('s_cat_1', { kind: 'sentence' })).toBe('/audio/sentences/s_cat_1.mp3');
    expect(resolveAudioSrc('d1', { src: 'audio/dialogs/d1_l1.mp3' })).toBe(
      '/audio/dialogs/d1_l1.mp3',
    );

    expect(resolveTtsRate('normal')).toBe(TTS_RATE_NORMAL);
    expect(resolveTtsRate('slow')).toBe(TTS_RATE_SLOW);
    expect(resolveHowlerRate('slow', '/audio/words/cat_slow.mp3')).toBe(1.0);
    expect(resolveHowlerRate('slow', '/audio/dialogs/d1.mp3')).toBe(0.5);
    expect(deriveTtsText('audio/words/pencil_case_slow.mp3')).toBe('pencil case');
  });

  it('plays mp3 with Howler and reports source howler', async () => {
    const onEnd = vi.fn();
    const result = await player.play('pencil_case', { onEnd });

    expect(result).toEqual({
      ok: true,
      source: 'howler',
      rate: 1,
      src: '/audio/words/pencil_case.mp3',
    });
    expect(howlMocks.MockHowl).toHaveBeenCalledTimes(1);
    expect(howlMocks.instances[0].src).toEqual(['/audio/words/pencil_case.mp3']);
    expect(howlMocks.instances[0].rateCalls).toEqual([{ rate: 1, id: 1 }]);
    expect(audio.lastSource).toBe('howler');
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('uses Web Speech API directly when audio.fallbackTTS is true (normal 0.85 / slow 0.5)', async () => {
    audio.fallbackTTS = true;
    audio.unlocked = true;

    const normalRes = await player.play('pencil_case', { text: 'pencil case', rate: 'normal' });
    expect(normalRes).toEqual({ ok: true, source: 'tts', rate: 0.85 });
    expect(howlMocks.MockHowl).not.toHaveBeenCalled();
    expect(spokenUtterances[0].lang).toBe(TTS_DEFAULT_LANG);
    expect(spokenUtterances[0].rate).toBe(0.85);
    expect(spokenUtterances[0].text).toBe('pencil case');

    const slowRes = await player.play('pencil_case', { rate: 'slow' });
    expect(slowRes).toEqual({ ok: true, source: 'tts', rate: 0.5 });
    expect(spokenUtterances[1].lang).toBe('en-US');
    expect(spokenUtterances[1].rate).toBe(0.5);
    expect(spokenUtterances[1].text).toBe('pencil case');
    expect(audio.lastSource).toBe('tts');
  });

  it('falls back to Web Speech API when mp3 fails to load and caches failed src', async () => {
    audio.unlocked = true;
    howlMocks.setBehavior('loaderror');

    const first = await player.play('cat', { text: 'cat', rate: 'slow' });
    expect(first).toEqual({ ok: true, source: 'tts', rate: 0.5 });
    expect(howlMocks.MockHowl).toHaveBeenCalledTimes(1);
    expect(howlMocks.instances[0].unloaded).toBe(true);
    expect(spokenUtterances[0].rate).toBe(0.5);

    // Second play of the same missing slow file skips creating another failing Howl
    const second = await player.play('cat', { text: 'cat', rate: 'slow' });
    expect(second).toEqual({ ok: true, source: 'tts', rate: 0.5 });
    expect(howlMocks.MockHowl).toHaveBeenCalledTimes(1);
  });

  it('does not speak SFX id aloud when sfx mp3 fails without explicit fallback', async () => {
    audio.unlocked = true;
    howlMocks.setBehavior('loaderror');
    const onError = vi.fn();

    const res = await player.play('correct', { kind: 'sfx', onError });
    expect(res.ok).toBe(false);
    expect(res.source).toBe('howler');
    expect(spokenUtterances).toHaveLength(0);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('stops previous audio when playing a new one, and handles mute/volume', async () => {
    audio.unlocked = true;
    howlMocks.setBehavior('manual');

    const firstPromise = player.play('apple');
    const secondPromise = player.play('banana');
    howlMocks.instances[1].emit('end', 2);

    const [firstResult, secondResult] = await Promise.all([firstPromise, secondPromise]);
    expect(firstResult.stopped).toBe(true);
    expect(secondResult.ok).toBe(true);

    player.setMuted(true);
    expect(player.isMuted()).toBe(true);
    expect(howlMocks.MockHowler.mute).toHaveBeenCalledWith(true);

    player.setVolume(0.5);
    expect(howlMocks.MockHowler.volume).toHaveBeenCalledWith(0.5);
  });

  it('returns clean failure when Web Speech API is unavailable', async () => {
    audio.unlocked = true;
    audio.fallbackTTS = true;
    Reflect.deleteProperty(window, 'speechSynthesis');
    const onError = vi.fn();

    const result = await player.play('hello', { onError });
    expect(result.ok).toBe(false);
    expect(result.source).toBe('none');
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('unlocks iOS audio explicitly and via first-touch listener', async () => {
    const ok = await unlockAudio();
    expect(ok).toBe(true);
    expect(audio.unlocked).toBe(true);
    expect(howlMocks.mockCtx.resume).toHaveBeenCalledTimes(1);
    expect(howlMocks.mockCtx.createBuffer).toHaveBeenCalledWith(1, 1, 22050);
    expect(mockSynth.resume).toHaveBeenCalledTimes(1);

    // Reset and verify setupIOSAudioUnlock unlocks on first touchstart and removes listeners
    audio.unlocked = false;
    howlMocks.mockCtx.state = 'suspended';
    howlMocks.mockCtx.resume.mockClear();

    const cleanup = setupIOSAudioUnlock(window);
    window.dispatchEvent(new Event('touchstart'));
    await Promise.resolve();
    await Promise.resolve();

    expect(audio.unlocked).toBe(true);
    expect(howlMocks.mockCtx.resume).toHaveBeenCalledTimes(1);

    // Subsequent events do not re-trigger unlock
    window.dispatchEvent(new Event('click'));
    expect(howlMocks.mockCtx.resume).toHaveBeenCalledTimes(1);
    cleanup();
  });
});
