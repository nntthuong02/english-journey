import { notifyLocalDataChanged } from '../../cloud/syncEvents';
import { db, type KiddoDatabase } from '../dexie';
import type { IoeResultRecord } from '../types';
import { generateId, nowIso } from '../utils';

export interface SaveIoeResultInput {
  id?: string;
  profileId: string;
  examId: string;
  score: number;
  byType: Record<string, [correct: number, total: number]>;
  durationSec: number;
  completedAt?: string;
}

export function createIoeResultsRepo(database: KiddoDatabase = db) {
  return {
    async save(input: SaveIoeResultInput): Promise<IoeResultRecord> {
      const record: IoeResultRecord = {
        id: input.id ?? generateId('ioe'),
        profileId: input.profileId,
        examId: input.examId,
        score: input.score,
        byType: input.byType,
        durationSec: input.durationSec,
        completedAt: input.completedAt ?? nowIso(),
      };
      await database.ioeResults.put(record);
      if (database === db) notifyLocalDataChanged();
      return record;
    },

    async getById(id: string): Promise<IoeResultRecord | undefined> {
      return database.ioeResults.get(id);
    },

    async listByProfile(profileId: string): Promise<IoeResultRecord[]> {
      const items = await database.ioeResults.where('profileId').equals(profileId).toArray();
      return items.sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.ioeResults.where('profileId').equals(profileId).delete();
    },
  };
}

export const ioeResultsRepo = createIoeResultsRepo();
