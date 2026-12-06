import type {
  IoeResultRecord,
  MissionRecord,
  MistakeRecord,
  PetSnapshot,
  ProfileRecord,
  RewardRecord,
  SessionRecord,
  WordProgressRecord,
} from '../db/types';
import type { CloudDataset, CloudVideoRecord } from './types';

function compareIso(a?: string | null, b?: string | null): number {
  const left = a ?? '';
  const right = b ?? '';
  if (left === right) return 0;
  return left > right ? 1 : -1;
}

function minIso(a?: string, b?: string): string {
  if (!a) return b ?? '';
  if (!b) return a;
  return a <= b ? a : b;
}

function maxIso(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

export function mergePet(
  local?: PetSnapshot,
  remote?: PetSnapshot,
  localFallbackUpdatedAt?: string,
  remoteFallbackUpdatedAt?: string,
): PetSnapshot | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote } : undefined;
  if (!remote) return { ...local };

  const cmp = compareIso(
    local.updatedAt ?? localFallbackUpdatedAt,
    remote.updatedAt ?? remoteFallbackUpdatedAt,
  );
  if (cmp > 0) return { ...local };
  if (cmp < 0) return { ...remote };

  if (local.growthPoints !== remote.growthPoints) {
    return local.growthPoints > remote.growthPoints ? { ...local } : { ...remote };
  }
  if (local.spentStars !== remote.spentStars) {
    return local.spentStars > remote.spentStars ? { ...local } : { ...remote };
  }
  return { ...local };
}

export function mergeProfile(
  local?: ProfileRecord,
  remote?: ProfileRecord,
): ProfileRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote, settings: { ...remote.settings } } : undefined;
  if (!remote) return { ...local, settings: { ...local.settings } };

  const localUpdated = local.updatedAt ?? local.createdAt;
  const remoteUpdated = remote.updatedAt ?? remote.createdAt;
  const cmp = compareIso(localUpdated, remoteUpdated);

  let winner: ProfileRecord;
  if (cmp > 0) {
    winner = local;
  } else if (cmp < 0) {
    winner = remote;
  } else if (local.deletedAt && !remote.deletedAt) {
    winner = local;
  } else if (remote.deletedAt && !local.deletedAt) {
    winner = remote;
  } else {
    winner = local;
  }

  const mergedPet = winner.deletedAt
    ? winner.pet
    : mergePet(local.pet, remote.pet, localUpdated, remoteUpdated);

  return {
    ...winner,
    settings: { ...winner.settings },
    ...(mergedPet ? { pet: mergedPet } : {}),
  };
}

export function mergeProfilesList(
  localList: readonly ProfileRecord[],
  remoteList: readonly ProfileRecord[],
): ProfileRecord[] {
  const map = new Map<string, ProfileRecord>();
  for (const item of localList) {
    map.set(item.id, item);
  }
  for (const item of remoteList) {
    const merged = mergeProfile(map.get(item.id), item);
    if (merged) {
      map.set(item.id, merged);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function mergeWordProgress(
  local?: WordProgressRecord,
  remote?: WordProgressRecord,
): WordProgressRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote, letterErrors: { ...remote.letterErrors } } : undefined;
  if (!remote) return { ...local, letterErrors: { ...local.letterErrors } };

  let winner: WordProgressRecord;
  if (local.seen !== remote.seen) {
    winner = local.seen > remote.seen ? local : remote;
  } else {
    const dueCmp = compareIso(local.due, remote.due);
    if (dueCmp !== 0) {
      winner = dueCmp > 0 ? local : remote;
    } else {
      const updatedCmp = compareIso(local.updatedAt, remote.updatedAt);
      if (updatedCmp !== 0) {
        winner = updatedCmp > 0 ? local : remote;
      } else if (local.correct !== remote.correct) {
        winner = local.correct > remote.correct ? local : remote;
      } else {
        winner = local;
      }
    }
  }

  return {
    ...winner,
    letterErrors: { ...winner.letterErrors },
  };
}

export function mergeWordProgressList(
  localList: readonly WordProgressRecord[],
  remoteList: readonly WordProgressRecord[],
): WordProgressRecord[] {
  const map = new Map<string, WordProgressRecord>();
  for (const item of localList) {
    map.set(`${item.profileId}::${item.wordId}`, item);
  }
  for (const item of remoteList) {
    const key = `${item.profileId}::${item.wordId}`;
    const merged = mergeWordProgress(map.get(key), item);
    if (merged) {
      map.set(key, merged);
    }
  }
  return Array.from(map.values());
}

export function mergeSession(
  local?: SessionRecord,
  remote?: SessionRecord,
): SessionRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote, items: [...remote.items] } : undefined;
  if (!remote) return { ...local, items: [...local.items] };

  if (local.endedAt !== null && remote.endedAt === null) {
    return { ...local, items: [...local.items] };
  }
  if (remote.endedAt !== null && local.endedAt === null) {
    return { ...remote, items: [...remote.items] };
  }
  if (local.stars !== remote.stars) {
    const winner = local.stars > remote.stars ? local : remote;
    return { ...winner, items: [...winner.items] };
  }
  const endedCmp = compareIso(local.endedAt, remote.endedAt);
  const winner = endedCmp >= 0 ? local : remote;
  return { ...winner, items: [...winner.items] };
}

