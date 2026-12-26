import { useEffect, useState } from 'react';
import { getHijriDateInfo } from '../data/prayerAndHijri';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function getMsUntilNextKolkataMidnight(now: Date): number {
  const istNowMs = now.getTime() + IST_OFFSET_MS;
  const istDate = new Date(istNowMs);
  const nextMidnightIstMs = Date.UTC(
    istDate.getUTCFullYear(),
    istDate.getUTCMonth(),
    istDate.getUTCDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnightIstMs - istNowMs);
}

export function useLocalDateInfo() {
  const [today, setToday] = useState<Date>(() => new Date());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let timerId: number | undefined;

    const syncIfChanged = () => {
      const now = new Date();
      const nextKey = getHijriDateInfo(now).dateKey;
      setToday((prev) => (getHijriDateInfo(prev).dateKey === nextKey ? prev : now));
    };

    const scheduleMidnightRefresh = () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setToday(new Date());
        scheduleMidnightRefresh();
      }, getMsUntilNextKolkataMidnight(new Date()));
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncIfChanged();
        scheduleMidnightRefresh();
      }
    };

    const handleFocus = () => {
      syncIfChanged();
    };

    syncIfChanged();
    scheduleMidnightRefresh();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const hijri = getHijriDateInfo(today);
  return { today, hijri };
}
