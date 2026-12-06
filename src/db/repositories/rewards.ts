import { notifyLocalDataChanged } from '../../cloud/syncEvents';
import { db, type KiddoDatabase } from '../dexie';
import type { RewardRecord } from '../types';
import { nowIso } from '../utils';

export function createRewardsRepo(database: KiddoDatabase = db) {
  return {
    async grant(profileId: string, stickerId: string, earnedAt = nowIso()): Promise<RewardRecord> {
      const existing = await database.rewards.get([profileId, stickerId]);
      if (existing) {
        return existing;
      }
      const record: RewardRecord = { profileId, stickerId, earnedAt };
      await database.rewards.put(record);
      if (database === db) {
        notifyLocalDataChanged();
      }
      return record;
    },

    async has(profileId: string, stickerId: string): Promise<boolean> {
      const found = await database.rewards.get([profileId, stickerId]);
      return Boolean(found);
    },

    async listByProfile(profileId: string): Promise<RewardRecord[]> {
      const items = await database.rewards.where('profileId').equals(profileId).toArray();
      return items.sort((a, b) => a.earnedAt.localeCompare(b.earnedAt));
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.rewards.where('profileId').equals(profileId).delete();
    },
  };
}

export const rewardsRepo = createRewardsRepo();
