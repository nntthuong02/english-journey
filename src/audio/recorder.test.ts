import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RECORDER_LIMIT_SHOW_TELL_SEC,
  RECORDER_LIMIT_STANDARD_SEC,
  checkMicPermission,
  createAudioRecorder,
  isRecordingSupported,
  mapMediaError,
  resolveMaxDurationMs,
  selectSupportedMimeType,
} from './recorder';

class MockMediaRecorder {
  static supportedTypes = new Set<string>(['audio/webm;codecs=opus', 'audio/webm']);
  static throwOnConstruct = false;
  static throwOnStart = false;
  static instances: MockMediaRecorder[] = [];

  static isTypeSupported(mimeType: string): boolean {
    return MockMediaRecorder.supportedTypes.has(mimeType);
  }

  readonly stream: MediaStream;
  readonly mimeType: string;
  state: 'inactive' | 'recording' | 'paused' = 'inactive';
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(stream: MediaStream, options?: MediaRecorderOptions) {
    if (MockMediaRecorder.throwOnConstruct) {
      throw new Error('Failed to construct MediaRecorder');
    }
    this.stream = stream;
    this.mimeType = options?.mimeType ?? 'audio/webm';
    MockMediaRecorder.instances.push(this);
  }

  start(): void {
    if (MockMediaRecorder.throwOnStart) {
      throw new Error('Failed to start MediaRecorder');
    }
    this.state = 'recording';
  }

  stop(): void {
    this.state = 'inactive';
    const chunk = new Blob(['audio-data'], { type: this.mimeType });
    this.ondataavailable?.({ data: chunk } as BlobEvent);
    this.onstop?.(new Event('stop'));
  }

  static reset(): void {
    MockMediaRecorder.supportedTypes = new Set(['audio/webm;codecs=opus', 'audio/webm']);
    MockMediaRecorder.throwOnConstruct = false;
    MockMediaRecorder.throwOnStart = false;
    MockMediaRecorder.instances = [];
  }
}

