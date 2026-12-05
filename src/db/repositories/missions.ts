import { db, type KiddoDatabase } from '../dexie';
import type { MissionRecord } from '../types';

export function createMissionsRepo(database: KiddoDatabase = db) {
  return {
    async setDailyMission(
      profileId: string,
      date: string,
      missionId: string,
    ): Promise<MissionRecord> {
      const existing = await database.missions.get([profileId, date]);
      const record: MissionRecord = {
        profileId,
        date,
        missionId,
        doneByChild: existing?.doneByChild ?? false,
        confirmedByParent: existing?.confirmedByParent ?? false,
      };
      await database.missions.put(record);
      return record;
    },

    async markDoneByChild(
      profileId: string,
      date: string,
      done = true,
    ): Promise<MissionRecord | undefined> {
      const existing = await database.missions.get([profileId, date]);
      if (!existing) {
        return undefined;
      }
      const updated: MissionRecord = {
        ...existing,
        doneByChild: done,
      };
      await database.missions.put(updated);
      return updated;
    },

    async confirmByParent(
      profileId: string,
      date: string,
      confirmed = true,
    ): Promise<MissionRecord | undefined> {
      const existing = await database.missions.get([profileId, date]);
      if (!existing) {
        return undefined;
      }
      const updated: MissionRecord = {
        ...existing,
        confirmedByParent: confirmed,
      };
      await database.missions.put(updated);
      return updated;
    },

    async getByDate(profileId: string, date: string): Promise<MissionRecord | undefined> {
      return database.missions.get([profileId, date]);
    },

    async listByProfile(profileId: string): Promise<MissionRecord[]> {
      const items = await database.missions.where('profileId').equals(profileId).toArray();
      return items.sort((a, b) => b.date.localeCompare(a.date));
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.missions.where('profileId').equals(profileId).delete();
    },
  };
}

export const missionsRepo = createMissionsRepo();
