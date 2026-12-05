export const RECORDER_LIMIT_STANDARD_SEC = 30;
export const RECORDER_LIMIT_SHOW_TELL_SEC = 90;

export type RecordingKind = 'card' | 'dialog' | 'retell' | 'shadow' | 'showtell';
export type RecorderMode = 'standard' | 'show_and_tell';
export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'stopping' | 'stopped' | 'error';

export type RecorderErrorCode =
  | 'unsupported'
  | 'permission_denied'
  | 'no_microphone'
  | 'device_busy'
  | 'invalid_state'
  | 'recording_failed'
  | 'unknown';

export interface RecorderError {
  code: RecorderErrorCode;
  message: string;
  messageVi: string;
  cause?: unknown;
}

export interface RecordingProgress {
  elapsedMs: number;
  remainingMs: number;
  maxDurationMs: number;
}

export interface RecordingResult {
  blob: Blob;
  mimeType: string;
  durationMs: number;
  reachedLimit: boolean;
}

export interface RecorderStartOptions {
  /** 'standard' -> 30s limit, 'show_and_tell' -> 90s limit */
  mode?: RecorderMode;
  /** Recording kind per docs/06 §9; 'showtell' automatically defaults to 90s */
  kind?: RecordingKind;
  /** Explicit max duration in seconds (overrides mode/kind) */
  maxDurationSec?: number;
  /** Preferred MIME type */
  mimeType?: string;
  /** Optional timeslice in ms passed to MediaRecorder.start() */
  timesliceMs?: number;
  /** Periodic progress tick while recording */
  onTick?: (progress: RecordingProgress) => void;
  /** Invoked when recording auto-stops at the 30s/90s limit */
  onAutoStop?: (result: RecordingResult) => void;
  /** Invoked when permission is denied or recording fails */
  onError?: (error: RecorderError) => void;
}

export type RecorderStartResult =
  { ok: true; mimeType: string; maxDurationMs: number } | { ok: false; error: RecorderError };

export type MicPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface AudioRecorder {
  getStatus(): RecorderStatus;
  getLastError(): RecorderError | null;
  getLastResult(): RecordingResult | null;
  start(options?: RecorderStartOptions): Promise<RecorderStartResult>;
  stop(): Promise<RecordingResult>;
  cancel(): void;
  dispose(): void;
}

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4;codecs=mp4a.40.2',
  'audio/mp4',
  'audio/ogg;codecs=opus',
] as const;

const ERROR_MESSAGES_VI: Record<RecorderErrorCode, string> = {
  unsupported: 'Trình duyệt này chưa hỗ trợ ghi âm.',
  permission_denied: 'Bé cần nhờ ba mẹ cho phép dùng micro để ghi âm nhé.',
  no_microphone: 'Không tìm thấy micro trên thiết bị này.',
  device_busy: 'Micro đang được ứng dụng khác sử dụng.',
  invalid_state: 'Trạng thái ghi âm không hợp lệ.',
  recording_failed: 'Có lỗi khi ghi âm. Bé thử lại nhé.',
  unknown: 'Chưa thể ghi âm lúc này. Bé thử lại nhé.',
};

function createRecorderError(
  code: RecorderErrorCode,
  message: string,
  cause?: unknown,
): RecorderError {
  return {
    code,
    message,
    messageVi: ERROR_MESSAGES_VI[code],
    cause,
  };
}

export function mapMediaError(error: unknown): RecorderError {
  const name =
    typeof error === 'object' && error !== null && 'name' in error
      ? String((error as { name?: unknown }).name)
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? 'Microphone error');

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return createRecorderError('permission_denied', msg, error);
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return createRecorderError('no_microphone', msg, error);
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return createRecorderError('device_busy', msg, error);
  }
  return createRecorderError('unknown', msg, error);
}

export function resolveMaxDurationMs(
  options?: Pick<RecorderStartOptions, 'mode' | 'kind' | 'maxDurationSec'>,
): number {
  if (
    options?.maxDurationSec !== undefined &&
    Number.isFinite(options.maxDurationSec) &&
    options.maxDurationSec > 0
  ) {
    return Math.round(options.maxDurationSec * 1000);
  }

  if (options?.mode === 'show_and_tell' || options?.kind === 'showtell') {
    return RECORDER_LIMIT_SHOW_TELL_SEC * 1000;
  }

  return RECORDER_LIMIT_STANDARD_SEC * 1000;
}

