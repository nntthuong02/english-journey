export {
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
export type { AudioKind, AudioRateOption, AudioState, PlayOptions, PlayResult } from './player';

export {
  RECORDER_LIMIT_SHOW_TELL_SEC,
  RECORDER_LIMIT_STANDARD_SEC,
  checkMicPermission,
  createAudioRecorder,
  isRecordingSupported,
  mapMediaError,
  recorder,
  resolveMaxDurationMs,
  selectSupportedMimeType,
} from './recorder';
export type {
  AudioRecorder,
  MicPermissionState,
  RecorderError,
  RecorderErrorCode,
  RecorderMode,
  RecorderStartOptions,
  RecorderStartResult,
  RecorderStatus,
  RecordingKind,
  RecordingProgress,
  RecordingResult,
} from './recorder';
