import { db, type KiddoDatabase } from '../dexie';
import type { MistakeRecord } from '../types';
import { nowIso } from '../utils';

export function createMistakesRepo(database: KiddoDatabase = db) {
  return {
    async recordWrong(
      profileId: string,
      questionKey: string,
      nextAsk: string,
      atIso = nowIso(),
    ): Promise<MistakeRecord> {
      const existing = await database.mistakes.get([profileId, questionKey]);
      const record: MistakeRecord = {
        profileId,
        questionKey,
        firstWrongAt: existing?.firstWrongAt ?? atIso,
        nextAsk,
        count: (existing?.count ?? 0) + 1,
        updatedAt: atIso,
      };
      await database.mistakes.put(record);
      return record;
    },

    async save(record: MistakeRecord): Promise<MistakeRecord> {
      const stamped: MistakeRecord = {
        ...record,
        updatedAt: record.updatedAt ?? nowIso(),
      };
      await database.mistakes.put(stamped);
      return stamped;
    },

    async markResolved(profileId: string, questionKey: string): Promise<void> {
      await database.mistakes.delete([profileId, questionKey]);
    },

    async listByProfile(profileId: string): Promise<MistakeRecord[]> {
      return database.mistakes.where('profileId').equals(profileId).toArray();
    },

    async listDue(profileId: string, todayIso: string): Promise<MistakeRecord[]> {
      const items = await database.mistakes
        .where('profileId')
        .equals(profileId)
        .filter((item) => item.nextAsk <= todayIso)
        .toArray();
      return items.sort((a, b) => a.nextAsk.localeCompare(b.nextAsk));
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.mistakes.where('profileId').equals(profileId).delete();
    },
  };
}

export const mistakesRepo = createMistakesRepo();