export function mergeSessionsList(
  localList: readonly SessionRecord[],
  remoteList: readonly SessionRecord[],
): SessionRecord[] {
  const map = new Map<string, SessionRecord>();
  for (const item of localList) {
    map.set(item.id, item);
  }
  for (const item of remoteList) {
    const merged = mergeSession(map.get(item.id), item);
    if (merged) {
      map.set(item.id, merged);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function mergeReward(
  local?: RewardRecord,
  remote?: RewardRecord,
): RewardRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote } : undefined;
  if (!remote) return { ...local };
  return compareIso(local.earnedAt, remote.earnedAt) <= 0 ? { ...local } : { ...remote };
}

export function mergeRewardsList(
  localList: readonly RewardRecord[],
  remoteList: readonly RewardRecord[],
): RewardRecord[] {
  const map = new Map<string, RewardRecord>();
  for (const item of localList) {
    map.set(`${item.profileId}::${item.stickerId}`, item);
  }
  for (const item of remoteList) {
    const key = `${item.profileId}::${item.stickerId}`;
    const merged = mergeReward(map.get(key), item);
    if (merged) {
      map.set(key, merged);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.earnedAt.localeCompare(b.earnedAt));
}

export function mergeIoeResult(
  local?: IoeResultRecord,
  remote?: IoeResultRecord,
): IoeResultRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote, byType: { ...remote.byType } } : undefined;
  if (!remote) return { ...local, byType: { ...local.byType } };

  const cmp = compareIso(local.completedAt, remote.completedAt);
  const winner = cmp !== 0 ? (cmp > 0 ? local : remote) : local.score >= remote.score ? local : remote;
  return { ...winner, byType: { ...winner.byType } };
}

export function mergeIoeResultsList(
  localList: readonly IoeResultRecord[],
  remoteList: readonly IoeResultRecord[],
): IoeResultRecord[] {
  const map = new Map<string, IoeResultRecord>();
  for (const item of localList) {
    map.set(item.id, item);
  }
  for (const item of remoteList) {
    const merged = mergeIoeResult(map.get(item.id), item);
    if (merged) {
      map.set(item.id, merged);
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    (b.completedAt ?? '').localeCompare(a.completedAt ?? ''),
  );
}

export function mergeMistake(
  local?: MistakeRecord,
  remote?: MistakeRecord,
): MistakeRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote } : undefined;
  if (!remote) return { ...local };

  let winner: MistakeRecord;
  if (local.count !== remote.count) {
    winner = local.count > remote.count ? local : remote;
  } else {
    const nextAskCmp = compareIso(local.nextAsk, remote.nextAsk);
    if (nextAskCmp !== 0) {
      winner = nextAskCmp > 0 ? local : remote;
    } else {
      const updatedCmp = compareIso(local.updatedAt, remote.updatedAt);
      winner = updatedCmp >= 0 ? local : remote;
    }
  }

  return {
    ...winner,
    firstWrongAt: minIso(local.firstWrongAt, remote.firstWrongAt),
  };
}

export function mergeMistakesList(
  localList: readonly MistakeRecord[],
  remoteList: readonly MistakeRecord[],
): MistakeRecord[] {
  const map = new Map<string, MistakeRecord>();
  for (const item of localList) {
    map.set(`${item.profileId}::${item.questionKey}`, item);
  }
  for (const item of remoteList) {
    const key = `${item.profileId}::${item.questionKey}`;
    const merged = mergeMistake(map.get(key), item);
    if (merged) {
      map.set(key, merged);
    }
  }
  return Array.from(map.values());
}

