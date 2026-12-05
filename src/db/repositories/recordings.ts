import { db, type KiddoDatabase } from '../dexie';
import type { RecordingKind, RecordingRecord } from '../types';
import { generateId, nowIso } from '../utils';

export interface SaveRecordingInput {
  id?: string;
  profileId: string;
  kind: RecordingKind;
  refId: string;
  blob: Blob;
  createdAt?: string;
  parentStars?: number;
}

export function createRecordingsRepo(database: KiddoDatabase = db) {
  return {
    async save(input: SaveRecordingInput): Promise<RecordingRecord> {
      const record: RecordingRecord = {
        id: input.id ?? generateId('rec'),
        profileId: input.profileId,
        kind: input.kind,
        refId: input.refId,
        blob: input.blob,
        createdAt: input.createdAt ?? nowIso(),
        parentStars: input.parentStars ?? 0,
      };
      await database.recordings.put(record);
      return record;
    },

    async getById(id: string): Promise<RecordingRecord | undefined> {
      return database.recordings.get(id);
    },

    async listByProfile(profileId: string): Promise<RecordingRecord[]> {
      const items = await database.recordings.where('profileId').equals(profileId).toArray();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async listByRef(
      profileId: string,
      kind: RecordingKind,
      refId: string,
    ): Promise<RecordingRecord[]> {
      const items = await database.recordings
        .where('[profileId+refId]')
        .equals([profileId, refId])
        .filter((r) => r.kind === kind)
        .toArray();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async setParentStars(id: string, parentStars: number): Promise<RecordingRecord | undefined> {
      const existing = await database.recordings.get(id);
      if (!existing) {
        return undefined;
      }
      const updated: RecordingRecord = {
        ...existing,
        parentStars: Math.max(0, parentStars),
      };
      await database.recordings.put(updated);
      return updated;
    },

    async remove(id: string): Promise<void> {
      await database.recordings.delete(id);
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.recordings.where('profileId').equals(profileId).delete();
    },
  };
}

export const recordingsRepo = createRecordingsRepo();
