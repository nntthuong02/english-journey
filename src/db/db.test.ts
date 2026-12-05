import { Blob as NodeBlob } from 'node:buffer';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllDatabaseData,
  createDatabase,
  createIoeResultsRepo,
  createMissionsRepo,
  createMistakesRepo,
  createProfilesRepo,
  createProgressRepo,
  createRecordingsRepo,
  createRewardsRepo,
  createSessionsRepo,
  exportProgressJson,
  importProgressJson,
  type KiddoDatabase,
} from './index';

let seq = 0;

function createIsolatedDb(): KiddoDatabase {
  seq += 1;
  return createDatabase(`kiddo_test_${seq}`, {
    indexedDB: new IDBFactory(),
    IDBKeyRange,
  });
}

describe('Dexie schema and repositories', () => {
  let testDb: KiddoDatabase;
  const OriginalBlob = globalThis.Blob;

  beforeAll(() => {
    // jsdom's Blob becomes `{}` under Node structuredClone used by fake-indexeddb.
    globalThis.Blob = NodeBlob as unknown as typeof Blob;
  });

  afterAll(() => {
    globalThis.Blob = OriginalBlob;
  });

  beforeEach(() => {
    testDb = createIsolatedDb();
  });

  afterEach(async () => {
    await testDb.delete();
  });

  it('manages profiles and cascades delete across all tables', async () => {
    const profiles = createProfilesRepo(testDb);
    const progress = createProgressRepo(testDb);
    const rewards = createRewardsRepo(testDb);

    const child = await profiles.create({
      id: 'p_minh',
      name: '  Bé Minh  ',
      avatar: 'owl',
      settings: { dailyLimitMin: 15 },
    });
    expect(child.name).toBe('Bé Minh');
    expect(child.settings.voiceRate).toBe('normal');

    const updated = await profiles.updateSettings('p_minh', {
      voiceRate: 'slow',
    });
    expect(updated?.settings).toEqual({ dailyLimitMin: 15, voiceRate: 'slow' });

    await progress.upsert({
      profileId: 'p_minh',
      wordId: 'pen',
      box: 2,
      due: '2026-12-05',
      seen: 3,
      correct: 2,
      wrong: 1,
      lastLevel: 'L2',
      letterErrors: {},
    });
    await rewards.grant('p_minh', 'st_t05_1');

    await profiles.remove('p_minh');
    expect(await profiles.getById('p_minh')).toBeUndefined();
    expect(await progress.listByProfile('p_minh')).toEqual([]);
    expect(await rewards.listByProfile('p_minh')).toEqual([]);
  });

  it('tracks wordProgress, letterErrors, and queries due words sorted by box', async () => {
    const progress = createProgressRepo(testDb);

    await progress.upsert({
      profileId: 'p1',
      wordId: 'apple',
      box: 3,
      due: '2026-12-05',
      seen: 4,
      correct: 4,
      wrong: 0,
      lastLevel: 'L4',
      letterErrors: {},
    });

    await progress.recordAttempt({
      profileId: 'p1',
      wordId: 'ball',
      box: 1,
      due: '2026-12-04',
      correct: false,
      level: 'L2',
      letterErrorKeys: ['b>d'],
    });
    const ballAfter = await progress.recordAttempt({
      profileId: 'p1',
      wordId: 'ball',
      box: 1,
      due: '2026-12-05',
      correct: true,
      level: 'L2',
      letterErrorKeys: ['b>d'],
    });

    expect(ballAfter.seen).toBe(2);
    expect(ballAfter.correct).toBe(1);
    expect(ballAfter.wrong).toBe(1);
    expect(ballAfter.letterErrors).toEqual({ 'b>d': 2 });

    await progress.upsert({
      profileId: 'p1',
      wordId: 'cat',
      box: 2,
      due: '2026-12-10', // future
      seen: 2,
      correct: 2,
      wrong: 0,
      lastLevel: 'L2',
      letterErrors: {},
    });

    const dueToday = await progress.listDue('p1', '2026-12-05');
    expect(dueToday.map((w) => w.wordId)).toEqual(['ball', 'apple']);
  });

  it('supports sessions, recordings, rewards, ioeResults, mistakes, and missions', async () => {
    const sessions = createSessionsRepo(testDb);
    const recordings = createRecordingsRepo(testDb);
    const rewards = createRewardsRepo(testDb);
    const ioe = createIoeResultsRepo(testDb);
    const mistakes = createMistakesRepo(testDb);
    const missions = createMissionsRepo(testDb);

    const session = await sessions.create({
      profileId: 'p1',
      type: 'practice',
      topicId: 't05',
    });
    const finished = await sessions.finish(session.id, {
      stars: 3,
      items: [{ wordId: 'pen', level: 'L2', correct: true }],
    });
    expect(finished?.stars).toBe(3);
    expect(await sessions.listByTopic('p1', 't05')).toHaveLength(1);

    const rec = await recordings.save({
      profileId: 'p1',
      kind: 'card',
      refId: 'pen',
      blob: new Blob(['hello-audio'], { type: 'audio/webm' }),
    });
    await recordings.setParentStars(rec.id, 3);
    const foundRec = await recordings.listByRef('p1', 'card', 'pen');
    expect(foundRec).toHaveLength(1);
    expect(foundRec[0].parentStars).toBe(3);

    await rewards.grant('p1', 'sticker_star');
    await rewards.grant('p1', 'sticker_star'); // idempotent
    expect(await rewards.has('p1', 'sticker_star')).toBe(true);
    expect(await rewards.listByProfile('p1')).toHaveLength(1);

    await ioe.save({
      profileId: 'p1',
      examId: 'exam_1',
      score: 90,
      byType: { Q1: [5, 5], Q6: [4, 5] },
      durationSec: 210,
    });
    expect(await ioe.listByProfile('p1')).toHaveLength(1);

    await mistakes.recordWrong('p1', 'q06_0123', '2026-12-05', '2026-12-04');
    const secondWrong = await mistakes.recordWrong('p1', 'q06_0123', '2026-12-05', '2026-12-05');
    expect(secondWrong.count).toBe(2);
    expect(secondWrong.firstWrongAt).toBe('2026-12-04');
    expect(await mistakes.listDue('p1', '2026-12-05')).toHaveLength(1);
    await mistakes.markResolved('p1', 'q06_0123');
    expect(await mistakes.listByProfile('p1')).toEqual([]);

    await missions.setDailyMission('p1', '2026-12-05', 'm_say_5_words');
    await missions.markDoneByChild('p1', '2026-12-05', true);
    const mission = await missions.confirmByParent('p1', '2026-12-05', true);
    expect(mission?.doneByChild).toBe(true);
    expect(mission?.confirmedByParent).toBe(true);
  });

  it('exports and imports progress JSON cleanly and validates invalid backups', async () => {
    const profiles = createProfilesRepo(testDb);
    const progress = createProgressRepo(testDb);
    const recordings = createRecordingsRepo(testDb);
    const rewards = createRewardsRepo(testDb);

    await profiles.create({
      id: 'p1',
      name: 'Bé Na',
      avatar: 'cat',
    });
    await progress.upsert({
      profileId: 'p1',
      wordId: 'book',
      box: 2,
      due: '2026-12-06',
      seen: 2,
      correct: 2,
      wrong: 0,
      lastLevel: 'L3',
      letterErrors: { 'o>a': 1 },
    });
    await rewards.grant('p1', 'st_book');
    await recordings.save({
      id: 'rec_1',
      profileId: 'p1',
      kind: 'card',
      refId: 'book',
      blob: new Blob(['sample-bytes'], { type: 'audio/webm' }),
    });

    const json = await exportProgressJson(testDb, { includeRecordings: true });
    await clearAllDatabaseData(testDb);
    expect(await profiles.list()).toEqual([]);

    const imported = await importProgressJson(testDb, json, { mode: 'replace' });
    expect(imported.counts).toMatchObject({
      profiles: 1,
      wordProgress: 1,
      rewards: 1,
      recordings: 1,
    });
    expect((await profiles.getById('p1'))?.name).toBe('Bé Na');
    expect((await progress.get('p1', 'book'))?.letterErrors).toEqual({
      'o>a': 1,
    });
    const restoredRec = await recordings.getById('rec_1');
    expect(restoredRec?.blob.size).toBe(12);

    // Corrupted JSON or invalid schema must reject without wiping existing data
    await expect(importProgressJson(testDb, '{bad json')).rejects.toThrow(/Invalid backup JSON/);
    await expect(importProgressJson(testDb, { app: 'other', version: 2 })).rejects.toThrow(
      /Invalid backup payload/,
    );
    expect(await profiles.list()).toHaveLength(1);

    // Merge mode adds/updates without clearing existing records
    await profiles.create({ id: 'p2', name: 'Bé An', avatar: 'fox' });
    const p1OnlyJson = await exportProgressJson(testDb, { profileId: 'p1' });
    const mergeResult = await importProgressJson(testDb, p1OnlyJson, { mode: 'merge' });
    expect(mergeResult.mode).toBe('merge');
    expect(mergeResult.counts.profiles).toBe(1);
    expect(await profiles.list()).toHaveLength(2);
  });
});