export function mergeMission(
  local?: MissionRecord,
  remote?: MissionRecord,
): MissionRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote } : undefined;
  if (!remote) return { ...local };

  const updatedCmp = compareIso(local.updatedAt, remote.updatedAt);
  const base = updatedCmp >= 0 ? local : remote;

  return {
    ...base,
    doneByChild: local.doneByChild || remote.doneByChild,
    confirmedByParent: local.confirmedByParent || remote.confirmedByParent,
    updatedAt: maxIso(local.updatedAt, remote.updatedAt),
  };
}

export function mergeMissionsList(
  localList: readonly MissionRecord[],
  remoteList: readonly MissionRecord[],
): MissionRecord[] {
  // Dexie keys missions by [profileId+date], so unify on profileId::date to match storage.
  const map = new Map<string, MissionRecord>();
  for (const item of localList) {
    map.set(`${item.profileId}::${item.date}`, item);
  }
  for (const item of remoteList) {
    const key = `${item.profileId}::${item.date}`;
    const merged = mergeMission(map.get(key), item);
    if (merged) {
      map.set(key, merged);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export function mergeVideo(
  local?: CloudVideoRecord,
  remote?: CloudVideoRecord,
): CloudVideoRecord | undefined {
  if (!local && !remote) return undefined;
  if (!local) return remote ? { ...remote, segments: [...remote.segments], keywords: [...remote.keywords] } : undefined;
  if (!remote) return { ...local, segments: [...local.segments], keywords: [...local.keywords] };

  const localUpdated = local.updatedAt ?? local.checkedAt ?? '';
  const remoteUpdated = remote.updatedAt ?? remote.checkedAt ?? '';
  const cmp = compareIso(localUpdated, remoteUpdated);

  let winner: CloudVideoRecord;
  if (cmp > 0) {
    winner = local;
  } else if (cmp < 0) {
    winner = remote;
  } else if (local.deletedAt && !remote.deletedAt) {
    winner = local;
  } else if (remote.deletedAt && !local.deletedAt) {
    winner = remote;
  } else {
    winner = local;
  }

  return {
    ...winner,
    segments: [...winner.segments],
    keywords: [...winner.keywords],
  };
}

export function mergeVideosList(
  localList: readonly CloudVideoRecord[],
  remoteList: readonly CloudVideoRecord[],
): CloudVideoRecord[] {
  const map = new Map<string, CloudVideoRecord>();
  for (const item of localList) {
    map.set(item.id, item);
  }
  for (const item of remoteList) {
    const merged = mergeVideo(map.get(item.id), item);
    if (merged) {
      map.set(item.id, merged);
    }
  }
  return Array.from(map.values());
}

export function mergeDatasets(local: CloudDataset, remote: CloudDataset): CloudDataset {
  const profiles = mergeProfilesList(local.profiles, remote.profiles);
  const deletedProfileIds = new Set(profiles.filter((p) => Boolean(p.deletedAt)).map((p) => p.id));

  const petsByProfile: Record<string, PetSnapshot> = {};
  for (const profile of profiles) {
    if (deletedProfileIds.has(profile.id)) continue;
    const mergedPet = mergePet(
      local.petsByProfile[profile.id] ?? profile.pet,
      remote.petsByProfile[profile.id] ?? profile.pet,
      profile.updatedAt,
      profile.updatedAt,
    );
    if (mergedPet) {
      petsByProfile[profile.id] = mergedPet;
    }
  }

  return {
    profiles,
    wordProgress: mergeWordProgressList(local.wordProgress, remote.wordProgress).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    sessions: mergeSessionsList(local.sessions, remote.sessions).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    rewards: mergeRewardsList(local.rewards, remote.rewards).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    ioeResults: mergeIoeResultsList(local.ioeResults, remote.ioeResults).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    mistakes: mergeMistakesList(local.mistakes, remote.mistakes).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    missions: mergeMissionsList(local.missions, remote.missions).filter(
      (r) => !deletedProfileIds.has(r.profileId),
    ),
    petsByProfile,
    videos: mergeVideosList(local.videos, remote.videos),
  };
}
