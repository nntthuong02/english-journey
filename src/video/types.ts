import type {
  RecorderError,
  RecorderStartOptions,
  RecorderStartResult,
  RecorderStatus,
  RecordingResult,
} from '../audio/recorder';
import type { VideoItem, VideoSegment } from '../content/types';

export type VideoPlaybackState =
  'unstarted' | 'ended' | 'playing' | 'paused' | 'buffering' | 'cued';

export type YouTubeErrorCode =
  | 'invalid_video_id'
  | 'invalid_param'
  | 'html5_error'
  | 'not_found'
  | 'embed_not_allowed'
  | 'api_load_failed'
  | 'offline'
  | 'unknown';

export interface YouTubePlayerError {
  code: YouTubeErrorCode;
  rawCode?: number;
  embedBlocked: boolean;
  notFound: boolean;
  message: string;
  messageVi: string;
  cause?: unknown;
}

export interface VideoPlayerEvents {
  onReady?: () => void;
  onStateChange?: (state: VideoPlaybackState) => void;
  onError?: (error: YouTubePlayerError) => void;
  onTimeUpdate?: (currentTimeSec: number) => void;
}

export interface VideoPlayerAdapter {
  loadVideoById(videoId: string, startSeconds?: number): void;
  play(): void;
  pause(): void;
  stop(): void;
  seekTo(seconds: number, allowSeekAhead?: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  setPlaybackRate(rate: number): void;
  getPlaybackRate(): number;
  getAvailablePlaybackRates(): number[];
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  setVolume(volume: number): void;
  getVolume(): number;
  getState(): VideoPlaybackState;
  isReady(): boolean;
  subscribe(events: VideoPlayerEvents): () => void;
  destroy(): void;
}

export type ShadowingStep = 'watch' | 'repeat' | 'speak_along' | 'dub';

export type ShadowingPhase =
  'idle' | 'playing' | 'paused' | 'waiting' | 'dub_replay' | 'completed' | 'error';

export type SubtitleDisplayMode = 'full' | 'keywords' | 'hidden';

export type DubMode = 'record' | 'replay';

export interface KaraokeToken {
  text: string;
  normalized: string;
  isWord: boolean;
  isKeyword: boolean;
  masked: boolean;
}

export interface RecordedSegmentClip {
  segmentId: string;
  start: number;
  end: number;
  blob: Blob;
  mimeType: string;
  durationMs: number;
}

export interface ShadowingRecorderAdapter {
  getStatus(): RecorderStatus;
  start(options?: RecorderStartOptions): Promise<RecorderStartResult>;
  stop(): Promise<RecordingResult>;
  cancel(): void;
}

export interface ClipPlayOptions {
  offsetSec?: number;
  onEnd?: () => void;
  onError?: (error: unknown) => void;
}

export interface ShadowingClipPlayer {
  playBlob(blob: Blob, options?: ClipPlayOptions): Promise<void> | void;
  stop(): void;
  isPlaying(): boolean;
  dispose?(): void;
}

export interface ShadowingState {
  videoId: string;
  step: ShadowingStep;
  phase: ShadowingPhase;
  segments: VideoSegment[];
  activeSegmentIndex: number;
  activeSegment: VideoSegment | null;
  currentTimeSec: number;
  playbackRate: number;
  isMuted: boolean;
  isRecording: boolean;
  speakAlongPass: 1 | 2 | 3;
  subtitleMode: SubtitleDisplayMode;
  waitTotalMs: number;
  waitElapsedMs: number;
  waitRemainingMs: number;
  dubRole: string | null;
  dubMode: DubMode;
  isDubSegmentActive: boolean;
  activeClipSegmentId: string | null;
  recordedSegments: Record<string, RecordedSegmentClip>;
  completedSegments: string[];
  lastRecorderError: RecorderError | null;
  lastPlayerError: YouTubePlayerError | null;
}

export interface ShadowingControllerOptions {
  initialStep?: ShadowingStep;
  watchPlaybackRate?: number;
  repeatPlaybackRate?: number;
  speakAlongPlaybackRate?: number;
  dubPlaybackRate?: number;
  waitMultiplier?: number;
  minWaitMs?: number;
  tickIntervalMs?: number;
  dubRole?: string | null;
  autoRecordOnRepeatWait?: boolean;
  pauseWaitCountdownOnRecord?: boolean;
  autoAdvanceSpeakAlong?: boolean;
}

export interface ShadowingController {
  getState(): ShadowingState;
  getVideo(): VideoItem;
  subscribe(listener: (state: ShadowingState) => void): () => void;
  setStep(step: ShadowingStep): void;
  setSpeakAlongPass(pass: 1 | 2 | 3): void;
  nextSpeakAlongPass(): void;
  setDubRole(role: string | null): void;
  start(): void;
  pause(): void;
  resume(): void;
  stop(): void;
  repeatSegment(): void;
  skipToNext(): void;
  goToSegment(index: number): void;
  startSegmentRecording(): Promise<boolean>;
  stopSegmentRecording(): Promise<RecordedSegmentClip | null>;
  playRecordedSegment(segmentId: string): Promise<boolean>;
  compareSegment(segmentId?: string): Promise<void>;
  playDubbedReplay(): void;
  stopDubbedReplay(): void;
  clearRecording(segmentId?: string): void;
  destroy(): void;
}
