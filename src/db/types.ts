/**
 * IndexedDB (Dexie) record types matching docs/06_DATA_SCHEMA.md §9.
 */

export type VoiceRateSetting = 'normal' | 'slow' | number;

export interface ProfileSettings {
  dailyLimitMin: number;
  voiceRate: VoiceRateSetting;
}

export interface PetSnapshot {
  growthPoints: number;
  spentStars: number;
  updatedAt?: string;
}

export interface ProfileRecord {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
  settings: ProfileSettings;
  pet?: PetSnapshot;
  updatedAt?: string;
  deletedAt?: string;
}

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export type PracticeLevel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7';

export interface WordProgressRecord {
  profileId: string;
  wordId: string;
  box: LeitnerBox;
  due: string;
  seen: number;
  correct: number;
  wrong: number;
  lastLevel: PracticeLevel;
  letterErrors: Record<string, number>;
  updatedAt?: string;
}

export type SessionType =
  | 'flashcard'
  | 'practice'
  | 'match'
  | 'review'
  | 'dialog'
  | 'story'
  | 'ioe'
  | 'shadow'
  | 'showtell';

export interface SessionItemRecord {
  wordId?: string;
  level?: PracticeLevel;
  correct: boolean;
  durationMs?: number;
  attempts?: number;
}

export interface SessionRecord {
  id: string;
  profileId: string;
  type: SessionType | string;
  topicId: string;
  startedAt: string;
  endedAt: string | null;
  stars: number;
  items: SessionItemRecord[];
}

export type RecordingKind = 'card' | 'dialog' | 'retell' | 'shadow' | 'showtell';

export interface RecordingRecord {
  id: string;
  profileId: string;
  kind: RecordingKind;
  refId: string;
  blob: Blob;
  createdAt: string;
  parentStars: number;
}

export interface RewardRecord {
  profileId: string;
  stickerId: string;
  earnedAt: string;
}

export interface IoeResultRecord {
  id: string;
  profileId: string;
  examId: string;
  score: number;
  byType: Record<string, [correct: number, total: number]>;
  durationSec: number;
  completedAt?: string;
}

export interface MistakeRecord {
  profileId: string;
  questionKey: string;
  firstWrongAt: string;
  nextAsk: string;
  count: number;
  updatedAt?: string;
}

export interface MissionRecord {
  profileId: string;
  date: string;
  missionId: string;
  doneByChild: boolean;
  confirmedByParent: boolean;
  updatedAt?: string;
}

export interface SerializedRecording {
  id: string;
  profileId: string;
  kind: RecordingKind;
  refId: string;
  mimeType: string;
  dataBase64: string;
  createdAt: string;
  parentStars: number;
}

export interface ProgressBackupTables {
  profiles: ProfileRecord[];
  wordProgress: WordProgressRecord[];
  sessions: SessionRecord[];
  rewards: RewardRecord[];
  ioeResults: IoeResultRecord[];
  mistakes: MistakeRecord[];
  missions: MissionRecord[];
  recordings?: SerializedRecording[];
}

export interface ProgressBackupPayload {
  app: 'kiddo-english';
  version: 1;
  exportedAt: string;
  tables: ProgressBackupTables;
}

export interface BackupImportResult {
  mode: 'replace' | 'merge';
  counts: {
    profiles: number;
    wordProgress: number;
    sessions: number;
    rewards: number;
    ioeResults: number;
    mistakes: number;
    missions: number;
    recordings: number;
  };
}