export function isRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function selectSupportedMimeType(preferred?: string): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return preferred;
  }

  const candidates = preferred ? [preferred, ...MIME_CANDIDATES] : [...MIME_CANDIDATES];
  for (const candidate of candidates) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

export async function checkMicPermission(): Promise<MicPermissionState> {
  if (typeof navigator === 'undefined' || typeof navigator.permissions?.query !== 'function') {
    return 'unsupported';
  }
  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      return status.state;
    }
    return 'unsupported';
  } catch {
    return 'unsupported';
  }
}

function stopStreamTracks(stream: MediaStream | null): void {
  if (!stream || typeof stream.getTracks !== 'function') return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // ignore track stop failure
    }
  }
}

export function createAudioRecorder(): AudioRecorder {
  let status: RecorderStatus = 'idle';
  let lastError: RecorderError | null = null;
  let lastResult: RecordingResult | null = null;

  let activeStream: MediaStream | null = null;
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];
  let selectedMimeType = 'audio/webm';
  let startedAtMs = 0;
  let maxDurationMs = RECORDER_LIMIT_STANDARD_SEC * 1000;
  let reachedLimit = false;
  let currentOptions: RecorderStartOptions = {};

  let limitTimer: ReturnType<typeof setTimeout> | null = null;
  let tickTimer: ReturnType<typeof setInterval> | null = null;
  let stopPromise: Promise<RecordingResult> | null = null;
  let rejectStopPromise: ((error: RecorderError) => void) | null = null;

  const clearTimers = () => {
    if (limitTimer !== null) {
      clearTimeout(limitTimer);
      limitTimer = null;
    }
    if (tickTimer !== null) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  };

  const cleanupMedia = () => {
    clearTimers();
    if (mediaRecorder) {
      mediaRecorder.ondataavailable = null;
      mediaRecorder.onstop = null;
      mediaRecorder.onerror = null;
      mediaRecorder = null;
    }
    stopStreamTracks(activeStream);
    activeStream = null;
  };

  const emitTick = () => {
    if (!currentOptions.onTick || status !== 'recording') return;
    const elapsedMs = Math.min(maxDurationMs, Math.max(0, Date.now() - startedAtMs));
    const remainingMs = Math.max(0, maxDurationMs - elapsedMs);
    currentOptions.onTick({ elapsedMs, remainingMs, maxDurationMs });
  };

  const stopInternal = (autoStopped: boolean): Promise<RecordingResult> => {
    if (stopPromise) {
      return stopPromise;
    }
    if (status === 'stopped' && lastResult) {
      return Promise.resolve(lastResult);
    }
    if (status !== 'recording' || !mediaRecorder) {
      return Promise.reject(
        createRecorderError('invalid_state', `Cannot stop recorder from state "${status}"`),
      );
    }

    const recorderRef = mediaRecorder;
    status = 'stopping';
    reachedLimit = autoStopped;
    clearTimers();

    stopPromise = new Promise<RecordingResult>((resolve, reject) => {
      rejectStopPromise = reject;

      recorderRef.onstop = () => {
        const chunkMime =
          chunks.find((part): part is Blob => typeof Blob !== 'undefined' && part instanceof Blob)
            ?.type ?? '';
        const finalMimeType = recorderRef.mimeType || selectedMimeType || chunkMime || 'audio/webm';
        const blob = new Blob(chunks, { type: finalMimeType });
        const durationMs = Math.min(maxDurationMs, Math.max(0, Date.now() - startedAtMs));

        const result: RecordingResult = {
          blob,
          mimeType: finalMimeType,
          durationMs,
          reachedLimit,
        };

        chunks = [];
        cleanupMedia();
        status = 'stopped';
        lastResult = result;
        stopPromise = null;
        rejectStopPromise = null;

        if (reachedLimit) {
          currentOptions.onAutoStop?.(result);
        }

        resolve(result);
      };

      recorderRef.onerror = (event) => {
        const errObj =
          typeof event === 'object' && event !== null && 'error' in event
            ? (event as { error?: unknown }).error
            : event;
        const recErr = createRecorderError(
          'recording_failed',
          errObj instanceof Error ? errObj.message : 'MediaRecorder failed while stopping',
          errObj,
        );
        chunks = [];
        cleanupMedia();
        status = 'error';
        lastError = recErr;
        stopPromise = null;
        rejectStopPromise = null;
        currentOptions.onError?.(recErr);
        reject(recErr);
      };

      try {
        if (recorderRef.state !== 'inactive') {
          recorderRef.stop();
        } else {
          recorderRef.onstop?.(new Event('stop'));
        }
      } catch (error) {
        const recErr = createRecorderError(
          'recording_failed',
          error instanceof Error ? error.message : 'Failed to stop MediaRecorder',
          error,
        );
        chunks = [];
        cleanupMedia();
        status = 'error';
        lastError = recErr;
        stopPromise = null;
        rejectStopPromise = null;
        currentOptions.onError?.(recErr);
        reject(recErr);
      }
    });

    return stopPromise;
  };

  return {
    getStatus: () => status,
    getLastError: () => lastError,
    getLastResult: () => lastResult,

    async start(options: RecorderStartOptions = {}): Promise<RecorderStartResult> {
      if (status === 'requesting' || status === 'recording' || status === 'stopping') {
        const err = createRecorderError('invalid_state', `Recorder is currently busy (${status})`);
        return { ok: false, error: err };
      }

      if (!isRecordingSupported()) {
        const err = createRecorderError(
          'unsupported',
          'MediaRecorder or navigator.mediaDevices.getUserMedia is not available',
        );
        status = 'error';
        lastError = err;
        options.onError?.(err);
        return { ok: false, error: err };
      }

      status = 'requesting';
      lastError = null;
      lastResult = null;
      chunks = [];
      reachedLimit = false;
      currentOptions = options;
      maxDurationMs = resolveMaxDurationMs(options);

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error) {
        const mapped = mapMediaError(error);
        status = 'error';
        lastError = mapped;
        options.onError?.(mapped);
        return { ok: false, error: mapped };
      }

      const preferredMime = selectSupportedMimeType(options.mimeType);
      let recorderInstance: MediaRecorder;
      try {
        recorderInstance = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch (error) {
        stopStreamTracks(stream);
        const mapped = createRecorderError(
          'recording_failed',
          error instanceof Error ? error.message : 'Failed to initialize MediaRecorder',
          error,
        );
        status = 'error';
        lastError = mapped;
        options.onError?.(mapped);
        return { ok: false, error: mapped };
      }

      activeStream = stream;
      mediaRecorder = recorderInstance;
      selectedMimeType = recorderInstance.mimeType || preferredMime || 'audio/webm';

      recorderInstance.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorderInstance.onerror = (event: Event) => {
        const errObj =
          typeof event === 'object' && event !== null && 'error' in event
            ? (event as { error?: unknown }).error
            : event;
        const mapped = createRecorderError(
          'recording_failed',
          errObj instanceof Error ? errObj.message : 'MediaRecorder error',
          errObj,
        );
        chunks = [];
        cleanupMedia();
        status = 'error';
        lastError = mapped;
        options.onError?.(mapped);
      };

      try {
        if (options.timesliceMs && options.timesliceMs > 0) {
          recorderInstance.start(options.timesliceMs);
        } else {
          recorderInstance.start();
        }
      } catch (error) {
        cleanupMedia();
        const mapped = createRecorderError(
          'recording_failed',
          error instanceof Error ? error.message : 'Failed to start MediaRecorder',
          error,
        );
        status = 'error';
        lastError = mapped;
        options.onError?.(mapped);
        return { ok: false, error: mapped };
      }

      status = 'recording';
      startedAtMs = Date.now();

      limitTimer = setTimeout(() => {
        void stopInternal(true);
      }, maxDurationMs);

      if (options.onTick) {
        emitTick();
        tickTimer = setInterval(emitTick, 200);
      }

      return {
        ok: true,
        mimeType: selectedMimeType,
        maxDurationMs,
      };
    },

    stop(): Promise<RecordingResult> {
      return stopInternal(false);
    },

    cancel(): void {
      const pendingReject = rejectStopPromise;
      const recorderRef = mediaRecorder;
      stopPromise = null;
      rejectStopPromise = null;
      clearTimers();

      if (recorderRef) {
        recorderRef.ondataavailable = null;
        recorderRef.onstop = null;
        recorderRef.onerror = null;
        try {
          if (recorderRef.state !== 'inactive') {
            recorderRef.stop();
          }
        } catch {
          // ignore stop error during cancel
        }
      }

      stopStreamTracks(activeStream);
      activeStream = null;
      mediaRecorder = null;
      chunks = [];
      reachedLimit = false;
      status = 'idle';
      lastError = null;
      lastResult = null;

      if (pendingReject) {
        pendingReject(createRecorderError('invalid_state', 'Recording cancelled'));
      }
    },

    dispose(): void {
      this.cancel();
    },
  };
}

export const recorder = createAudioRecorder();
