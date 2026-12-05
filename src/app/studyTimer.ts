import { toIsoDate } from '../srs/leitner';

const STUDY_SECONDS_PREFIX = 'kiddo_study_seconds_';
const BREAK_SNOOZE_PREFIX = 'kiddo_break_snooze_';

const KID_ROUTE_PREFIXES = [
  '/map',
  '/topic/',
  '/practice/',
  '/review',
  '/stickers',
  '/dialog',
  '/story',
  '/phonics',
  '/games',
  '/missions',
  '/pet',
  '/ioe',
  '/video',
  '/videos',
  '/show-and-tell',
  '/stage',
] as const;

export function isKidStudyRoute(pathname: string): boolean {
  return KID_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix));
}

function secondsKey(profileId: string, todayIso: string): string {
  return `${STUDY_SECONDS_PREFIX}${profileId}_${todayIso}`;
}

function snoozeKey(profileId: string, todayIso: string): string {
  return `${BREAK_SNOOZE_PREFIX}${profileId}_${todayIso}`;
}

function safeReadInt(key: string): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function safeWriteInt(key: string, value: number): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, String(Math.max(0, Math.trunc(value))));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getTodayStudySeconds(profileId: string, today: Date | string = new Date()): number {
  const todayIso = toIsoDate(today);
  return safeReadInt(secondsKey(profileId, todayIso));
}

export function addTodayStudySeconds(
  profileId: string,
  deltaSeconds: number,
  today: Date | string = new Date(),
): number {
  const todayIso = toIsoDate(today);
  const current = getTodayStudySeconds(profileId, todayIso);
  const next = Math.max(0, current + Math.trunc(deltaSeconds));
  safeWriteInt(secondsKey(profileId, todayIso), next);
  return next;
}

export function getBreakSnoozeUntilSeconds(
  profileId: string,
  today: Date | string = new Date(),
): number {
  const todayIso = toIsoDate(today);
  return safeReadInt(snoozeKey(profileId, todayIso));
}

export function snoozeBreakReminder(
  profileId: string,
  dailyLimitMin: number,
  today: Date | string = new Date(),
): number {
  const todayIso = toIsoDate(today);
  const elapsed = getTodayStudySeconds(profileId, todayIso);
  const nextThreshold = elapsed + Math.max(1, Math.trunc(dailyLimitMin)) * 60;
  safeWriteInt(snoozeKey(profileId, todayIso), nextThreshold);
  return nextThreshold;
}

export function shouldTriggerBreakReminder(
  elapsedSeconds: number,
  dailyLimitMin: number,
  snoozeUntilSeconds: number,
): boolean {
  const limitSeconds = Math.max(1, Math.trunc(dailyLimitMin)) * 60;
  if (elapsedSeconds < limitSeconds) return false;
  return elapsedSeconds >= snoozeUntilSeconds;
}

export function clearStudyTimers(profileId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (profileId) {
        if (
          key.startsWith(`${STUDY_SECONDS_PREFIX}${profileId}_`) ||
          key.startsWith(`${BREAK_SNOOZE_PREFIX}${profileId}_`)
        ) {
          keysToRemove.push(key);
        }
      } else if (key.startsWith(STUDY_SECONDS_PREFIX) || key.startsWith(BREAK_SNOOZE_PREFIX)) {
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
