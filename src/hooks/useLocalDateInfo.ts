import { useEffect, useState } from 'react';
import { getHijriDateInfo } from '../data/prayerAndHijri';

function getMsUntilNextLocalMidnight(now: Date): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}

function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function useLocalDateInfo() {
  const [today, setToday] = useState<Date>(() => new Date());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let timerId: number | undefined;

    const syncIfChanged = () => {
      const now = new Date();
      setToday((prev) => (getLocalDateKey(prev) === getLocalDateKey(now) ? prev : now));
    };

    const scheduleMidnightRefresh = () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setToday(new Date());
        scheduleMidnightRefresh();
      }, getMsUntilNextLocalMidnight(new Date()));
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
