import Dexie, { type DexieOptions, type EntityTable, type Table } from 'dexie';
import type {
  IoeResultRecord,
  MissionRecord,
  MistakeRecord,
  ProfileRecord,
  RecordingRecord,
  RewardRecord,
  SessionRecord,
  WordProgressRecord,
} from './types';
import { nowIso } from './utils';

export const DEFAULT_DB_NAME = 'kiddo_english_db';

/**
 * Dexie IndexedDB database matching docs/06_DATA_SCHEMA.md §9.
 */
export class KiddoDatabase extends Dexie {
  profiles!: EntityTable<ProfileRecord, 'id'>;
  wordProgress!: Table<WordProgressRecord, [string, string]>;
  sessions!: EntityTable<SessionRecord, 'id'>;
  recordings!: EntityTable<RecordingRecord, 'id'>;
  rewards!: Table<RewardRecord, [string, string]>;
  ioeResults!: EntityTable<IoeResultRecord, 'id'>;
  mistakes!: Table<MistakeRecord, [string, string]>;
  missions!: Table<MissionRecord, [string, string]>;

  constructor(name = DEFAULT_DB_NAME, options?: DexieOptions) {
    super(name, options);

    this.version(1).stores({
      profiles: 'id, createdAt',
      wordProgress: '[profileId+wordId], profileId, [profileId+due], [profileId+box]',
      sessions: 'id, profileId, [profileId+topicId], startedAt',
      recordings: 'id, profileId, [profileId+kind], [profileId+refId], createdAt',
      rewards: '[profileId+stickerId], profileId, earnedAt',
      ioeResults: 'id, profileId, examId, completedAt',
      mistakes: '[profileId+questionKey], profileId, nextAsk',
      missions: '[profileId+date], profileId, date',
    });

    this.version(2)
      .stores({
        profiles: 'id, createdAt, updatedAt',
        wordProgress: '[profileId+wordId], profileId, [profileId+due], [profileId+box], updatedAt',
        sessions: 'id, profileId, [profileId+topicId], startedAt',
        recordings: 'id, profileId, [profileId+kind], [profileId+refId], createdAt',
        rewards: '[profileId+stickerId], profileId, earnedAt',
        ioeResults: 'id, profileId, examId, completedAt',
        mistakes: '[profileId+questionKey], profileId, nextAsk',
        missions: '[profileId+date], profileId, date',
      })
      .upgrade(async (tx) => {
        const fallbackNow = nowIso();
        await tx
          .table('profiles')
          .toCollection()
          .modify((profile: ProfileRecord) => {
            if (!profile.updatedAt) {
              profile.updatedAt = profile.createdAt || fallbackNow;
            }
          });
        await tx
          .table('wordProgress')
          .toCollection()
          .modify((wp: WordProgressRecord) => {
            if (!wp.updatedAt) {
              wp.updatedAt = wp.due ? `${wp.due}T00:00:00.000Z` : fallbackNow;
            }
          });
        await tx
          .table('mistakes')
          .toCollection()
          .modify((m: MistakeRecord) => {
            if (!m.updatedAt) {
              m.updatedAt = m.firstWrongAt || fallbackNow;
            }
          });
        await tx
          .table('missions')
          .toCollection()
          .modify((mission: MissionRecord) => {
            if (!mission.updatedAt) {
              mission.updatedAt = mission.date ? `${mission.date}T00:00:00.000Z` : fallbackNow;
            }
          });
      });
  }
}

export function createDatabase(name = DEFAULT_DB_NAME, options?: DexieOptions): KiddoDatabase {
  return new KiddoDatabase(name, options);
}

export const db = createDatabase();
