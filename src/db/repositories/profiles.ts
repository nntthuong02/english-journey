import { notifyLocalDataChanged } from '../../cloud/syncEvents';
import { db, type KiddoDatabase } from '../dexie';
import type { ProfileRecord, ProfileSettings } from '../types';
import { generateId, nowIso } from '../utils';

export interface CreateProfileInput {
  id?: string;
  name: string;
  avatar: string;
  createdAt?: string;
  updatedAt?: string;
  settings?: Partial<ProfileSettings>;
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
  dailyLimitMin: 20,
  voiceRate: 'normal',
};

export function createProfilesRepo(database: KiddoDatabase = db) {
  return {
    async list(): Promise<ProfileRecord[]> {
      const all = await database.profiles.orderBy('createdAt').toArray();
      return all.filter((profile) => !profile.deletedAt);
    },

    async listAllIncludingDeleted(): Promise<ProfileRecord[]> {
      return database.profiles.orderBy('createdAt').toArray();
    },

    async getById(id: string): Promise<ProfileRecord | undefined> {
      const row = await database.profiles.get(id);
      return row && !row.deletedAt ? row : undefined;
    },

    async create(input: CreateProfileInput): Promise<ProfileRecord> {
      const createdAt = input.createdAt ?? nowIso();
      const record: ProfileRecord = {
        id: input.id ?? generateId('prof'),
        name: input.name.trim(),
        avatar: input.avatar,
        createdAt,
        updatedAt: input.updatedAt ?? createdAt,
        settings: {
          ...DEFAULT_PROFILE_SETTINGS,
          ...input.settings,
        },
      };
      await database.profiles.put(record);
      if (database === db) notifyLocalDataChanged();
      return record;
    },

    async update(
      id: string,
      patch: Partial<Pick<ProfileRecord, 'name' | 'avatar' | 'settings' | 'pet'>>,
    ): Promise<ProfileRecord | undefined> {
      const existing = await database.profiles.get(id);
      if (!existing || existing.deletedAt) {
        return undefined;
      }
      const updated: ProfileRecord = {
        ...existing,
        ...patch,
        name: patch.name !== undefined ? patch.name.trim() : existing.name,
        settings: patch.settings ? { ...existing.settings, ...patch.settings } : existing.settings,
        updatedAt: nowIso(),
      };
      await database.profiles.put(updated);
      if (database === db) notifyLocalDataChanged();
      return updated;
    },

    async updateSettings(
      id: string,
      settingsPatch: Partial<ProfileSettings>,
    ): Promise<ProfileRecord | undefined> {
      const existing = await database.profiles.get(id);
      if (!existing || existing.deletedAt) {
        return undefined;
      }
      const updated: ProfileRecord = {
        ...existing,
        settings: {
          ...existing.settings,
          ...settingsPatch,
        },
        updatedAt: nowIso(),
      };
      await database.profiles.put(updated);
      if (database === db) notifyLocalDataChanged();
      return updated;
    },

    async remove(id: string, options?: { hard?: boolean }): Promise<void> {
      const existing = await database.profiles.get(id);
      const deletedAt = nowIso();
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
            options?.hard || !existing
              ? database.profiles.delete(id)
              : database.profiles.put({
                  ...existing,
                  deletedAt,
                  updatedAt: deletedAt,
                }),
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
      if (database === db) notifyLocalDataChanged();
    },
  };
}

export const profilesRepo = createProfilesRepo();
