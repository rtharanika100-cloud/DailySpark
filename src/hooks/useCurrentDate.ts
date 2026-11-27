import { useEffect, useState } from 'react';
import { toLocalDateKey } from '../services/storage';

/**
 * Tracks the current local calendar date and automatically updates
 * right after local midnight or when the browser tab regains focus.
 */
export function useCurrentDate(): { currentDate: Date; dateKey: string } {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const dateKey = toLocalDateKey(currentDate);

  useEffect(() => {
    const checkDateChange = () => {
      const now = new Date();
      setCurrentDate((prev) =>
        toLocalDateKey(prev) === toLocalDateKey(now) ? prev : now
      );
    };

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());

    const midnightTimeout = window.setTimeout(checkDateChange, msUntilMidnight);

    const handleWake = () => {
      if (document.visibilityState === 'visible') {
        checkDateChange();
      }
    };

    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);

    return () => {
      window.clearTimeout(midnightTimeout);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, [dateKey]);

  return { currentDate, dateKey };
}
