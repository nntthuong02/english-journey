import { useEffect, useState } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { BreakReminderOverlay } from '../features/S12/BreakReminderOverlay';
import { lockParentGate } from './parentGate';
import { useProfileStore } from './profileStore';
import {
  addTodayStudySeconds,
  getBreakSnoozeUntilSeconds,
  getTodayStudySeconds,
  isKidStudyRoute,
  shouldTriggerBreakReminder,
  snoozeBreakReminder,
} from './studyTimer';

export function AppLayout() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeProfile = useProfileStore((s) => s.activeProfile);

  const forcedOverlay = searchParams.get('overlay') === 's12';
  const isPreviewState = searchParams.has('state');
  const isKidRoute = isKidStudyRoute(pathname);

  useEffect(() => {
    if (!pathname.startsWith('/parent')) {
      lockParentGate();
    }
  }, [pathname]);

  const [autoBreakOpen, setAutoBreakOpen] = useState(false);
  const [elapsedMinutes, setElapsedMinutes] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!activeProfile || !isKidRoute || isPreviewState || forcedOverlay) {
      setAutoBreakOpen(false);
      return;
    }

    const profileId = activeProfile.id;
    const dailyLimitMin = activeProfile.settings.dailyLimitMin;

    const checkLimit = (elapsedSec: number) => {
      const snoozeUntil = getBreakSnoozeUntilSeconds(profileId);
      if (shouldTriggerBreakReminder(elapsedSec, dailyLimitMin, snoozeUntil)) {
        setElapsedMinutes(Math.max(dailyLimitMin, Math.floor(elapsedSec / 60)));
        setAutoBreakOpen(true);
        return true;
      }
      return false;
    };

    const initialSec = getTodayStudySeconds(profileId);
    if (checkLimit(initialSec)) {
      return;
    }

    let lastTick = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const deltaSec = Math.max(1, Math.round((now - lastTick) / 1000));
      lastTick = now;

      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }

      const updatedSec = addTodayStudySeconds(profileId, deltaSec);
      checkLimit(updatedSec);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [activeProfile, forcedOverlay, isKidRoute, isPreviewState]);

  const handleDismissAutoBreak = () => {
    if (activeProfile) {
      snoozeBreakReminder(activeProfile.id, activeProfile.settings.dailyLimitMin);
    }
    setAutoBreakOpen(false);
  };

  const showOverlay = forcedOverlay || autoBreakOpen;

  return (
    <>
      <Outlet />
      {showOverlay ? (
        <BreakReminderOverlay
          elapsedMinutes={forcedOverlay ? undefined : elapsedMinutes}
          onDismiss={forcedOverlay ? undefined : handleDismissAutoBreak}
        />
      ) : null}
    </>
  );
}
