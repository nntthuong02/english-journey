import { db, type KiddoDatabase } from '../dexie';
import type { LeitnerBox, PracticeLevel, WordProgressRecord } from '../types';
import { nowIso } from '../utils';

export interface RecordWordAttemptInput {
  profileId: string;
  wordId: string;
  box: LeitnerBox;
  due: string;
  correct: boolean;
  level: PracticeLevel;
  letterErrorKeys?: string[];
}

export function createProgressRepo(database: KiddoDatabase = db) {
  return {
    async get(profileId: string, wordId: string): Promise<WordProgressRecord | undefined> {
      return database.wordProgress.get([profileId, wordId]);
    },

    async upsert(record: WordProgressRecord): Promise<WordProgressRecord> {
      const stamped: WordProgressRecord = {
        ...record,
        updatedAt: record.updatedAt ?? nowIso(),
      };
      await database.wordProgress.put(stamped);
      return stamped;
    },

    async putMany(records: WordProgressRecord[]): Promise<void> {
      const timestamp = nowIso();
      await database.wordProgress.bulkPut(
        records.map((r) => ({ ...r, updatedAt: r.updatedAt ?? timestamp })),
      );
    },

    async listByProfile(profileId: string): Promise<WordProgressRecord[]> {
      return database.wordProgress.where('profileId').equals(profileId).toArray();
    },

    async listDue(
      profileId: string,
      todayIso: string,
      limit?: number,
    ): Promise<WordProgressRecord[]> {
      const items = await database.wordProgress
        .where('[profileId+due]')
        .between([profileId, ''], [profileId, todayIso], true, true)
        .toArray();

      items.sort((a, b) => {
        if (a.box !== b.box) {
          return a.box - b.box;
        }
        return a.due.localeCompare(b.due);
      });

      return limit !== undefined ? items.slice(0, limit) : items;
    },

    async recordAttempt(input: RecordWordAttemptInput): Promise<WordProgressRecord> {
      const existing = await database.wordProgress.get([input.profileId, input.wordId]);

      const letterErrors = { ...(existing?.letterErrors ?? {}) };
      for (const key of input.letterErrorKeys ?? []) {
        letterErrors[key] = (letterErrors[key] ?? 0) + 1;
      }

      const next: WordProgressRecord = {
        profileId: input.profileId,
        wordId: input.wordId,
        box: input.box,
        due: input.due,
        seen: (existing?.seen ?? 0) + 1,
        correct: (existing?.correct ?? 0) + (input.correct ? 1 : 0),
        wrong: (existing?.wrong ?? 0) + (input.correct ? 0 : 1),
        lastLevel: input.level,
        letterErrors,
        updatedAt: nowIso(),
      };

      await database.wordProgress.put(next);
      return next;
    },

    async deleteByProfile(profileId: string): Promise<number> {
      return database.wordProgress.where('profileId').equals(profileId).delete();
    },
  };
}

export const progressRepo = createProgressRepo();
