import { notifyLocalDataChanged } from '../cloud/syncEvents';

export type PetStageLevel = 1 | 2 | 3;

export interface PetProgressState {
  growthPoints: number;
  spentStars: number;
  updatedAt?: string;
}

const PET_STATE_PREFIX = 'kiddo_pet_state_';
export const MAX_PET_GROWTH_POINTS = 90;

export function stageFromGrowthPoints(points: number): PetStageLevel {
  if (points >= 60) return 3;
  if (points >= 30) return 2;
  return 1;
}

export function getPetProgress(profileId: string): PetProgressState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { growthPoints: 0, spentStars: 0 };
    }
    const raw = window.localStorage.getItem(`${PET_STATE_PREFIX}${profileId}`);
    if (!raw) return { growthPoints: 0, spentStars: 0 };
    const parsed = JSON.parse(raw) as Partial<PetProgressState>;
    const growthPoints =
      typeof parsed.growthPoints === 'number' && Number.isFinite(parsed.growthPoints)
        ? Math.min(MAX_PET_GROWTH_POINTS, Math.max(0, Math.trunc(parsed.growthPoints)))
        : 0;
    const spentStars =
      typeof parsed.spentStars === 'number' && Number.isFinite(parsed.spentStars)
        ? Math.max(0, Math.trunc(parsed.spentStars))
        : 0;
    const updatedAt = typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined;
    return { growthPoints, spentStars, ...(updatedAt ? { updatedAt } : {}) };
  } catch {
    return { growthPoints: 0, spentStars: 0 };
  }
}

export function savePetProgress(
  profileId: string,
  state: PetProgressState,
  options?: { silent?: boolean },
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const normalized: PetProgressState = {
      growthPoints: Math.min(MAX_PET_GROWTH_POINTS, Math.max(0, Math.trunc(state.growthPoints))),
      spentStars: Math.max(0, Math.trunc(state.spentStars)),
      updatedAt: state.updatedAt ?? new Date().toISOString(),
    };
    window.localStorage.setItem(`${PET_STATE_PREFIX}${profileId}`, JSON.stringify(normalized));
    if (!options?.silent) {
      notifyLocalDataChanged();
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearPetProgress(profileId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (profileId) {
      window.localStorage.removeItem(`${PET_STATE_PREFIX}${profileId}`);
      return;
    }
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(PET_STATE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}
