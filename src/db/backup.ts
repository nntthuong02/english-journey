import { z } from 'zod';
import { db, type KiddoDatabase } from './dexie';
import type {
  BackupImportResult,
  ProgressBackupPayload,
  RecordingRecord,
  SerializedRecording,
} from './types';
import { nowIso } from './utils';

const ProfileSettingsSchema = z.object({
  dailyLimitMin: z.number().positive(),
  voiceRate: z.union([z.enum(['normal', 'slow']), z.number().positive()]),
});

const PetSnapshotSchema = z.object({
  growthPoints: z.number().int().nonnegative(),
  spentStars: z.number().int().nonnegative(),
  updatedAt: z.string().optional(),
});

const ProfileRecordSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  avatar: z.string().min(1),
  createdAt: z.string().min(1),
  settings: ProfileSettingsSchema,
  pet: PetSnapshotSchema.optional(),
  updatedAt: z.string().optional(),
  deletedAt: z.string().optional(),
});

const PracticeLevelSchema = z.enum(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']);

const LeitnerBoxSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

const WordProgressRecordSchema = z.object({
  profileId: z.string().min(1),
  wordId: z.string().min(1),
  box: LeitnerBoxSchema,
  due: z.string().min(1),
  seen: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  wrong: z.number().int().nonnegative(),
  lastLevel: PracticeLevelSchema,
  letterErrors: z.record(z.string(), z.number().int().nonnegative()),
  updatedAt: z.string().optional(),
});

const SessionItemRecordSchema = z
  .object({
    wordId: z.string().optional(),
    level: PracticeLevelSchema.optional(),
    correct: z.boolean(),
    durationMs: z.number().nonnegative().optional(),
    attempts: z.number().int().nonnegative().optional(),
  })
  .passthrough();

const SessionRecordSchema = z.object({
  id: z.string().min(1),
  profileId: z.string().min(1),
  type: z.string().min(1),
  topicId: z.string(),
  startedAt: z.string().min(1),
  endedAt: z.string().nullable(),
  stars: z.number().int().nonnegative(),
  items: z.array(SessionItemRecordSchema),
});

const RewardRecordSchema = z.object({
  profileId: z.string().min(1),
  stickerId: z.string().min(1),
  earnedAt: z.string().min(1),
});

const IoeResultRecordSchema = z.object({
  id: z.string().min(1),
  profileId: z.string().min(1),
  examId: z.string().min(1),
  score: z.number().nonnegative(),
  byType: z.record(
    z.string(),
    z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
  ),
  durationSec: z.number().nonnegative(),
  completedAt: z.string().optional(),
});

const MistakeRecordSchema = z.object({
  profileId: z.string().min(1),
  questionKey: z.string().min(1),
  firstWrongAt: z.string().min(1),
  nextAsk: z.string().min(1),
  count: z.number().int().positive(),
  updatedAt: z.string().optional(),
});

const MissionRecordSchema = z.object({
  profileId: z.string().min(1),
  date: z.string().min(1),
  missionId: z.string().min(1),
  doneByChild: z.boolean(),
  confirmedByParent: z.boolean(),
  updatedAt: z.string().optional(),
});

const SerializedRecordingSchema = z.object({
  id: z.string().min(1),
  profileId: z.string().min(1),
  kind: z.enum(['card', 'dialog', 'retell', 'shadow', 'showtell']),
  refId: z.string().min(1),
  mimeType: z.string(),
  dataBase64: z.string(),
  createdAt: z.string().min(1),
  parentStars: z.number().int().nonnegative(),
});

export const BackupPayloadSchema = z.object({
  app: z.literal('kiddo-english'),
  version: z.literal(1),
  exportedAt: z.string().min(1),
  tables: z.object({
    profiles: z.array(ProfileRecordSchema),
    wordProgress: z.array(WordProgressRecordSchema),
    sessions: z.array(SessionRecordSchema),
    rewards: z.array(RewardRecordSchema),
    ioeResults: z.array(IoeResultRecordSchema),
    mistakes: z.array(MistakeRecordSchema),
    missions: z.array(MissionRecordSchema),
    recordings: z.array(SerializedRecordingSchema).optional(),
  }),
});

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function blobToBase64(blob: Blob): Promise<string> {
  if (typeof blob.arrayBuffer === 'function') {
    const buffer = await blob.arrayBuffer();
    return bytesToBase64(new Uint8Array(buffer));
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result instanceof ArrayBuffer) {
        resolve(bytesToBase64(new Uint8Array(result)));
      } else {
        reject(new Error('Failed to serialize Blob'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsArrayBuffer(blob);
  });
}

async function serializeRecording(record: RecordingRecord): Promise<SerializedRecording> {
  return {
    id: record.id,
    profileId: record.profileId,
    kind: record.kind,
    refId: record.refId,
    mimeType: record.blob.type || 'audio/webm',
    dataBase64: await blobToBase64(record.blob),
    createdAt: record.createdAt,
    parentStars: record.parentStars,
  };
}

function deserializeRecording(record: SerializedRecording): RecordingRecord {
  const bytes = base64ToBytes(record.dataBase64);
  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  return {
    id: record.id,
    profileId: record.profileId,
    kind: record.kind,
    refId: record.refId,
    blob: new Blob([arrayBuffer], { type: record.mimeType || 'audio/webm' }),
    createdAt: record.createdAt,
    parentStars: record.parentStars,
  };
}

export interface ExportProgressOptions {
  profileId?: string;
  includeRecordings?: boolean;
  pretty?: boolean;
}

export async function exportProgressBundle(
  database: KiddoDatabase = db,
  options: Omit<ExportProgressOptions, 'pretty'> = {},
): Promise<ProgressBackupPayload> {
  const { profileId, includeRecordings = false } = options;

  const [profiles, wordProgress, sessions, rewards, ioeResults, mistakes, missions, recordings] =
    await Promise.all([
      profileId
        ? database.profiles.where('id').equals(profileId).toArray()
        : database.profiles.toArray(),
      profileId
        ? database.wordProgress.where('profileId').equals(profileId).toArray()
        : database.wordProgress.toArray(),
      profileId
        ? database.sessions.where('profileId').equals(profileId).toArray()
        : database.sessions.toArray(),
      profileId
        ? database.rewards.where('profileId').equals(profileId).toArray()
        : database.rewards.toArray(),
      profileId
        ? database.ioeResults.where('profileId').equals(profileId).toArray()
        : database.ioeResults.toArray(),
      profileId
        ? database.mistakes.where('profileId').equals(profileId).toArray()
        : database.mistakes.toArray(),
      profileId
        ? database.missions.where('profileId').equals(profileId).toArray()
        : database.missions.toArray(),
      includeRecordings
        ? profileId
          ? database.recordings.where('profileId').equals(profileId).toArray()
          : database.recordings.toArray()
        : Promise.resolve([]),
    ]);

  const serializedRecordings = includeRecordings
    ? await Promise.all(recordings.map(serializeRecording))
    : undefined;

  return {
    app: 'kiddo-english',
    version: 1,
    exportedAt: nowIso(),
    tables: {
      profiles: profiles.filter((p) => !p.deletedAt),
      wordProgress,
      sessions,
      rewards,
      ioeResults,
      mistakes,
      missions,
      ...(serializedRecordings ? { recordings: serializedRecordings } : {}),
    },
  };
}

export async function exportProgressJson(
  database: KiddoDatabase = db,
  options: ExportProgressOptions = {},
): Promise<string> {
  const bundle = await exportProgressBundle(database, options);
  return JSON.stringify(bundle, null, options.pretty === false ? undefined : 2);
}

export interface ImportProgressOptions {
  mode?: 'replace' | 'merge';
}

export async function importProgressJson(
  database: KiddoDatabase = db,
  input: string | unknown,
  options: ImportProgressOptions = {},
): Promise<BackupImportResult> {
  const mode = options.mode ?? 'replace';

  let parsedRaw: unknown;
  if (typeof input === 'string') {
    try {
      const cleaned = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
      parsedRaw = JSON.parse(cleaned) as unknown;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid backup JSON: ${detail}`);
    }
  } else {
    parsedRaw = input;
  }

  const parsed = BackupPayloadSchema.safeParse(parsedRaw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const path = first?.path.join('.') || 'root';
    throw new Error(`Invalid backup payload at ${path}: ${first?.message ?? 'schema mismatch'}`);
  }

  const { tables } = parsed.data;
  const decodedRecordings = (tables.recordings ?? []).map(deserializeRecording);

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
      if (mode === 'replace') {
        await Promise.all([
          database.profiles.clear(),
          database.wordProgress.clear(),
          database.sessions.clear(),
          database.rewards.clear(),
          database.ioeResults.clear(),
          database.mistakes.clear(),
          database.missions.clear(),
          ...(tables.recordings !== undefined ? [database.recordings.clear()] : []),
        ]);
      }

      await Promise.all([
        tables.profiles.length > 0 ? database.profiles.bulkPut(tables.profiles) : Promise.resolve(),
        tables.wordProgress.length > 0
          ? database.wordProgress.bulkPut(tables.wordProgress)
          : Promise.resolve(),
        tables.sessions.length > 0 ? database.sessions.bulkPut(tables.sessions) : Promise.resolve(),
        tables.rewards.length > 0 ? database.rewards.bulkPut(tables.rewards) : Promise.resolve(),
        tables.ioeResults.length > 0
          ? database.ioeResults.bulkPut(tables.ioeResults)
          : Promise.resolve(),
        tables.mistakes.length > 0 ? database.mistakes.bulkPut(tables.mistakes) : Promise.resolve(),
        tables.missions.length > 0 ? database.missions.bulkPut(tables.missions) : Promise.resolve(),
        decodedRecordings.length > 0
          ? database.recordings.bulkPut(decodedRecordings)
          : Promise.resolve(),
      ]);
    },
  );

  return {
    mode,
    counts: {
      profiles: tables.profiles.length,
      wordProgress: tables.wordProgress.length,
      sessions: tables.sessions.length,
      rewards: tables.rewards.length,
      ioeResults: tables.ioeResults.length,
      mistakes: tables.mistakes.length,
      missions: tables.missions.length,
      recordings: decodedRecordings.length,
    },
  };
}

export async function clearAllDatabaseData(database: KiddoDatabase = db): Promise<void> {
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
        database.profiles.clear(),
        database.wordProgress.clear(),
        database.sessions.clear(),
        database.recordings.clear(),
        database.rewards.clear(),
        database.ioeResults.clear(),
        database.mistakes.clear(),
        database.missions.clear(),
      ]);
    },
  );
}
