import { db, type KiddoDatabase } from '../dexie';
import type { ProfileRecord, ProfileSettings } from '../types';
import { generateId, nowIso } from '../utils';

export interface CreateProfileInput {
  id?: string;
  name: string;
  avatar: string;
  createdAt?: string;
  settings?: Partial<ProfileSettings>;
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
  dailyLimitMin: 20,
  voiceRate: 'normal',
};

export function createProfilesRepo(database: KiddoDatabase = db) {
  return {
    async list(): Promise<ProfileRecord[]> {
      return database.profiles.orderBy('createdAt').toArray();
    },

    async getById(id: string): Promise<ProfileRecord | undefined> {
      return database.profiles.get(id);
    },

    async create(input: CreateProfileInput): Promise<ProfileRecord> {
      const record: ProfileRecord = {
        id: input.id ?? generateId('prof'),
        name: input.name.trim(),
        avatar: input.avatar,
        createdAt: input.createdAt ?? nowIso(),
        settings: {
          ...DEFAULT_PROFILE_SETTINGS,
          ...input.settings,
        },
      };
      await database.profiles.put(record);
      return record;
    },

    async update(
      id: string,
      patch: Partial<Pick<ProfileRecord, 'name' | 'avatar' | 'settings'>>,
    ): Promise<ProfileRecord | undefined> {
      const existing = await database.profiles.get(id);
      if (!existing) {
        return undefined;
      }
      const updated: ProfileRecord = {
        ...existing,
        ...patch,
        name: patch.name !== undefined ? patch.name.trim() : existing.name,
        settings: patch.settings ? { ...existing.settings, ...patch.settings } : existing.settings,
      };
      await database.profiles.put(updated);
      return updated;
    },

    async updateSettings(
      id: string,
      settingsPatch: Partial<ProfileSettings>,
    ): Promise<ProfileRecord | undefined> {
      const existing = await database.profiles.get(id);
      if (!existing) {
        return undefined;
      }
      const updated: ProfileRecord = {
        ...existing,
        settings: {
          ...existing.settings,
          ...settingsPatch,
        },
      };
      await database.profiles.put(updated);
      return updated;
    },

    async remove(id: string): Promise<void> {
      await database.transaction(
        'rw',
        [
          database.profiles,
          database.wordProgress,
          database.sessions,
          database.recordings,
          database.rewards,
          database.ioeResults,
          database.mistakes,
          database.missions,
        ],
        async () => {
          await Promise.all([
            database.profiles.delete(id),
            database.wordProgress.where('profileId').equals(id).delete(),
            database.sessions.where('profileId').equals(id).delete(),
            database.recordings.where('profileId').equals(id).delete(),
            database.rewards.where('profileId').equals(id).delete(),
            database.ioeResults.where('profileId').equals(id).delete(),
            database.mistakes.where('profileId').equals(id).delete(),
            database.missions.where('profileId').equals(id).delete(),
          ]);
        },
      );
    },
  };
}

export const profilesRepo = createProfilesRepo();