describe('audio/recorder', () => {
  let trackStopSpy: ReturnType<typeof vi.fn>;
  let mockStream: MediaStream;
  let getUserMediaMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    MockMediaRecorder.reset();

    trackStopSpy = vi.fn();
    mockStream = {
      getTracks: () => [{ stop: trackStopSpy } as unknown as MediaStreamTrack],
    } as unknown as MediaStream;

    getUserMediaMock = vi.fn(async () => mockStream);

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: getUserMediaMock },
      configurable: true,
      writable: true,
    });
    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('resolves 30s standard and 90s Show & Tell duration limits', () => {
    expect(resolveMaxDurationMs()).toBe(RECORDER_LIMIT_STANDARD_SEC * 1000);
    expect(resolveMaxDurationMs({ mode: 'standard' })).toBe(30_000);
    expect(resolveMaxDurationMs({ mode: 'show_and_tell' })).toBe(
      RECORDER_LIMIT_SHOW_TELL_SEC * 1000,
    );
    expect(resolveMaxDurationMs({ kind: 'showtell' })).toBe(90_000);
    expect(resolveMaxDurationMs({ maxDurationSec: 45 })).toBe(45_000);
  });

  it('selects webm/opus on Chrome or mp4 on Safari', () => {
    expect(selectSupportedMimeType()).toBe('audio/webm;codecs=opus');

    MockMediaRecorder.supportedTypes = new Set(['audio/mp4']);
    expect(selectSupportedMimeType()).toBe('audio/mp4');

    MockMediaRecorder.supportedTypes = new Set();
    expect(selectSupportedMimeType()).toBeUndefined();
  });

  it('records audio, stops tracks, and returns a Blob', async () => {
    const rec = createAudioRecorder();
    expect(isRecordingSupported()).toBe(true);
    expect(rec.getStatus()).toBe('idle');

    const startRes = await rec.start();
    expect(startRes).toEqual({
      ok: true,
      mimeType: 'audio/webm;codecs=opus',
      maxDurationMs: 30_000,
    });
    expect(rec.getStatus()).toBe('recording');
    expect(getUserMediaMock).toHaveBeenCalledWith({ audio: true });

    vi.advanceTimersByTime(1200);
    const result = await rec.stop();

    expect(result.blob).toBeInstanceOf(Blob);
    expect(result.blob.size).toBeGreaterThan(0);
    expect(result.mimeType).toBe('audio/webm;codecs=opus');
    expect(result.durationMs).toBe(1200);
    expect(result.reachedLimit).toBe(false);
    expect(trackStopSpy).toHaveBeenCalledTimes(1);
    expect(rec.getStatus()).toBe('stopped');
  });

  it('auto-stops at 30s limit in standard mode and invokes onAutoStop', async () => {
    const rec = createAudioRecorder();
    const onAutoStop = vi.fn();
    const onTick = vi.fn();

    await rec.start({ onAutoStop, onTick });
    vi.advanceTimersByTime(29_900);
    expect(onAutoStop).not.toHaveBeenCalled();
    expect(rec.getStatus()).toBe('recording');

    await vi.advanceTimersByTimeAsync(100);
    expect(onAutoStop).toHaveBeenCalledTimes(1);
    const autoResult = onAutoStop.mock.calls[0][0];
    expect(autoResult.reachedLimit).toBe(true);
    expect(autoResult.durationMs).toBe(30_000);
    expect(autoResult.blob).toBeInstanceOf(Blob);
    expect(trackStopSpy).toHaveBeenCalledTimes(1);
    expect(onTick).toHaveBeenCalled();

    // Calling stop() right after auto-stop returns the same result cleanly
    const stopRes = await rec.stop();
    expect(stopRes).toEqual(autoResult);
  });

  it('allows up to 90s in Show & Tell mode before auto-stopping', async () => {
    const rec = createAudioRecorder();
    const onAutoStop = vi.fn();

    const startRes = await rec.start({ kind: 'showtell', onAutoStop });
    expect(startRes).toEqual({
      ok: true,
      mimeType: 'audio/webm;codecs=opus',
      maxDurationMs: 90_000,
    });

    await vi.advanceTimersByTimeAsync(30_000);
    expect(rec.getStatus()).toBe('recording');
    expect(onAutoStop).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(60_000);
    expect(onAutoStop).toHaveBeenCalledTimes(1);
    expect(onAutoStop.mock.calls[0][0].reachedLimit).toBe(true);
    expect(onAutoStop.mock.calls[0][0].durationMs).toBe(90_000);
  });

  it('handles denied microphone permission gracefully without throwing', async () => {
    const deniedErr = new DOMException('Permission denied', 'NotAllowedError');
    getUserMediaMock.mockRejectedValueOnce(deniedErr);
    const onError = vi.fn();

    const rec = createAudioRecorder();
    const startRes = await rec.start({ onError });

    expect(startRes.ok).toBe(false);
    if (!startRes.ok) {
      expect(startRes.error.code).toBe('permission_denied');
      expect(startRes.error.messageVi).toContain('micro');
    }
    expect(rec.getStatus()).toBe('error');
    expect(rec.getLastError()?.code).toBe('permission_denied');
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('maps no_microphone, device_busy, and unsupported errors and cleans up stream on start failure', async () => {
    expect(mapMediaError(new DOMException('Missing', 'NotFoundError')).code).toBe('no_microphone');
    expect(mapMediaError(new DOMException('Busy', 'NotReadableError')).code).toBe('device_busy');

    MockMediaRecorder.throwOnStart = true;
    const rec = createAudioRecorder();
    const failStart = await rec.start();
    expect(failStart.ok).toBe(false);
    expect(trackStopSpy).toHaveBeenCalledTimes(1);

    vi.stubGlobal('MediaRecorder', undefined);
    expect(isRecordingSupported()).toBe(false);
    const unsupportedRec = createAudioRecorder();
    const unsupportedRes = await unsupportedRec.start();
    expect(unsupportedRes.ok).toBe(false);
    if (!unsupportedRes.ok) {
      expect(unsupportedRes.error.code).toBe('unsupported');
    }
  });

  it('cancels recording cleanly and checks mic permission safely', async () => {
    const rec = createAudioRecorder();
    await rec.start();
    expect(rec.getStatus()).toBe('recording');

    rec.cancel();
    expect(rec.getStatus()).toBe('idle');
    expect(trackStopSpy).toHaveBeenCalledTimes(1);

    Object.defineProperty(navigator, 'permissions', {
      value: {
        query: vi.fn(async () => ({ state: 'granted' })),
      },
      configurable: true,
    });
    expect(await checkMicPermission()).toBe('granted');
  });
});
