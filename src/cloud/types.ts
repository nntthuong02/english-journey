import type { VideoItem } from '../content/types';
import type {
  IoeResultRecord,
  MissionRecord,
  MistakeRecord,
  PetSnapshot,
  ProfileRecord,
  RewardRecord,
  SessionRecord,
  WordProgressRecord,
} from '../db/types';

export interface CloudUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface CloudVideoRecord extends VideoItem {
  updatedAt?: string;
  deletedAt?: string;
}

export interface CloudProfileBundle {
  profile: ProfileRecord;
  wordProgress: WordProgressRecord[];
  sessions: SessionRecord[];
  rewards: RewardRecord[];
  ioeResults: IoeResultRecord[];
  mistakes: MistakeRecord[];
  missions: MissionRecord[];
}

export interface CloudDataset {
  profiles: ProfileRecord[];
  wordProgress: WordProgressRecord[];
  sessions: SessionRecord[];
  rewards: RewardRecord[];
  ioeResults: IoeResultRecord[];
  mistakes: MistakeRecord[];
  missions: MissionRecord[];
  petsByProfile: Record<string, PetSnapshot>;
  videos: CloudVideoRecord[];
}

export type CloudSyncStatus =
  | 'disabled'
  | 'signed-out'
  | 'idle'
  | 'syncing'
  | 'offline'
  | 'error'
  | 'needs-switch-confirm';

export interface PendingAccountSwitch {
  previousUid: string;
  previousEmail: string | null;
  nextUser: CloudUser;
}

export interface CloudSyncState {
  configured: boolean;
  initialized: boolean;
  user: CloudUser | null;
  status: CloudSyncStatus;
  hasPendingChanges: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  pendingSwitch: PendingAccountSwitch | null;
}
