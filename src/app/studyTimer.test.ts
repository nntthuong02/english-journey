import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addTodayStudySeconds,
  clearStudyTimers,
  getBreakSnoozeUntilSeconds,
  getTodayStudySeconds,
  isKidStudyRoute,
  shouldTriggerBreakReminder,
  snoozeBreakReminder,
} from './studyTimer';

describe('studyTimer', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('classifies kid study routes vs parent/profile routes', () => {
    expect(isKidStudyRoute('/map')).toBe(true);
    expect(isKidStudyRoute('/topic/t05')).toBe(true);
    expect(isKidStudyRoute('/practice/t05-listen')).toBe(true);
    expect(isKidStudyRoute('/review')).toBe(true);
    expect(isKidStudyRoute('/stickers')).toBe(true);

    expect(isKidStudyRoute('/')).toBe(false);
    expect(isKidStudyRoute('/parent')).toBe(false);
    expect(isKidStudyRoute('/parent/gate')).toBe(false);
    expect(isKidStudyRoute('/parent/settings')).toBe(false);
    expect(isKidStudyRoute('/dev/components')).toBe(false);
  });

  it('tracks study seconds, triggers break reminder at limit, and snoozes after dismissal', () => {
    const today = '2026-12-05';
    expect(getTodayStudySeconds('p1', today)).toBe(0);

    addTodayStudySeconds('p1', 600, today);
    expect(getTodayStudySeconds('p1', today)).toBe(600);
    expect(shouldTriggerBreakReminder(600, 15, 0)).toBe(false);

    addTodayStudySeconds('p1', 300, today);
    expect(getTodayStudySeconds('p1', today)).toBe(900);
    expect(shouldTriggerBreakReminder(900, 15, getBreakSnoozeUntilSeconds('p1', today))).toBe(true);

    const nextThreshold = snoozeBreakReminder('p1', 15, today);
    expect(nextThreshold).toBe(1800);
    expect(shouldTriggerBreakReminder(900, 15, nextThreshold)).toBe(false);
    expect(shouldTriggerBreakReminder(1800, 15, nextThreshold)).toBe(true);

    clearStudyTimers('p1');
    expect(getTodayStudySeconds('p1', today)).toBe(0);
    expect(getBreakSnoozeUntilSeconds('p1', today)).toBe(0);
  });
});
