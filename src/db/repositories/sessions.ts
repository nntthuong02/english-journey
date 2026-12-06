import { notifyLocalDataChanged } from '../../cloud/syncEvents';
import { db, type KiddoDatabase } from '../dexie';
import type { SessionItemRecord, SessionRecord, SessionType } from '../types';
import { generateId, nowIso } from '../utils';

export interface CreateSessionInput {
  id?: string;
  profileId: string;
  type: SessionType | string;
  topicId: string;
  startedAt?: string;
  endedAt?: string | null;
  stars?: number;
  items?: SessionItemRecord[];
}

export interface FinishSessionPatch {
  endedAt?: string;
  stars: number;
  items: SessionItemRecord[];
}

export function createSessionsRepo(database: KiddoDatabase = db) {
  return {
    async create(input: CreateSessionInput): Promise<SessionRecord> {
      const record: SessionRecord = {
        id: input.id ?? generateId('sess'),
        profileId: input.profileId,
        type: input.type,
        topicId: input.topicId,
        startedAt: input.startedAt ?? nowIso(),
        endedAt: input.endedAt ?? null,
        stars: input.stars ?? 0,
        items: input.items ?? [],
      };
      await database.sessions.put(record);
      if (database === db && record.endedAt !== null) {
        notifyLocalDataChanged();
      }
      return record;
    },

    async finish(id: string, patch: FinishSessionPatch): Promise<SessionRecord | undefined> {
      const existing = await database.sessions.get(id);
      if (!existing) {
        return undefined;
      }
      const updated: SessionRecord = {
        ...existing,
        endedAt: patch.endedAt ?? nowIso(),
        stars: patch.stars,
        items: patch.items,
      };
      await database.sessions.put(updated);
      if (database === db) {
        notifyLocalDataChanged();
      }
      return updated;
    },

    async getById(id: string): Promise<SessionRecord | undefined> {
      return database.sessions.get(id);
    },

    async listByProfile(profileId: string): Promise<SessionRecord[]> {
      const items = await database.sessions.where('profileId').equals(profileId).toArray();
      return items.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    },

    async listByTopic(profileId: string, topicId: string): Promise<SessionRecord[]> {
      const items = await database.sessions
        .where('[profileId+topicId]')
        .equals([profileId, topicId])
        .toArray();
      return items.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.sessions.where('profileId').equals(profileId).delete();
    },
  };
}

export const sessionsRepo = createSessionsRepo();
